import { fornecedoresSchemas } from '../../../../backend/src/modules/fornecedores/fornecedores.schemas';
import { executeApi } from '../api/client';
import type { ApiSchemas } from '../api/generated/schema';
import { parseResponse } from '../api/validation';

export type FornecedorEntrada = ApiSchemas['CriarFornecedor'];
export type FornecedoresLista = ApiSchemas['ListaFornecedores'];
export type FornecedorResumo = FornecedoresLista['data'][number];
export type FornecedorDetalhe = ApiSchemas['DetalheFornecedor']['data'];
export type SituacaoFornecedor = '' | 'ATIVO' | 'INATIVO';

export function listarFornecedores(busca: string, situacao: SituacaoFornecedor, pagina: number, signal: AbortSignal, limite = 20) {
  const query = new URLSearchParams({ page: String(pagina), limit: String(limite) });
  if (busca.trim()) query.set('busca', busca.trim());
  if (situacao) query.set('situacao', situacao);
  return executeApi('fornecedores_get__api_fornecedores', {
    signal, query, parse: valor => parseResponse(fornecedoresSchemas.ListaFornecedores, valor),
  });
}

export async function consultarFornecedor(id: string, signal: AbortSignal) {
  const resposta = await executeApi('fornecedores_get__api_fornecedores_id_', {
    id, signal, parse: valor => parseResponse(fornecedoresSchemas.DetalheFornecedor, valor),
  });
  return resposta.data;
}

export function cadastrarFornecedor(body: FornecedorEntrada, signal: AbortSignal) {
  return executeApi('fornecedores_post__api_fornecedores', {
    body, signal, parse: valor => parseResponse(fornecedoresSchemas.RespostaFornecedor, valor),
  });
}

export function editarFornecedor(id: string, body: ApiSchemas['EditarFornecedor'], signal: AbortSignal) {
  return executeApi('fornecedores_patch__api_fornecedores_id_', {
    id, body, signal, parse: valor => parseResponse(fornecedoresSchemas.RespostaFornecedor, valor),
  });
}

export async function listarFornecedoresAtivos(signal: AbortSignal) {
  const limite = 100;
  const primeira = await listarFornecedores('', 'ATIVO', 1, signal, limite);
  const ativos = new Map(primeira.data.map(fornecedor => [fornecedor.id, fornecedor]));
  for (let pagina = 2; pagina <= Math.ceil(primeira.meta.total / limite); pagina++) {
    const { data } = await listarFornecedores('', 'ATIVO', pagina, signal, limite);
    for (const fornecedor of data) ativos.set(fornecedor.id, fornecedor);
  }
  return [...ativos.values()];
}
