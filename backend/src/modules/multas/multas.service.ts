import { sql } from '../../database/connection.js'
import type { z } from 'zod'
import { registrarAtividades } from '../auditoria/auditoria.service.js'
import { ErroHttp } from '../../shared/http/errors.js'
import { consultaMultas, criarMultaRecebida, multasSchemas } from './multas.schemas.js'

type NovaMulta = z.infer<typeof criarMultaRecebida>
type ArquivoMulta = { nome: string; tipo: string; conteudo: Buffer } | null

const erroConsulta = () =>
  new ErroHttp(400, 'DADOS_INVALIDOS', 'Confira os filtros informados para as multas.')

export function lerConsultaMultas(params: URLSearchParams) {
  for (const key of params.keys()) {
    if (params.getAll(key).length !== 1) throw erroConsulta()
  }
  for (const key of ['page', 'limit']) {
    if (params.has(key) && !/^[1-9]\d*$/.test(params.get(key)!)) throw erroConsulta()
  }
  const parsed = consultaMultas.safeParse(Object.fromEntries(params))
  if (!parsed.success) throw erroConsulta()
  return parsed.data
}

export async function consultarMultas(params: URLSearchParams) {
  const query = lerConsultaMultas(params)
  return sql.begin('isolation level repeatable read read only', async (tx) => {
    const where = tx`
      WHERE (${query.placa ?? null}::text IS NULL OR v.placa ILIKE ${`%${query.placa ?? ''}%`})
        AND (${query.autoInfracao ?? null}::text IS NULL OR m.auto_infracao ILIKE ${`%${query.autoInfracao ?? ''}%`})
        AND (${query.inicio ?? null}::date IS NULL OR m.data_recebimento >= ${query.inicio ?? null}::date)
        AND (${query.fim ?? null}::date IS NULL OR m.data_recebimento <= ${query.fim ?? null}::date)
    `
    const rows = await tx`
      SELECT m.id::text AS id, m.veiculo_id::text AS "veiculoId", v.placa,
        m.auto_infracao AS "autoInfracao",
        to_char(m.data_recebimento, 'YYYY-MM-DD') AS "dataRecebimento",
        to_char(m.data_infracao, 'YYYY-MM-DD') AS "dataInfracao",
        m.descricao, m.valor::text AS valor,
        to_char(m.data_vencimento, 'YYYY-MM-DD') AS "dataVencimento",
        m.arquivo_nome AS "arquivoNome"
      FROM public.multa_recebida m
      JOIN public.veiculo v ON v.id = m.veiculo_id
      ${where}
      ORDER BY m.data_recebimento DESC, m.id DESC
      LIMIT ${query.limit} OFFSET ${(query.page - 1) * query.limit}
    `
    const [total] = await tx`
      SELECT count(*)::int AS total
      FROM public.multa_recebida m
      JOIN public.veiculo v ON v.id = m.veiculo_id
      ${where}
    `
    return multasSchemas.ListaMultasRecebidas.parse({
      data: rows,
      meta: { page: query.page, limit: query.limit, total: total.total },
    })
  })
}

export async function cadastrarMulta(
  autorId: string,
  multa: NovaMulta,
  arquivo: ArquivoMulta,
) {
  return sql.begin(async (tx) => {
    const [veiculo] = await tx`
      SELECT id FROM public.veiculo WHERE id = ${multa.veiculoId} FOR KEY SHARE
    `
    if (!veiculo) {
      throw new ErroHttp(404, 'REFERENCIA_INEXISTENTE', 'Veículo não encontrado.')
    }

    const [row] = await tx`
      INSERT INTO public.multa_recebida (
        veiculo_id, auto_infracao, data_recebimento, data_infracao,
        descricao, valor, data_vencimento, arquivo_nome, arquivo_tipo,
        arquivo_dados, autor_id
      )
      VALUES (
        ${multa.veiculoId}, ${multa.autoInfracao}, ${multa.dataRecebimento},
        ${multa.dataInfracao}, ${multa.descricao}, ${multa.valor},
        ${multa.dataVencimento ?? null}, ${arquivo?.nome ?? null},
        ${arquivo?.tipo ?? null}, ${arquivo?.conteudo ?? null}, ${autorId}
      )
      RETURNING id::text AS id, veiculo_id::text AS "veiculoId",
        auto_infracao AS "autoInfracao",
        to_char(data_recebimento, 'YYYY-MM-DD') AS "dataRecebimento",
        to_char(data_infracao, 'YYYY-MM-DD') AS "dataInfracao",
        descricao, valor::text AS valor,
        to_char(data_vencimento, 'YYYY-MM-DD') AS "dataVencimento",
        arquivo_nome AS "arquivoNome"
    `
    const [placa] = await tx`
      SELECT placa FROM public.veiculo WHERE id = ${multa.veiculoId}
    `
    await registrarAtividades(tx, autorId, [
      { operacao: 'multa_criada', recursoId: String(row.id) },
    ])
    return multasSchemas.RespostaMultaRecebida.parse({
      data: { ...row, placa: placa.placa },
    })
  })
}

export async function consultarArquivoMulta(id: string) {
  if (!/^[1-9]\d{0,18}$/.test(id) || BigInt(id) > 9223372036854775807n) {
    throw new ErroHttp(404, 'NAO_ENCONTRADO', 'Notificação não encontrada.')
  }
  const [arquivo] = await sql`
    SELECT arquivo_nome AS nome, arquivo_tipo AS tipo, arquivo_dados AS dados
    FROM public.multa_recebida WHERE id = ${id} AND arquivo_dados IS NOT NULL
  `
  if (!arquivo) {
    throw new ErroHttp(404, 'NAO_ENCONTRADO', 'Notificação não encontrada.')
  }
  return arquivo as { nome: string; tipo: string; dados: Buffer }
}

