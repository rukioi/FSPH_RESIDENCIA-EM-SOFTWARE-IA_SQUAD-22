import * as repositorio from '../../src/modules/svo/svo.repository.js';
import {schemas} from '../../src/shared/contract/registry.js';
import { afterAll, beforeAll, expect, test, vi } from 'vitest';
import type { AddressInfo } from 'node:net';
import { createApp } from '../../src/app.js';
import { criarJwt } from '../../src/security/jwt.js';
import { verifiedSql } from '../../src/database/scripts/verify-test-db.js';

const sql = await verifiedSql();
const server = createApp();
let base: string;
let tokenSvo: string;
let tokenAdmin: string;
const cadastradas: string[] = [];
const atendenteId = '34001';

beforeAll(async () => {
  await sql`
    INSERT INTO public.usuario (id, nome, email, senha_hash, perfil, ativo)
    VALUES
      (34001, 'Fixture SCRUM-131 SVO', 's131-svo@example.invalid', 'sem-login', 'ATENDENTE_SVO', TRUE),
      (34002, 'Fixture SCRUM-131 ADM', 's131-adm@example.invalid', 'sem-login', 'ADM', TRUE)
  `;
  tokenSvo = await criarJwt({ id: atendenteId, perfil: 'ATENDENTE_SVO' });
  tokenAdmin = await criarJwt({ id: '34002', perfil: 'ADM' });
  await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});

afterAll(async () => {
  await new Promise<void>(resolve => server.close(() => resolve()));
  await sql`DELETE FROM public.log_atividade WHERE usuario_id = 34001`;
  for (const id of cadastradas) {
    await sql`DELETE FROM public.ordem_coleta WHERE solicitacao_obito_id = ${id}`;
    await sql`DELETE FROM public.solicitacao_obito WHERE id = ${id}`;
  }
  await sql`DELETE FROM public.usuario WHERE id IN (34001, 34002)`;
  await sql.end();
});

async function novaSolicitacao(): Promise<string> {
  const resposta = await fetch(base + '/api/svo/solicitacoes', {
    method: 'POST',
    headers: { Authorization: `Bearer ${tokenSvo}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      localFalecimento: 'Unidade de testes',
      enderecoRemocao: 'Rua fictícia, 100',
      solicitanteNome: 'Pessoa fictícia',
    }),
  });
  expect(resposta.status).toBe(201);
  const corpo = await resposta.json();
  const id = schemas.SolicitacaoSvo.shape.solicitacao.shape.id.parse(corpo?.solicitacao?.id);
  cadastradas.push(id);
  expect(schemas.SolicitacaoSvo.parse(corpo)).toEqual(corpo);
  expect(corpo.solicitacao.criadoEm).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{6}$/);
  return id;
}

function triagem(method: 'POST' | 'PATCH', id: string, body: unknown, token = tokenSvo) {
  return fetch(`${base}/api/svo/solicitacoes/${id}/triagem`, {
    method,
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

async function dashboard() {
  const resposta = await fetch(base + '/api/svo/dashboard', {
    headers: { Authorization: `Bearer ${tokenSvo}` },
  });
  expect(resposta.status).toBe(200);
  return resposta.json();
}

async function horariosLocais(id: string) {
  const [linha] = await sql`
    SELECT abs(extract(epoch FROM (criado_em - timezone('America/Maceio', CURRENT_TIMESTAMP)))) < 120 AS criado_local,
           abs(extract(epoch FROM (triado_em - timezone('America/Maceio', CURRENT_TIMESTAMP)))) < 120 AS triado_local
    FROM public.solicitacao_obito WHERE id=${id}
  `;
  expect(linha).toEqual({criado_local:true,triado_local:true});
}

async function dadosPersistidos(id: string) {
  const [s] = await sql`
    SELECT status_triagem::text AS status_triagem, triagem_observacoes,
           triado_por_id::text AS triado_por_id, triado_em
    FROM public.solicitacao_obito WHERE id = ${id}
  `;
  const ordens = await sql`
    SELECT id::text AS id, status::text AS status, quantidade_corpos
    FROM public.ordem_coleta WHERE solicitacao_obito_id = ${id}
  `;
  return { s, ordens };
}

test('PATCH permite salvar rascunho duas vezes, sem finalizar ou gerar ordem', async () => {
  const id = await novaSolicitacao();
  for (const observacao of ['Primeira observação fictícia', 'Segunda observação fictícia']) {
    const resposta = await triagem('PATCH', id, { triagemObservacoes: observacao });
    expect(resposta.status).toBe(200);
    const body = await resposta.json();
    expect(body).toMatchObject({
      solicitacaoId: id, statusTriagem: 'AGUARDANDO_TRIAGEM', triagemObservacoes: observacao,
    });
    expect(body.atividades).toHaveLength(1);
  }
  const { s, ordens } = await dadosPersistidos(id);
  expect(s).toMatchObject({
    status_triagem: 'AGUARDANDO_TRIAGEM',
    triagem_observacoes: 'Segunda observação fictícia',
    triado_por_id: null, triado_em: null,
  });
  expect(ordens).toHaveLength(0);
});

test('POST confirma SVO, cria exatamente uma ordem e impede repetição', async () => {
  const id = await novaSolicitacao();
  const antes = await dashboard();
  const decisao = {
    decisao: 'CONFIRMADA_SVO', triagemObservacoes: 'Competência SVO fictícia', quantidadeCorpos: 2,
  };
  const primeira = await triagem('POST', id, decisao);
  expect(primeira.status).toBe(200);
  const body = await primeira.json();
  expect(body.solicitacao).toMatchObject({
    id, codigo: `#SVO-${id}`, statusTriagem: 'CONFIRMADA_SVO', triadoPorId: atendenteId,
  });
  expect(body.solicitacao.triadoEm).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{6}$/);
  expect(body.ordemColeta).toMatchObject({
    codigo: `#OC-${body.ordemColeta.id}`,
    status: 'PENDENTE_ALOCACAO', quantidadeCorpos: 2,
  });
  expect(body.atividades).toHaveLength(2);
  const { s, ordens } = await dadosPersistidos(id);
  expect(s.status_triagem).toBe('CONFIRMADA_SVO');
  expect(s.triado_por_id).toBe(atendenteId);
  expect(s.triado_em).not.toBeNull();
  await horariosLocais(id);
  expect(ordens).toHaveLength(1);
  expect(Number(ordens[0].quantidade_corpos)).toBe(2);
  const depois = await dashboard();
  expect(depois.indicadores.confirmadasSvo).toBe(antes.indicadores.confirmadasSvo + 1);
  expect(depois.indicadores.ordensColeta).toBe(antes.indicadores.ordensColeta + 1);
  expect(depois.visaoGeral.confirmadasSvo).toBe(antes.visaoGeral.confirmadasSvo + 1);
  expect((await triagem('POST', id, decisao)).status).toBe(409);
  expect((await triagem('PATCH', id, { triagemObservacoes: 'Alteração proibida' })).status).toBe(409);
  expect((await dadosPersistidos(id)).ordens).toHaveLength(1);
});

test('POST encaminha ao IML sem criar ordem e preserva a decisão', async () => {
  const id = await novaSolicitacao();
  const antes = await dashboard();
  const resposta = await triagem('POST', id, {
    decisao: 'ENCAMINHADA_IML', triagemObservacoes: 'Encaminhamento fictício',
  });
  expect(resposta.status).toBe(200);
  const body = await resposta.json();
  expect(body.solicitacao.statusTriagem).toBe('ENCAMINHADA_IML');
  expect(body.ordemColeta).toBeNull();
  const { s, ordens } = await dadosPersistidos(id);
  expect(s.status_triagem).toBe('ENCAMINHADA_IML');
  expect(s.triado_por_id).toBe(atendenteId);
  expect(s.triado_em).not.toBeNull();
  await horariosLocais(id);
  expect(ordens).toHaveLength(0);
  const depois = await dashboard();
  expect(depois.indicadores.encaminhadasIml).toBe(antes.indicadores.encaminhadasIml + 1);
  expect(depois.visaoGeral.encaminhadasIml).toBe(antes.visaoGeral.encaminhadasIml + 1);
  expect((await triagem('POST', id, {
    decisao: 'CONFIRMADA_SVO', quantidadeCorpos: 1, triagemObservacoes: 'Não deve alterar',
  })).status).toBe(409);
});

test('duas confirmações concorrentes geram uma única ordem', async () => {
  const id = await novaSolicitacao();
  const decisao = {
    decisao: 'CONFIRMADA_SVO', triagemObservacoes: 'Teste concorrente', quantidadeCorpos: 1,
  };
  const respostas = await Promise.all([
    triagem('POST', id, decisao), triagem('POST', id, decisao),
  ]);
  expect(respostas.map(r => r.status).sort()).toEqual([200, 409]);
  const { s, ordens } = await dadosPersistidos(id);
  expect(s.status_triagem).toBe('CONFIRMADA_SVO');
  expect(ordens).toHaveLength(1);
});

test('rotas protegem sessão e perfil e validam corpo/IDs', async () => {
  const id = await novaSolicitacao();
  const url = `${base}/api/svo/solicitacoes/${id}/triagem`;
  const corpo = JSON.stringify({ triagemObservacoes: 'Teste de acesso' });
  const anonimo = await fetch(url, {
    method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: corpo,
  });
  expect(anonimo.status).toBe(401);
  expect((await triagem('PATCH', id, { triagemObservacoes: 'Teste' }, tokenAdmin)).status).toBe(403);
  expect((await triagem('POST', id, { decisao: 'ENCAMINHADA_IML', triagemObservacoes: 'Teste' }, tokenAdmin)).status).toBe(403);
  for (const invalido of [
    {}, { triagemObservacoes: '   ' }, { triagemObservacoes: 'x'.repeat(2001) },
    { triagemObservacoes: 'Teste', triadoPorId: atendenteId },
  ]) {
    expect((await triagem('PATCH', id, invalido)).status).toBe(400);
  }
  for (const invalido of [
    { decisao: 'CONFIRMADA_SVO', triagemObservacoes: 'Teste' },
    { decisao: 'CONFIRMADA_SVO', triagemObservacoes: 'Teste', quantidadeCorpos: 0 },
    { decisao: 'CONFIRMADA_SVO', triagemObservacoes: 'Teste', quantidadeCorpos: 5 },
    { decisao: 'ENCAMINHADA_IML', triagemObservacoes: 'Teste', quantidadeCorpos: 1 },
    { decisao: 'INVALIDA', triagemObservacoes: 'Teste' },
  ]) {
    expect((await triagem('POST', id, invalido)).status).toBe(400);
  }
  expect((await triagem('PATCH', '9223372036854775808', { triagemObservacoes: 'Teste' })).status).toBe(400);
  expect((await triagem('PATCH', '999999999999999999', { triagemObservacoes: 'Teste' })).status).toBe(404);
  const { s, ordens } = await dadosPersistidos(id);
  expect(s.status_triagem).toBe('AGUARDANDO_TRIAGEM');
  expect(ordens).toHaveLength(0);
});


test.each([
  {method:'POST',handler:'criarSolicitacao',body:{localFalecimento:'Fixture',enderecoRemocao:'Rua fictícia',solicitanteNome:'Pessoa fictícia'}},
  {method:'PATCH',handler:'salvarTriagemParcial',body:{triagemObservacoes:'Fixture'}},
  {method:'POST',handler:'finalizarTriagem',body:{decisao:'ENCAMINHADA_IML',triagemObservacoes:'Fixture'}},
] as const)('$handler classifica autorização, transporte e falhas sem persistir',async caso=>{
  const cadastro=caso.handler==='criarSolicitacao';
  const id=cadastro?null:await novaSolicitacao();
  const path=base+'/api/svo/solicitacoes'+(cadastro?'':'/'+id+'/triagem');
  const enviar=(token:string,tipo:string,body:string,url=path)=>fetch(url,{method:caso.method,body,
    headers:{...(token?{Authorization:'Bearer '+token}:{}),'Content-Type':tipo}});
  const valid=JSON.stringify(caso.body);
  const antes=()=>sql`SELECT count(*)::int AS total FROM solicitacao_obito WHERE atendente_id=34001`;
  const inicio=await antes();
  const estado=id?await dadosPersistidos(id):null;
  expect((await enviar('','application/json',valid)).status).toBe(401);
  expect((await enviar(tokenAdmin,'application/json',valid)).status).toBe(403);
  expect((await enviar(tokenSvo,'application/json','{}')).status).toBe(400);
  if(!cadastro)expect((await enviar(tokenSvo,'application/json',valid,path.replace(String(id),'999999999'))).status).toBe(404);
  const metodo=await fetch(path,{method:'DELETE'});
  expect(metodo.status).toBe(405);
  expect(metodo.headers.get('allow')).toContain(caso.method);
  expect((await enviar(tokenSvo,'text/plain','fixture')).status).toBe(415);
  expect((await enviar(tokenSvo,'application/json',JSON.stringify({descricao:'x'.repeat(66*1024)}))).status).toBe(413);
  if(cadastro){
    const duplicado=vi.spyOn(repositorio,'criarSolicitacao').mockRejectedValueOnce(Object.assign(new Error('fixture privada'),{code:'23505'}));
    try{expect((await enviar(tokenSvo,'application/json',valid)).status).toBe(409);}
    finally{duplicado.mockRestore();}
  }
  const falha=vi.spyOn(repositorio,caso.handler).mockRejectedValueOnce(new Error('fixture privada'));
  try{
    const r=await enviar(tokenSvo,'application/json',valid);
    expect(r.status).toBe(500);
    expect(await r.text()).not.toContain('fixture privada');
  }finally{falha.mockRestore();}
  expect(await antes()).toEqual(inicio);
  if(id)expect(await dadosPersistidos(id)).toEqual(estado);
});
