import { sql } from '../../database/connection.js';
import { ErroHttp } from '../../shared/http/errors.js';
import { registrarAtividades } from '../auditoria/auditoria.service.js';
import type { z } from 'zod';
import { consultaFornecedores, criarFornecedor, editarFornecedor } from './fornecedores.schemas.js';

type Consulta = z.infer<typeof consultaFornecedores>;
type Criacao = z.infer<typeof criarFornecedor>;
type Edicao = z.infer<typeof editarFornecedor>;

export function idFornecedor(valor: string): string {
  if (!/^[1-9][0-9]{0,18}$/.test(valor) || BigInt(valor) > 9223372036854775807n) {
    throw new ErroHttp(400, 'ID_INVALIDO', 'Identificador de fornecedor inválido.');
  }
  return valor;
}

/** Os caracteres do CNPJ usam o valor ASCII menos 48 para o cálculo da Receita. */
function normalizarCnpj(valor: string) {
  const canonico = valor.toUpperCase().replace(/[./-]/g, '');
  const base = canonico.slice(0, 12);
  function digito(texto: string) {
    const soma = Array.from(texto).reverse().reduce((acc, char, i) =>
      acc + (char.charCodeAt(0) - 48) * (2 + i % 8), 0);
    const resto = soma % 11;
    return resto < 2 ? 0 : 11 - resto;
  }
  const dv = digito(base);
  if (/^(\d)\1{13}$/.test(canonico) || !canonico.endsWith(String(dv) + digito(base + dv))) {
    throw new ErroHttp(400, 'CNPJ_INVALIDO', 'Informe um CNPJ válido.', { cnpj: 'Dígitos verificadores inválidos.' });
  }
  return canonico;
}

export function listarFornecedores(consulta: Consulta) {
  const page = Number(consulta.page ?? 1);
  const limit = Number(consulta.limit ?? 20);
  const busca = consulta.busca ?? '';
  const documento = /^[0-9A-Za-z./-]+$/.test(busca) ? busca.toUpperCase().replace(/[./-]/g, '') : '';
  const ativo = consulta.situacao === undefined ? null : consulta.situacao === 'ATIVO';
  const filtro = sql`WHERE (${ativo}::boolean IS NULL OR f.ativo = ${ativo})
    AND (${busca} = '' OR strpos(lower(f.razao_social), lower(${busca})) > 0
      OR strpos(lower(f.nome_fantasia), lower(${busca})) > 0
      OR (${documento} <> '' AND strpos(f.cnpj, ${documento}) > 0))`;
  return sql.begin('isolation level repeatable read read only', async tx => {
    const [total] = await tx`SELECT count(*)::int AS valor FROM public.fornecedor_locacao f ${filtro}`;
    const data = await tx`
      SELECT f.*, (SELECT count(*)::int FROM public.veiculo v
        WHERE v.fornecedor_locacao_id=f.id AND v.vinculo='LOCADO') AS total_veiculos
      FROM public.fornecedor_locacao f ${filtro}
      ORDER BY lower(f.razao_social), f.id LIMIT ${limit} OFFSET ${(page - 1) * limit}`;
    return { data, meta: { page, limit, total: total.valor } };
  });
}

export function detalharFornecedor(id: string) {
  return sql.begin('isolation level repeatable read read only', async tx => {
    const [registro] = await tx`SELECT * FROM public.fornecedor_locacao WHERE id=${id}`;
    if (!registro) throw new ErroHttp(404, 'FORNECEDOR_NAO_ENCONTRADO', 'Fornecedor não encontrado.');
    const veiculos = await tx`SELECT id, placa, modelo, status FROM public.veiculo
      WHERE fornecedor_locacao_id=${id} AND vinculo='LOCADO' ORDER BY placa, id`;
    return { ...registro, total_veiculos: veiculos.length, veiculos };
  });
}

function duplicidade(erro: unknown): never {
  if (erro && typeof erro === 'object' && 'constraint_name' in erro && erro.constraint_name === 'fornecedor_locacao_cnpj_key') {
    throw new ErroHttp(409, 'CNPJ_DUPLICADO', 'Já existe um fornecedor com esse CNPJ.', { cnpj: 'CNPJ já cadastrado.' });
  }
  throw erro;
}

export async function cadastrarFornecedor(dados: Criacao, autorId: string) {
  const valores = { ...dados, cnpj: normalizarCnpj(dados.cnpj) };
  try {
    return await sql.begin(async tx => {
      const [registro] = await tx`INSERT INTO public.fornecedor_locacao ${tx(valores)} RETURNING *`;
      await registrarAtividades(tx, autorId, [{ operacao: 'fornecedor_criado', recursoId: registro.id }]);
      return registro;
    });
  } catch (erro) { return duplicidade(erro); }
}

export async function atualizarFornecedor(id: string, dados: Edicao, autorId: string) {
  const valores = dados.cnpj === undefined ? dados : { ...dados, cnpj: normalizarCnpj(dados.cnpj) };
  try {
    return await sql.begin(async tx => {
      const [registro] = await tx`UPDATE public.fornecedor_locacao
        SET ${tx(valores)}, atualizado_em = now() WHERE id=${id} RETURNING *`;
      if (!registro) throw new ErroHttp(404, 'FORNECEDOR_NAO_ENCONTRADO', 'Fornecedor não encontrado.');
      await registrarAtividades(tx, autorId, [{ operacao: 'fornecedor_editado', recursoId: registro.id }]);
      return registro;
    });
  } catch (erro) { return duplicidade(erro); }
}
