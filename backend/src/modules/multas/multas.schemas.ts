import { z } from 'zod'
import { dados, id, meta } from '../../shared/contract/schemas.js'

const idMulta = z.string().regex(/^[1-9]\d{0,18}$/)
  .refine((value) => BigInt(value) <= 9223372036854775807n)

const dataCivil = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine((value) =>
  value >= '0001-01-01' &&
  !Number.isNaN(Date.parse(value)) &&
  new Date(value).toISOString().slice(0, 10) === value,
)

const valorMulta = z.string()
  .regex(/^(0|[1-9]\d{0,9})(\.\d{1,2})?$/)
  .refine((value) => Number(value) > 0)

export const consultaMultas = z.object({
  placa: z.string().trim().min(1).max(10).optional(),
  autoInfracao: z.string().trim().min(1).max(100).optional(),
  inicio: dataCivil.optional(),
  fim: dataCivil.optional(),
  page: z.coerce.number().int().min(1).max(1000000).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
}).strict().refine((query) => !query.inicio || !query.fim || query.inicio <= query.fim)

export const criarMultaRecebida = z.object({
  veiculoId: idMulta,
  autoInfracao: z.string().trim().min(1).max(100),
  dataRecebimento: dataCivil,
  dataInfracao: dataCivil,
  descricao: z.string().trim().min(1).max(1000),
  valor: valorMulta,
  dataVencimento: dataCivil.nullable().optional(),
}).strict().refine((multa) =>
  multa.dataInfracao <= multa.dataRecebimento &&
  (!multa.dataVencimento || multa.dataVencimento >= multa.dataRecebimento),
)

const multaRecebida = z.object({
  id,
  veiculoId: id,
  placa: z.string(),
  autoInfracao: z.string(),
  dataRecebimento: dataCivil,
  dataInfracao: dataCivil,
  descricao: z.string(),
  valor: valorMulta,
  dataVencimento: dataCivil.nullable(),
  arquivoNome: z.string().nullable(),
})

export const multasSchemas = {
  CriarMultaRecebida: criarMultaRecebida,
  MultaRecebida: multaRecebida,
  ListaMultasRecebidas: dados(z.array(multaRecebida)).extend({ meta }),
  RespostaMultaRecebida: dados(multaRecebida),
  ArquivoMulta: z.string().describe('Bytes privados de uma notificação PDF/JPEG/PNG.'),
}

export const parametrosMultas = [
  { name: 'placa', required: false, schema: consultaMultas.shape.placa },
  { name: 'autoInfracao', required: false, schema: consultaMultas.shape.autoInfracao },
  { name: 'inicio', required: false, schema: dataCivil },
  { name: 'fim', required: false, schema: dataCivil },
  { name: 'page', required: false, schema: z.string().regex(/^[1-9]\d*$/) },
  { name: 'limit', required: false, schema: z.string().regex(/^[1-9]\d*$/) },
]
