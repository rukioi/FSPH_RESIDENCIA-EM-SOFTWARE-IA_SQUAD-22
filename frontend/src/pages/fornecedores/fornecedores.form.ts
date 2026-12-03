import { criarFornecedor } from '../../../../backend/src/modules/fornecedores/fornecedores.schemas';
import type { FornecedorEntrada } from '../../shared/services/fornecedores.service';

export const camposFornecedor = {
  razao_social: { label: 'Razão social', max: 255, largo: true },
  nome_fantasia: { label: 'Nome fantasia', max: 255 },
  cnpj: { label: 'CNPJ', max: 18 },
  telefone: { label: 'Telefone', max: 32, tipo: 'tel' },
  email: { label: 'E-mail', max: 254, tipo: 'email' },
  endereco: { label: 'Endereço', max: 500, largo: true },
} as const;

export type CampoTextoFornecedor = keyof typeof camposFornecedor;
export const chavesFornecedor = Object.keys(camposFornecedor) as CampoTextoFornecedor[];

export function formatarCnpj(valor: string) {
  const texto = valor.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 14);
  const raiz = [texto.slice(0, 2), texto.slice(2, 5), texto.slice(5, 8)].filter(Boolean).join('.');
  return raiz + (texto.length > 8 ? `/${texto.slice(8, 12)}` : '') + (texto.length > 12 ? `-${texto.slice(12)}` : '');
}

export function abrirFornecedor(fornecedor?: FornecedorEntrada): FornecedorEntrada {
  return {
    razao_social: fornecedor?.razao_social ?? '', nome_fantasia: fornecedor?.nome_fantasia ?? '',
    cnpj: formatarCnpj(fornecedor?.cnpj ?? ''), telefone: fornecedor?.telefone ?? '',
    email: fornecedor?.email ?? '', endereco: fornecedor?.endereco ?? '', ativo: fornecedor?.ativo ?? true,
  };
}

export function validarFornecedor(formulario: FornecedorEntrada) {
  const resultado = criarFornecedor.safeParse(formulario);
  if (resultado.success) return { dados: resultado.data };
  const erros: Record<string, string> = {};
  for (const { path } of resultado.error.issues) {
    const campo = String(path[0]) as CampoTextoFornecedor;
    if (Object.hasOwn(camposFornecedor, campo)) {
      erros[campo] = campo === 'cnpj' ? 'Informe um CNPJ válido, com 14 caracteres.' : `Confira o campo ${camposFornecedor[campo].label.toLowerCase()}.`;
    }
  }
  return { erros };
}
