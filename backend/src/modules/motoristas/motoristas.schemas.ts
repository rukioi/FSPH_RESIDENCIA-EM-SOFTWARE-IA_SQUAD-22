import { z } from 'zod';
import { id, date, timestamp, dados } from '../../shared/contract/schemas.js';

const statusMotorista = z.enum(['DISPONIVEL', 'EM_VIAGEM', 'FOLGA', 'AFASTADO']);

const grupoOperacional = z.enum(['SVO', 'ADMINISTRATIVO', 'AMBOS']);
export const grupoCadastroMotorista = grupoOperacional.nullish();
export const grupoEdicaoMotorista = grupoOperacional.optional();

const entradaMotorista = z
  .object({
    nome: z.string().min(1),
    cnh: z.string().min(1),
    categoria_cnh: z.enum(['A', 'B', 'C', 'D', 'E']),
    validade_cnh: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    status: statusMotorista.nullish(),
    cpf: z.string().nullish(),
    telefone: z.string().nullish(),
    email: z.string().email().nullish(),
    grupo_operacional: grupoCadastroMotorista,
  })
  .describe(
    'Legado não aplicado como validador HTTP: controller valida data de calendário, dígitos CPF/telefone, normaliza CPF/telefone e trim da CNH; e-mail opcional vincula um usuário MOTORISTA existente.',
  );

const motorista = z
  .object({
    id,
    usuario_id: id.nullable(),
    nome: z.string(),
    cnh: z.string(),
    categoria_cnh: z.string(),
    validade_cnh: date,
    status: statusMotorista.nullable(),
    criado_em: timestamp.nullable(),
    grupo_operacional: grupoOperacional.nullish(),
    cpf: z.string().nullable().optional(),
    telefone: z.string().nullable().optional(),
    email: z.string().nullable().optional(),
  })
  .describe(
    'CPF/telefone/e-mail ausentes na consulta de ATENDENTE_SVO; demais perfis recebem esses campos.',
  );

export const motoristasSchemas = {
  Motorista: motorista,
  Motoristas: dados(z.array(motorista)),
  RespostaMotorista: dados(motorista),
  CriarMotorista: entradaMotorista,
  EditarMotorista: entradaMotorista.partial().extend({
    status: statusMotorista.optional(),
    grupo_operacional: grupoEdicaoMotorista,
  }),
};