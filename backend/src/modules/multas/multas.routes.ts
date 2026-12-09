import type { IncomingMessage, ServerResponse } from 'node:http'
import { autenticarRequisicao } from '../../security/session.js'
import { autorizarPerfis } from '../../security/authorization.js'
import { enviarJson } from '../../shared/http/json.js'
import { tratarErroTecnico } from '../../shared/http/errors.js'
import { criarMulta } from './multas.controller.js'
import { consultarArquivoMulta, consultarMultas } from './multas.service.js'

export async function multasRoute(
  req: IncomingMessage,
  res: ServerResponse,
): Promise<void> {
  const usuario = await autenticarRequisicao(req, res)
  if (!usuario) {
    req.resume()
    return
  }
  if (!autorizarPerfis(usuario, ['ADM', 'GESTOR_FROTA'], res)) {
    req.resume()
    return
  }

  const url = new URL(req.url ?? '', `http://${req.headers.host ?? 'localhost'}`)
  const arquivo = /^\/api\/multas\/([1-9]\d{0,18})\/arquivo$/.exec(url.pathname)

  try {
    if (req.method === 'GET' && url.pathname === '/api/multas') {
      enviarJson(res, 200, await consultarMultas(url.searchParams))
      return
    }
    if (req.method === 'POST' && url.pathname === '/api/multas') {
      await criarMulta(req, res, usuario.id)
      return
    }
    if (req.method === 'GET' && arquivo) {
      const documento = await consultarArquivoMulta(arquivo[1])
      res.setHeader('Content-Type', documento.tipo)
      res.setHeader('Content-Disposition', 'attachment; filename="notificacao"')
      res.setHeader('X-Content-Type-Options', 'nosniff')
      res.setHeader('Cache-Control', 'private, no-store')
      res.end(documento.dados)
      return
    }
    enviarJson(res, 404, {
      error: { code: 'NAO_ENCONTRADO', message: 'Rota de multas não encontrada.' },
    })
  } catch (error) {
    req.resume()
    tratarErroTecnico(res, error)
  }
}
