import * as legado from '../../src/modules/documentos/documentos.controller.js';
import * as alertas from '../../src/modules/documentos/documentos.rf46.js';
import {schemas} from '../../src/shared/contract/registry.js';
import { createHash } from 'node:crypto';
import {afterAll,afterEach,beforeAll,expect,test,vi} from 'vitest';
import * as documentos from '../../src/modules/documentos/documentos.gestao.js';
import type {AddressInfo} from 'node:net';
import {createApp} from '../../src/app.js';
import {prepararAnexos,falharAuditoriaAnexo,pngAnexo} from '../helpers/documentos-fixture.js';
import {gestaoDocumentalSchemas} from '../../src/modules/documentos/documentos.gestao.schemas.js';
import {verificarDownloadPrivado} from '../helpers/download-privado.js';
const server=createApp();let fixture:Awaited<ReturnType<typeof prepararAnexos>>;let base:string;
beforeAll(async()=>{fixture=await prepararAnexos();await new Promise<void>(r=>server.listen(0,'127.0.0.1',r));base=`http://127.0.0.1:${(server.address() as AddressInfo).port}`;});
afterEach(async()=>{
  await fixture?.limparUploads();
  if(fixture){
    await fixture.sql`DELETE FROM documento_veiculo WHERE veiculo_id IN (92194,92195) AND id NOT IN (92194,92195)`;
    await fixture.sql`DELETE FROM motorista WHERE cnh='92193000001'`;
    await fixture.sql`UPDATE documento_veiculo SET data_vencimento='2028-02-29',tipo_documento='Documento teste' WHERE id IN (92194,92195)`;
    await fixture.sql`UPDATE motorista SET validade_cnh='2030-12-31',cnh='CNH-TESTE-92194',categoria_cnh='D' WHERE id=92199`;
  }
});
afterAll(async()=>{await new Promise<void>(r=>server.close(()=>r()));await fixture?.limpar();});
const headers=(ator:string|null='ADM'):Record<string,string>=>ator?{Authorization:`Bearer ${fixture.tokens[ator]}`}:{ };
const get=(path:string,ator:string|null='ADM')=>fetch(base+path,{headers:headers(ator)});
const write=(path:string,body:unknown,method='PATCH',ator:string|null='ADM')=>fetch(base+path,{method,headers:{...headers(ator),'Content-Type':'application/json'},body:JSON.stringify(body)});

test('legado sem histórico retorna versão 0 e lista vazia, sem autor inventado',async()=>{
  const atual=await get('/api/documentos/92194');expect(atual.status).toBe(200);
  expect(gestaoDocumentalSchemas.DetalheDocumental.parse(await atual.json()).data).toMatchObject({id:'92194',versao:0,registroId:'92194',dataValidade:'2028-02-29'});
  expect(await(await get('/api/documentos/92194/historico')).json()).toEqual({data:[],meta:{page:1,limit:20,total:0}});
  expect((await(await get('/api/documentos/92199?tipo=CNH_MOTORISTA')).json()).data.numeroCnh).toBe('CNH-TESTE-92194');
});

test.each(['DOCUMENTO_VEICULO','CNH_MOTORISTA'])('edição %s guarda versão/autor/instante reais e persiste após reload',async tipo=>{
  const id=tipo==='CNH_MOTORISTA'?'92199':'92194';const path=`/api/documentos/${id}?tipo=${tipo}`;
  const response=await write(path,{versao:0,dataValidade:'2028-02-29'});expect(response.status).toBe(200);
  expect((await response.json()).data.versao).toBe(1);
  for(let reload=0;reload<2;reload++){
    expect((await(await get(path)).json()).data).toMatchObject({versao:1,dataValidade:'2028-02-29'});
    const historico=gestaoDocumentalSchemas.HistoricoDocumental.parse(await(await get(`/api/documentos/${id}/historico?tipo=${tipo}`)).json());
    expect(historico.data).toHaveLength(1);expect(historico.data[0]).toMatchObject({versao:1,autorId:'92194',dataValidade:'2028-02-29'});
  }
  expect((await write(path,{versao:0,dataValidade:'2029-01-01'})).status).toBe(409);
});

test('duas edições concorrentes confirmam somente a versão e a auditoria do vencedor', async () => {
  const path = '/api/documentos/92194';
  const edicoes = [
    { ator: 'ADM', id: '92194', dataValidade: '2029-01-01' },
    { ator: 'GESTOR_FROTA', id: '92195', dataValidade: '2029-02-01' },
  ];
  const anexosAntes = await fixture.sql`SELECT id::text FROM anexo WHERE documento_veiculo_id=92194 ORDER BY id`;
  const resultados = await Promise.all(edicoes.map(({ ator, dataValidade }) =>
    write(path, { versao: 0, dataValidade }, 'PATCH', ator)));
  expect(resultados.map(r => r.status).sort()).toEqual([200, 409]);
  const vencedor = edicoes[resultados.findIndex(r => r.status === 200)]!;
  expect(await fixture.sql`SELECT data_vencimento::text AS data FROM documento_veiculo WHERE id=92194`)
    .toEqual([{ data: vencedor.dataValidade }]);
  const historico = gestaoDocumentalSchemas.HistoricoDocumental.parse(await (await get(path + '/historico')).json());
  expect(historico.data).toHaveLength(1);
  expect(historico.data[0]).toMatchObject({ versao: 1, autorId: vencedor.id, dataValidade: vencedor.dataValidade, anexoId: null });
  expect(await fixture.sql`SELECT usuario_id::text AS autor FROM log_atividade
    WHERE descricao='Registrou versão do documento ID 92194' AND usuario_id IN (92194,92195)`)
    .toEqual([{ autor: vencedor.id }]);
  expect(await fixture.sql`SELECT id::text FROM anexo WHERE documento_veiculo_id=92194 ORDER BY id`)
    .toEqual(anexosAntes);
});

test('CNH editada pela gestão legada também gera histórico; motorista nunca edita',async()=>{
  const path='/api/motoristas/92199';
  expect((await write(path,{validade_cnh:'2029-03-31'})).status).toBe(200);
  const h=await(await get('/api/documentos/92199/historico?tipo=CNH_MOTORISTA')).json();
  expect(h.data[0]).toMatchObject({versao:1,autorId:'92194',dataValidade:'2029-03-31'});
  expect((await write(path,{nome:'Fixture motorista'})).status).toBe(200);
  expect((await(await get('/api/documentos/92199/historico?tipo=CNH_MOTORISTA')).json()).meta.total).toBe(1);
  expect((await write('/api/documentos/92199?tipo=CNH_MOTORISTA',{versao:1,dataValidade:'2030-01-01'},'PATCH','MOTORISTA')).status).toBe(403);
});

test('cadastros legados documental e CNH capturam primeira versão atomicamente',async()=>{
  const response=await write('/api/documentos',{veiculo_id:92194,tipo_documento:'CRLV TESTE',data_vencimento:'2028-02-29'},'POST');
  expect(response.status).toBe(201);const dto=await response.json();expect(schemas.RespostaDocumento.parse(dto)).toEqual(dto);const {data}=dto;
  expect((await(await get(`/api/documentos/${data.id}/historico`)).json()).data[0]).toMatchObject({versao:1,autorId:'92194'});
  const motorista=await write('/api/motoristas',{nome:'Fixture CNH S9',cnh:'92193000001',categoria_cnh:'D',validade_cnh:'2030-12-31'},'POST');
  expect(motorista.status).toBe(201);const m=await motorista.json();
  expect((await(await get(`/api/documentos/${m.data.id}/historico?tipo=CNH_MOTORISTA`)).json()).data[0]).toMatchObject({versao:1,numeroCnh:'92193000001'});
});

const enviarDocumentoComArquivo = (nome: string, tipoDocumento = 'CRLV TESTE') => {
  const body=new FormData();body.append('veiculo_id','92194');body.append('tipo_documento',tipoDocumento);body.append('data_vencimento','2028-02-29');
  body.append('arquivo',new Blob([new Uint8Array(pngAnexo)],{type:'image/png'}),nome);
  return fetch(base+'/api/documentos',{method:'POST',headers:headers(),body});
};

test('multipart liga a primeira versão ao anexo privado e conserva os bytes legados',async()=>{
  const response=await enviarDocumentoComArquivo('fixture.png');expect(response.status).toBe(201);
  const {data}=await response.json();
  expect((await fixture.sql`SELECT arquivo_dados FROM documento_veiculo WHERE id=${data.id}`)[0].arquivo_dados).toEqual(pngAnexo);
  const historico=await(await get(`/api/documentos/${data.id}/historico`)).json();
  expect(historico.meta.total).toBe(1);
  const { anexoId } = historico.data[0];
  expect(anexoId).toMatch(/^[1-9]\d*$/);
  const lista=await(await get(`/api/anexos?tipoRegistro=DOCUMENTO_VEICULO&registroId=${data.id}`)).json();
  expect(lista.data).toHaveLength(1);
  expect(lista.data[0]).toMatchObject({ id: anexoId, registroId: data.id, autorId: '92194',
    nome: 'fixture.png', tamanho: pngAnexo.length, sha256: createHash('sha256').update(pngAnexo).digest('hex') });
  expect((await get(`/api/anexos/${anexoId}`,null)).status).toBe(401);
  expect((await get(`/api/anexos/${anexoId}`,'MOTORISTA')).status).toBe(403);
  await verificarDownloadPrivado(await get(`/api/anexos/${anexoId}`,'GESTOR_FROTA'), pngAnexo, 'image/png', 'arquivo');
});

test.each(['licenciamento – órgão.png', 'á'.repeat(130) + '.png'])(
  'multipart preserva o nome UTF-8 da primeira versão e do anexo privado (%s)',
  async nome => {
    const resposta = await enviarDocumentoComArquivo(nome);
    expect(resposta.status).toBe(201);
    const { data: documento } = schemas.RespostaDocumento.parse(await resposta.json());
    expect(documento.arquivo_nome).toBe(nome);

    const historico = await get(`/api/documentos/${documento.id}/historico`);
    expect(historico.status).toBe(200);
    const { data: [versao] } = gestaoDocumentalSchemas.HistoricoDocumental.parse(await historico.json());
    expect(versao.anexoId).toMatch(/^[1-9]\d*$/);
    const anexos = await get(`/api/anexos?tipoRegistro=DOCUMENTO_VEICULO&registroId=${documento.id}`);
    expect(anexos.status).toBe(200);
    expect((await anexos.json()).data).toMatchObject([{ id: versao.anexoId, nome }]);
    expect(await (await get(`/api/anexos/${versao.anexoId}`, 'GESTOR_FROTA')).arrayBuffer())
      .toEqual(new Uint8Array(pngAnexo).buffer);
  },
);

test('nome aceito só pelo multipart legado preserva cadastro e bytes sem gerar anexo incompatível',async()=>{
  const nomeLegado = '   ';
  const response=await enviarDocumentoComArquivo(nomeLegado);expect(response.status).toBe(201);
  const {data}=await response.json();
  expect(data.arquivo_nome).toBe(nomeLegado);
  expect((await fixture.sql`SELECT arquivo_dados FROM documento_veiculo WHERE id=${data.id}`)[0].arquivo_dados).toEqual(pngAnexo);
  const historico=await(await get(`/api/documentos/${data.id}/historico`)).json();
  expect(historico.data[0]).toMatchObject({ versao: 1, anexoId: null });
});

test.each(['2027-02-29','2026-04-31','2026-02-30'])('data civil inválida %s não escreve histórico',async dataValidade=>{
  expect((await write('/api/documentos/92194',{versao:0,dataValidade})).status).toBe(400);
  expect(await fixture.sql`SELECT id FROM documento_historico WHERE documento_veiculo_id=92194`).toHaveLength(0);
});

test('filtros por veículo SVO, CNH, situação e período civil inclusivo usam registros reais',async()=>{
  await fixture.sql`UPDATE documento_veiculo SET data_vencimento=CURRENT_DATE WHERE id=92194`;
  const hoje=await get('/api/documentos/consulta?veiculoId=92194&situacao=HOJE');expect(hoje.status).toBe(200);
  expect((await hoje.json()).data).toHaveLength(1);
  expect((await(await get('/api/documentos/consulta?motoristaId=92199&tipo=CNH_MOTORISTA')).json()).data[0].registroId).toBe('92199');
  expect((await(await get('/api/documentos/consulta?veiculoId=92195&inicio=2028-02-29&fim=2028-02-29')).json()).data).toHaveLength(1);
  expect((await(await get('/api/documentos/consulta?veiculoId=92195&inicio=2028-03-01')).json()).meta.total).toBe(0);
  for(const query of ['inicio=2026-02-30','inicio=2028-03-01&fim=2028-02-29','page=1e2','tipo=OUTRO','limit=101','page=1&page=2'])
    expect((await get('/api/documentos/consulta?'+query)).status).toBe(400);
});

test('anexo de outra entidade não pode integrar versão; arquivo correto pode',async()=>{
  const [data] = await fixture.sql<{ id: string }[]>`
    INSERT INTO public.anexo (documento_veiculo_id, nome, tipo, tamanho, sha256, dados, autor_id)
    VALUES (92195, 'x.png', 'image/png', ${pngAnexo.length},
      ${createHash('sha256').update(pngAnexo).digest('hex')}, ${pngAnexo}, 92194)
    RETURNING id::text
  `;
  expect((await write('/api/documentos/92194',{versao:0,dataValidade:'2029-01-01',anexoId:data.id})).status).toBe(404);
  expect((await write('/api/documentos/92195',{versao:0,dataValidade:'2029-01-01',anexoId:data.id})).status).toBe(200);
  expect((await(await get('/api/documentos/92195/historico')).json()).data[0].anexoId).toBe(data.id);
});

test('401/403/404 protegem listagem, detalhe/histórico e edição',async()=>{
  for(const path of ['/api/documentos/consulta','/api/documentos/92194','/api/documentos/92194/historico']){
    expect((await get(path,null)).status).toBe(401);
    for(const perfil of ['MOTORISTA','ATENDENTE_SVO','SOLICITANTE_INTERNO'])expect((await get(path,perfil)).status).toBe(403);
  }
  expect((await get('/api/documentos/999999999')).status).toBe(404);
  expect((await get('/api/documentos/999999999/historico')).status).toBe(404);
});

test('falha real de auditoria reverte alteração e versão; legado não persiste cadastro parcial',async()=>{
  await falharAuditoriaAnexo(fixture.admin,async()=>{
    expect((await write('/api/documentos/92194',{versao:0,dataValidade:'2029-01-01'})).status).toBe(500);
    expect((await write('/api/documentos',{veiculo_id:92194,tipo_documento:'Não deve persistir',data_vencimento:'2029-01-01'},'POST')).status).toBe(500);
    expect((await enviarDocumentoComArquivo('rollback.png', 'Não deve persistir')).status).toBe(500);
  });
  expect((await(await get('/api/documentos/92194')).json()).data).toMatchObject({dataValidade:'2028-02-29',versao:0});
  expect(await fixture.sql`SELECT id FROM documento_veiculo WHERE tipo_documento='Não deve persistir' AND veiculo_id=92194`).toHaveLength(0);
  expect(await fixture.sql`SELECT id FROM public.anexo WHERE autor_id=92194 AND nome='rollback.png'`).toHaveLength(0);
});

test.each([
  {path:'/api/documentos/consulta?veiculoId=92194',invalido:'/api/documentos/consulta?tipo=OUTRO',schema:gestaoDocumentalSchemas.ListaDocumental,metodos:['GET'],handler:'consultarDocumentos'},
  {path:'/api/documentos/92194',invalido:'/api/documentos/92194?tipo=OUTRO',schema:gestaoDocumentalSchemas.DetalheDocumental,metodos:['GET','PATCH'],handler:'detalharDocumento'},
  {path:'/api/documentos/92194/historico',invalido:'/api/documentos/92194/historico?limit=0',schema:gestaoDocumentalSchemas.HistoricoDocumental,metodos:['GET'],handler:'detalharDocumento'},
] as const)('consulta documental $path confirma DTO, validação e erros técnicos',async caso=>{
  const ok=await get(caso.path,'GESTOR_FROTA');
  expect(ok.status).toBe(200);
  const corpo=await ok.json();
  expect(caso.schema.parse(corpo)).toEqual(corpo);
  if(caso.handler==='consultarDocumentos'){
    expect(corpo.data).toHaveLength(1);
    expect(corpo.data[0].registroId).toBe('92194');
  }
  expect((await get(caso.invalido)).status).toBe(400);
  const method=await fetch(base+caso.path,{method:'DELETE',headers:headers()});
  expect(method.status).toBe(405);
  expect(method.headers.get('allow')?.split(',').map(x=>x.trim()).sort()).toEqual([...caso.metodos].sort());
  const falha=vi.spyOn(documentos,caso.handler).mockRejectedValueOnce(new Error('fixture privada'));
  try{
    const erro=await get(caso.path);
    expect(erro.status).toBe(500);
    expect(await erro.text()).not.toContain('fixture privada');
  }finally{falha.mockRestore();}
});


test.each([
  {path:'/api/documentos',schema:schemas.Documentos,falha:()=>vi.spyOn(legado,'listarDocumentos')},
  {path:'/api/documentos/pendencias',schema:schemas.PendenciasDocumentos,falha:()=>vi.spyOn(legado,'buscarPendenciasDocumentos')},
  {path:'/api/documentos/alertas',schema:schemas.AlertasDocumentais,falha:()=>vi.spyOn(alertas,'listarAlertasDocumentais')},
])('$path confirma contrato, perfis e erro sanitizado',async caso=>{
  expect((await get(caso.path,null)).status).toBe(401);
  expect((await get(caso.path,'ATENDENTE_SVO')).status).toBe(403);
  const resposta=await get(caso.path,'GESTOR_FROTA');
  expect(resposta.status).toBe(200);
  const dto=await resposta.json();
  expect(caso.schema.parse(dto)).toEqual(dto);
  const metodo=await fetch(base+caso.path,{method:'DELETE'});
  expect(metodo.status).toBe(405);
  expect(metodo.headers.get('allow')).toContain('GET');
  if(caso.path.endsWith('/alertas'))expect((await get(caso.path+'?dias=abc')).status).toBe(400);
  const falha=caso.falha().mockRejectedValueOnce(new Error('fixture privada'));
  try{
    const erro=await get(caso.path);
    expect(erro.status).toBe(500);
    expect(await erro.text()).not.toContain('fixture privada');
  }finally{falha.mockRestore();}
});


test.each([
  {path:'/api/documentos',method:'POST',body:{veiculo_id:92194,tipo_documento:'Fixture prova',data_vencimento:'2029-01-01'},falha:()=>vi.spyOn(legado,'criarDocumento')},
  {path:'/api/documentos/92194',method:'PATCH',body:{versao:0,dataValidade:'2029-01-01'},falha:()=>vi.spyOn(documentos,'editarDocumento')},
])('$method $path classifica transporte, autorização e falhas',async caso=>{
  expect((await write(caso.path,caso.body,caso.method,null)).status).toBe(401);
  expect((await write(caso.path,caso.body,caso.method,'ATENDENTE_SVO')).status).toBe(403);
  if(caso.method==='PATCH')expect((await write('/api/documentos/999999999',caso.body)).status).toBe(404);
  const metodo=await fetch(base+caso.path,{method:'DELETE'});
  expect(metodo.status).toBe(405);
  expect(metodo.headers.get('allow')).toContain(caso.method);
  for(const [tipo,body,status] of [
    ['text/plain','fixture',415],['application/json',JSON.stringify({nome:'x'.repeat(caso.method==='PATCH'?66*1024:1024*1024+100)}),413],
  ] as const){
    const r=await fetch(base+caso.path,{method:caso.method,body,headers:{...headers(),'Content-Type':tipo}});
    expect(r.status).toBe(status);
  }
  const falha=caso.falha().mockRejectedValueOnce(new Error('fixture privada'));
  try{
    const erro=await write(caso.path,caso.body,caso.method);
    expect(erro.status).toBe(500);
    expect(await erro.text()).not.toContain('fixture privada');
  }finally{falha.mockRestore();}
});
