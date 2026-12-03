import type { IncomingMessage, ServerResponse } from 'node:http';
import { autenticarRequisicao } from '../../security/session.js';
import { autorizarPerfis } from '../../security/authorization.js';
import { gestor } from '../../shared/contract/schemas.js';
import { lerCorpoJson } from '../../shared/http/body.js';
import { ErroHttp } from '../../shared/http/errors.js';
import { enviarDados, enviarJson } from '../../shared/http/json.js';
import { consultaFornecedores, criarFornecedor, editarFornecedor } from './fornecedores.schemas.js';
import * as fornecedores from './fornecedores.service.js';

export async function fornecedoresRoute(req: IncomingMessage, res: ServerResponse) {
  const usuario = await autenticarRequisicao(req, res);
  if (!usuario || !autorizarPerfis(usuario, gestor, res)) return;
  const url = new URL(req.url ?? '', 'http://localhost');
  const recurso = url.pathname.split('/')[3];
  if (req.method === 'GET' && !recurso) {
    const parametros = [...url.searchParams];
    const consulta = consultaFornecedores.safeParse(Object.fromEntries(parametros));
    if (!consulta.success || new Set(parametros.map(([k]) => k)).size !== parametros.length) {
      throw new ErroHttp(400, 'CONSULTA_INVALIDA', 'Confira os filtros e a paginação.');
    }
    enviarJson(res, 200, await fornecedores.listarFornecedores(consulta.data));
    return;
  }
  if (req.method === 'GET') {
    enviarDados(res, 200, await fornecedores.detalharFornecedor(fornecedores.idFornecedor(recurso)));
    return;
  }
  const corpo = await lerCorpoJson(req);
  if (req.method === 'POST') {
    const dados = criarFornecedor.safeParse(corpo);
    if (!dados.success) throw new ErroHttp(400, 'DADOS_INVALIDOS', 'Confira os campos do fornecedor.');
    enviarDados(res, 201, await fornecedores.cadastrarFornecedor(dados.data, usuario.id));
    return;
  }
  const dados = editarFornecedor.safeParse(corpo);
  if (!dados.success) throw new ErroHttp(400, 'DADOS_INVALIDOS', 'Confira os campos do fornecedor.');
  enviarDados(res, 200, await fornecedores.atualizarFornecedor(fornecedores.idFornecedor(recurso), dados.data, usuario.id));
}
