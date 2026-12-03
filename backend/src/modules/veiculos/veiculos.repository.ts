import { sql } from '../../config/db.js';
import { inserirNotificacao } from '../notificacoes/notificacoes.repository.js';
import { randomUUID } from 'node:crypto';
import type { TransactionSql } from 'postgres';
import type { z } from 'zod';
import type { criarVeiculoSchema, editarVeiculoSchema, veiculo } from './veiculos.schemas.js';
import { ErroHttp } from '../../shared/http/errors.js';

type Entrada = z.infer<typeof criarVeiculoSchema>;
type Edicao = z.infer<typeof editarVeiculoSchema>;
type Linha = Omit<z.infer<typeof veiculo>,'criado_em'> & { criado_em: Date | null };

/** Projeta os campos públicos do cadastro, na ordenação original. */
export async function consultarVeiculos() {
  return sql<Linha[]>`SELECT id, placa, modelo, marca, ano, tipo, capacidade_obitos,
    quilometragem_atual, status, is_svo, criado_em, capacidade_passageiros, vinculo, fornecedor_locacao, fornecedor_locacao_id, ativo
    FROM veiculo ORDER BY id DESC`;
}
/** Mantém a checagem de duplicidade amigável; a constraint continua protegendo a concorrência. */
export async function placaExistente(placa: string, id?: string) {
  const rows = id === undefined ? await sql`SELECT id FROM veiculo WHERE placa = ${placa}`
    : await sql`SELECT id FROM veiculo WHERE placa = ${placa} AND id <> ${id}`;
  return rows.length > 0;
}
async function obterFornecedorAtivo(tx: TransactionSql, id: string, vinculo: string) {
  if (vinculo !== 'LOCADO') throw new ErroHttp(400, 'FORNECEDOR_INVALIDO', 'Somente veículos locados podem ter fornecedor.');
  const [fornecedor] = await tx<{ razao_social: string; ativo: boolean }[]>`
    SELECT razao_social, ativo FROM fornecedor_locacao WHERE id=${id} FOR SHARE`;
  if (!fornecedor) throw new ErroHttp(404, 'FORNECEDOR_NAO_ENCONTRADO', 'Fornecedor não encontrado.');
  if (!fornecedor.ativo) throw new ErroHttp(409, 'FORNECEDOR_INATIVO', 'Selecione um fornecedor ativo para o novo vínculo.');
  return fornecedor.razao_social;
}
/** Persiste os defaults e a limpeza de fornecedor existentes sem alterar disponibilidade ou estado. */
export async function inserirVeiculo(dados: Entrada) {
  const vinculo = dados.vinculo ?? 'PROPRIO';
  const fornecedorId = dados.fornecedor_locacao_id ?? null;
  const inserir = async (tx: typeof sql | TransactionSql, nomeFornecedor: string | null) => {
    const [row] = await tx<Linha[]>`INSERT INTO veiculo (placa,modelo,marca,ano,tipo,capacidade_obitos,
    capacidade_passageiros,quilometragem_atual,status,is_svo,vinculo,fornecedor_locacao,fornecedor_locacao_id)
    VALUES (${dados.placa},${dados.modelo},${dados.marca},${dados.ano},${dados.tipo ?? 'PASSEIO'},
      ${dados.capacidade_obitos ?? 0},${dados.capacidade_passageiros ?? 5},${dados.quilometragem_atual ?? 0},
      ${dados.status ?? 'DISPONIVEL'},${dados.is_svo ?? false},${vinculo},${nomeFornecedor},${fornecedorId})
    RETURNING id, placa, modelo, marca, ano, tipo, capacidade_obitos, quilometragem_atual,
      status, is_svo, criado_em, capacidade_passageiros, vinculo, fornecedor_locacao, fornecedor_locacao_id, ativo`;
    return row;
  };
  if (fornecedorId === null) return inserir(sql, vinculo === 'LOCADO' ? dados.fornecedor_locacao ?? null : null);
  return sql.begin(async tx => inserir(tx, await obterFornecedorAtivo(tx, fornecedorId, vinculo)));
}
/** Preserva edição parcial; mudança para manutenção e avisos confirmam na mesma transação. */
export async function alterarVeiculo(id: string, dados: Edicao) {
  const fornecedorId = dados.fornecedor_locacao_id ?? null;
  const atualizar = async (tx: typeof sql | TransactionSql, nomeFornecedor = dados.fornecedor_locacao ?? null) => {
    const [row] = await tx<Linha[]>`UPDATE veiculo SET
    placa=COALESCE(${dados.placa ?? null},placa), marca=COALESCE(${dados.marca ?? null},marca),
    modelo=COALESCE(${dados.modelo ?? null},modelo), status=COALESCE(${dados.status ?? null},status),
    capacidade_passageiros=COALESCE(${dados.capacidade_passageiros ?? null},capacidade_passageiros),
    vinculo=COALESCE(${dados.vinculo ?? null},vinculo),
    fornecedor_locacao=CASE WHEN COALESCE(${dados.vinculo ?? null},vinculo)='PROPRIO' THEN NULL
      ELSE COALESCE(${nomeFornecedor},fornecedor_locacao) END,
    fornecedor_locacao_id=CASE WHEN COALESCE(${dados.vinculo ?? null},vinculo)='PROPRIO' THEN NULL
      WHEN ${fornecedorId}::bigint IS NOT NULL THEN ${fornecedorId}::bigint
      WHEN ${nomeFornecedor}::text IS NOT NULL AND ${nomeFornecedor}::text IS DISTINCT FROM fornecedor_locacao THEN NULL
      ELSE fornecedor_locacao_id END
    WHERE id=${id}
    RETURNING id, placa, modelo, marca, ano, tipo, capacidade_obitos, quilometragem_atual,
      status, is_svo, criado_em, capacidade_passageiros, vinculo, fornecedor_locacao, fornecedor_locacao_id, ativo`;
    return row;
  };
  if (dados.status !== 'EM_MANUTENCAO' && fornecedorId === null) return atualizar(sql);
  return sql.begin(async tx => {
    const [antes] = await tx<Pick<Linha, 'status' | 'vinculo' | 'fornecedor_locacao_id'>[]>`
      SELECT status, vinculo, fornecedor_locacao_id FROM veiculo WHERE id=${id} FOR UPDATE`;
    if (!antes) return undefined;
    const vinculo = dados.vinculo ?? antes.vinculo;
    const nomeFornecedor = fornecedorId === null ? dados.fornecedor_locacao ?? null
      : fornecedorId === antes.fornecedor_locacao_id && vinculo === 'LOCADO' ? null
        : await obterFornecedorAtivo(tx, fornecedorId, vinculo);
    const row = await atualizar(tx, nomeFornecedor);
    if (row && dados.status === 'EM_MANUTENCAO' && antes.status !== 'EM_MANUTENCAO') {
      const usuarios = await tx`SELECT id::text FROM public.usuario WHERE ativo=true AND perfil IN ('ADM','GESTOR_FROTA')`;
      await inserirNotificacao(tx,usuarios.map(u=>String(u.id)),randomUUID(),`Veículo ${row.placa} em manutenção`,row.modelo,'atencao');
    }
    return row;
  });
}
/** Remove pelo ID preservando constraints e o resultado de ausência existente. */
export async function removerVeiculo(id: string) {
  const rows = await sql`DELETE FROM veiculo WHERE id=${id} RETURNING id`;
  return rows.length > 0;
}

/** Confirma que a foto pertence a um veículo cadastrado. */
export async function veiculoExiste(id: string) {
  const rows = await sql`SELECT id FROM veiculo WHERE id = ${id}`;
  return rows.length > 0;
}
