import { z } from 'zod';
import { dados, id, meta, timestamp } from '../../shared/contract/schemas.js';

const texto = (maximo: number) => z.string().trim().min(1).max(maximo);
const cnpjCanonico = /^[A-Z0-9]{12}[0-9]{2}$/;
const cnpjEntrada = /^(?:[A-Z0-9]{12}[0-9]{2}|[A-Z0-9]{2}\.[A-Z0-9]{3}\.[A-Z0-9]{3}\/[A-Z0-9]{4}-[0-9]{2})$/i;
const entrada = z.strictObject({
  razao_social: texto(255),
  nome_fantasia: texto(255),
  cnpj: z.string().trim().regex(cnpjEntrada),
  telefone: texto(32),
  email: texto(254).email(),
  endereco: texto(500),
  ativo: z.boolean(),
});
export const criarFornecedor = entrada.extend({ ativo: z.boolean().default(true) });
export const editarFornecedor = entrada.partial().refine(valor => Object.keys(valor).length > 0, 'Informe ao menos um campo.');
export const consultaFornecedores = z.strictObject({
  busca: z.string().trim().max(255).optional(),
  situacao: z.enum(['ATIVO', 'INATIVO']).optional(),
  page: z.string().regex(/^[1-9][0-9]{0,5}$/).optional(),
  limit: z.string().regex(/^(?:[1-9][0-9]?|100)$/).optional(),
});
const fornecedor = z.object({
  id, razao_social: z.string(), nome_fantasia: z.string(), cnpj: z.string().regex(cnpjCanonico),
  telefone: z.string(), email: z.string(), endereco: z.string(), ativo: z.boolean(),
  criado_em: timestamp, atualizado_em: timestamp,
});
const resumo = fornecedor.extend({ total_veiculos: z.number().int().nonnegative() });
const veiculoVinculado = z.object({ id, placa: z.string(), modelo: z.string(), status: z.string().nullable() });

export const fornecedoresSchemas = {
  CriarFornecedor: criarFornecedor,
  EditarFornecedor: editarFornecedor,
  RespostaFornecedor: dados(fornecedor),
  ListaFornecedores: z.object({ data: z.array(resumo), meta }),
  DetalheFornecedor: dados(resumo.extend({ veiculos: z.array(veiculoVinculado) })),
};
