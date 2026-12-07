import type { z } from 'zod'
import { multasSchemas, criarMultaRecebida } from '../../../../backend/src/modules/multas/multas.schemas'
import { requestApi } from '../api/client'
import { ApiError, apiError } from '../api/errors'
import { fetchAutenticada } from './auth.service'
import { parseResponse } from '../api/validation'

export type MultaRecebida = z.infer<typeof multasSchemas.MultaRecebida>
export type ListaMultasRecebidas = z.infer<typeof multasSchemas.ListaMultasRecebidas>
export type DadosMultaRecebida = z.input<typeof criarMultaRecebida>
export type FiltrosMultas = {
  placa?: string
  autoInfracao?: string
  inicio?: string
  fim?: string
  page?: number
  limit?: number
}

const TIPOS_PERMITIDOS = ['application/pdf', 'image/jpeg', 'image/png']
const TAMANHO_MAXIMO = 5 * 1024 * 1024

function validarArquivo(arquivo: File) {
  if (!arquivo.name.trim()) {
    throw new ApiError(400, 'NOME_INVALIDO', 'Informe um nome válido para o arquivo.')
  }
  if (!TIPOS_PERMITIDOS.includes(arquivo.type)) {
    throw new ApiError(415, 'TIPO_NAO_SUPORTADO', 'Envie um arquivo PDF, JPG ou PNG.')
  }
  if (arquivo.size === 0 || arquivo.size > TAMANHO_MAXIMO) {
    throw new ApiError(413, 'CORPO_MUITO_GRANDE', 'O arquivo deve ter de 1 byte a 5 MiB.')
  }
}

export async function consultarMultas(
  filtros: FiltrosMultas = {},
  signal?: AbortSignal,
): Promise<ListaMultasRecebidas> {
  const query = new URLSearchParams()
  Object.entries(filtros).forEach(([chave, valor]) => {
    if (valor !== undefined && valor !== '') query.set(chave, String(valor))
  })

  return requestApi(
    `/api/multas?${query.toString()}`,
    { signal },
    (value) => parseResponse(multasSchemas.ListaMultasRecebidas, value),
  )
}

export async function cadastrarMulta(
  dados: DadosMultaRecebida,
  arquivo?: File,
): Promise<MultaRecebida> {
  const parsed = criarMultaRecebida.safeParse(dados)
  if (!parsed.success) {
    throw new ApiError(400, 'DADOS_INVALIDOS', 'Confira os dados obrigatórios da multa.')
  }

  const body: RequestInit['body'] = arquivo
    ? (() => {
        validarArquivo(arquivo)
        const formulario = new FormData()
        Object.entries(parsed.data).forEach(([chave, valor]) => {
          formulario.append(chave, valor === null ? '' : String(valor))
        })
        formulario.append('arquivo', arquivo)
        return formulario
      })()
    : JSON.stringify(parsed.data)

  const resposta = await requestApi(
    '/api/multas',
    {
      method: 'POST',
      ...(arquivo ? {} : { headers: { 'Content-Type': 'application/json' } }),
      body,
    },
    (value) => parseResponse(multasSchemas.RespostaMultaRecebida, value),
  )

  return resposta.data
}

export async function baixarArquivoMulta(id: string): Promise<Blob> {
  let resposta: Response
  try {
    resposta = await fetchAutenticada(
      `/api/multas/${encodeURIComponent(id)}/arquivo`,
      { method: 'GET' },
    )
  } catch (error) {
    if (error instanceof ApiError) throw error
    throw new ApiError(0, 'FALHA_REDE', 'Não foi possível baixar a notificação.')
  }

  const requestId = resposta.headers.get('X-Request-Id') ?? undefined
  if (!resposta.ok) {
    let corpo: unknown
    try {
      corpo = await resposta.json()
    } catch {
      corpo = undefined
    }
    throw apiError(resposta.status, corpo, requestId)
  }

  const tipo = resposta.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase()
  if (!tipo || !TIPOS_PERMITIDOS.includes(tipo)) {
    throw new ApiError(resposta.status, 'RESPOSTA_INVALIDA', 'A notificação recebida é inválida.', undefined, requestId)
  }

  const arquivo = await resposta.blob()
  if (!arquivo.size || arquivo.size > TAMANHO_MAXIMO) {
    throw new ApiError(resposta.status, 'RESPOSTA_INVALIDA', 'A notificação recebida excede o limite permitido.', undefined, requestId)
  }
  return arquivo
}
