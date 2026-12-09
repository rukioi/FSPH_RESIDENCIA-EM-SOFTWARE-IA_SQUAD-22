import type { IncomingMessage, ServerResponse } from 'node:http'
import { ErroCorpoRequisicao, lerCorpoJson } from '../../shared/http/body.js'
import { responderErroCorpo, responderErroHttp } from '../../shared/http/errors.js'
import { enviarErro, enviarJson } from '../../shared/http/json.js'
import { registrarFalha } from '../../shared/logging/logger.js'
import { nomeValidoAnexo, limiteAnexoBytes } from '../anexos/anexos.repository.js'
import { receberUpload, type ArquivoDocumento } from '../documentos/documentos.upload.js'
import { criarMultaRecebida } from './multas.schemas.js'
import { cadastrarMulta } from './multas.service.js'

function arquivoValido(arquivo: ArquivoDocumento): boolean {
  const { conteudo, tipo } = arquivo
  const assinatura =
    tipo === 'application/pdf'
      ? Buffer.from('%PDF-')
      : tipo === 'image/png'
        ? Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
        : tipo === 'image/jpeg'
          ? Buffer.from([255, 216, 255])
          : null
  return nomeValidoAnexo(arquivo.nome) &&
    conteudo.length > 0 &&
    conteudo.length <= limiteAnexoBytes &&
    assinatura !== null &&
    conteudo.subarray(0, assinatura.length).equals(assinatura)
}

export async function criarMulta(
  req: IncomingMessage,
  res: ServerResponse,
  autorId: string,
): Promise<void> {
  let body: unknown
  let arquivo: ArquivoDocumento | null = null

  try {
    const contentType = req.headers['content-type'] ?? ''
    if (/^multipart\/form-data(?:\s*;|$)/i.test(contentType)) {
      const upload = await receberUpload(req, { estrito: true })
      body = {
        ...upload.campos,
        dataVencimento: upload.campos.dataVencimento || null,
      }
      arquivo = upload.arquivo
    } else {
      body = await lerCorpoJson(req, 1024 * 1024)
    }

    const parsed = criarMultaRecebida.safeParse(body)
    if (!parsed.success) {
      enviarErro(res, 400, 'DADOS_INVALIDOS', 'Confira os dados obrigatórios da multa.')
      return
    }
    if (arquivo && !arquivoValido(arquivo)) {
      enviarErro(res, 415, 'ARQUIVO_INVALIDO', 'Envie um arquivo PDF, JPG ou PNG válido.')
      return
    }

    const criada = await cadastrarMulta(autorId, parsed.data, arquivo)
    enviarJson(res, 201, criada)
  } catch (error) {
    if (responderErroCorpo(res, error) || responderErroHttp(res, error)) return
    if (error instanceof Error && error.message === 'UPLOAD_INVALIDO') {
      enviarErro(res, 400, 'UPLOAD_INVALIDO', 'Envie os dados da multa e um arquivo válido.')
      return
    }
    const code = typeof error === 'object' && error !== null && 'code' in error
      ? String(error.code)
      : ''
    if (error instanceof ErroCorpoRequisicao) {
      enviarErro(res, 413, error.codigo, 'O arquivo ou formulário excede o limite aceito.')
      return
    }
    if (['22001', '22003', '22007', '22008', '22P02'].includes(code)) {
      enviarErro(res, 400, 'DADOS_INVALIDOS', 'Confira os dados obrigatórios da multa.')
      return
    }
    registrarFalha(error)
    enviarErro(res, 500, 'ERRO_INTERNO', 'Não foi possível registrar a multa.')
  }
}
