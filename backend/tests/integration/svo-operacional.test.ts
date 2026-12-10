import { afterAll, beforeAll, expect, test, vi } from 'vitest';
import type { AddressInfo } from 'node:net';
import { createApp } from '../../src/app.js';
import { schemas } from '../../src/shared/contract/registry.js';
import * as repositorio from '../../src/modules/svo/svo.operacional.repository.js';
import * as fila from '../../src/modules/svo/svo.repository.js';
import { criarJwt } from '../../src/security/jwt.js';
import { prepararFixtureSvo, usuarios as U, motoristas as M, veiculo as V, segundoVeiculo as V2, ordens as O } from './svo-operacional.fixture.js';

let fixture: Awaited<ReturnType<typeof prepararFixtureSvo>>;
const server=createApp();
let base='';let atendente='';let motorista1='';let motorista2='';let admin='';
function req(path:string,token:string,method='GET',body?:unknown){return fetch(base+path,{
  method,headers:{Authorization:`Bearer ${token}`,'Content-Type':'application/json'},
  body:body===undefined?undefined:JSON.stringify(body),
});}

beforeAll(async()=>{
  fixture=await prepararFixtureSvo();
  [atendente,motorista1,motorista2,,admin]=await Promise.all(U.map(id=>criarJwt({id:String(id),perfil:'ADM'})));
  await new Promise<void>(resolve=>server.listen(0,'127.0.0.1',resolve));
  base=`http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});
afterAll(async()=>{
  await new Promise<void>(resolve=>server.close(()=>resolve()));
  await fixture?.limpar();
});

test('dashboard SVO agregado mantém a mesma visão para ADM e atendente', async () => {
  const path = '/api/svo/dashboard?periodo=7d';
  const [adm, svo] = await Promise.all([req(path, admin), req(path, atendente)]);
  expect(adm.status).toBe(200);
  expect(svo.status).toBe(200);
  const dadosAdm = await adm.json();
  expect(schemas.DashboardOperacionalSvo.parse(dadosAdm)).toEqual(dadosAdm);
  expect(dadosAdm).toEqual(await svo.json());
  expect((await fetch(base + path)).status).toBe(401);
  expect((await req('/api/svo/dashboard/filas', admin)).status).toBe(403);
});

test('SCRUM-145 impede motorista de ver fila SVO e atendente de executar ordem',async()=>{
  expect((await req('/api/svo/dashboard',motorista1)).status).toBe(403);
  expect((await req('/api/svo/ordens-coleta/minhas',atendente)).status).toBe(403);
  expect((await req('/api/svo/ordens-coleta/minhas',admin)).status).toBe(403);
  expect((await fetch(base+'/api/svo/ordens-coleta/minhas')).status).toBe(401);
  expect((await req(`/api/svo/ordens-coleta/${O[0]}/iniciar`,atendente,'PATCH',{kmInicial:10})).status).toBe(403);
});

test('SCRUM-132/147 despacha 3/4 e 4/4, bloqueia quinta unidade e preserva SQL',async()=>{
  const recursos=await req('/api/svo/recursos-disponiveis',atendente);
  expect(recursos.status).toBe(200);
  const dados=await recursos.json();
  expect(dados.veiculos.find((v:{id:string})=>v.id===String(V))).toMatchObject({ocupacao:0,capacidade:4});
  const despachar=(order:number,driver:number)=>req(`/api/svo/ordens-coleta/${order}/despachar`,atendente,'PATCH',{
    motoristaId:driver,veiculoId:V,
  });
  expect((await despachar(O[0],M[0])).status).toBe(200);
  expect((await (await req(`/api/svo/veiculos/${V}/ocupacao`,atendente)).json()).ocupacao).toBe(3);
  expect((await despachar(O[1],M[1])).status).toBe(200);
  expect((await (await req(`/api/svo/veiculos/${V}/ocupacao`,atendente)).json()).ocupacao).toBe(4);
  expect((await despachar(O[2],M[2])).status).toBe(409);
  const [ordem]=await fixture.sql`SELECT status::text,motorista_id,veiculo_id FROM public.ordem_coleta WHERE id=${O[2]}`;
  expect(ordem).toMatchObject({status:'PENDENTE_ALOCACAO',motorista_id:null,veiculo_id:null});
});

test('SCRUM-145/148 leitura é somente da própria ordem, km e transições são auditados',async()=>{
  const path=`/api/svo/ordens-coleta/${O[0]}`;
  expect((await req('/api/svo/ordens-coleta/minhas',motorista1)).status).toBe(200);
  expect((await req('/api/svo/ordens-coleta/minhas/'+O[0],motorista2)).status).toBe(404);
  expect((await req(path+'/iniciar',motorista2,'PATCH',{kmInicial:10})).status).toBe(404);
  expect((await req(path+'/etapa',motorista1,'PATCH')).status).toBe(409);
  expect((await req(path+'/iniciar',motorista1,'PATCH',{kmInicial:100})).status).toBe(200);
  expect((await req(path+'/iniciar',motorista1,'PATCH',{kmInicial:100})).status).toBe(409);
  expect((await req(path+'/etapa',motorista1,'PATCH')).status).toBe(200);
  expect((await req(path+'/concluir',motorista1,'PATCH',{kmFinal:99})).status).toBe(409);
  expect((await req(path+'/concluir',motorista1,'PATCH',{kmFinal:110})).status).toBe(200);
  expect((await req(path+'/concluir',motorista1,'PATCH',{kmFinal:110})).status).toBe(409);
  const [ordem]=await fixture.sql`SELECT status::text,km_inicial,km_final,data_inicio,data_fim FROM public.ordem_coleta WHERE id=${O[0]}`;
  expect(ordem).toMatchObject({status:'CONCLUIDA',km_inicial:100,km_final:110});
  expect(ordem.data_inicio).not.toBeNull();expect(ordem.data_fim).not.toBeNull();
  expect((await (await req(`/api/svo/veiculos/${V}/ocupacao`,atendente)).json()).ocupacao).toBe(1);
  const logs=await fixture.sql`SELECT descricao FROM public.log_atividade WHERE usuario_id=${U[1]} ORDER BY id`;
  expect(logs.map(l=>l.descricao)).toEqual([
    `Ordem de coleta #OC-${O[0]} iniciada`,
    `Ordem de coleta #OC-${O[0]} entrou em transporte`,
    `Ordem de coleta #OC-${O[0]} concluída`,
  ]);
  expect((await req(`/api/svo/ordens-coleta/${O[1]}/cancelar`,atendente,'PATCH',{})).status).toBe(200);
  expect((await (await req(`/api/svo/veiculos/${V}/ocupacao`,atendente)).json()).ocupacao).toBe(0);
});

test('SCRUM-147 dois despachos concorrentes não passam de quatro corpos', async()=>{
  const despachar=(order:number,driver:number)=>req(`/api/svo/ordens-coleta/${order}/despachar`,
    atendente,'PATCH',{motoristaId:driver,veiculoId:V2});
  const anexosAntes=await fixture.sql`SELECT id::text FROM public.anexo WHERE ordem_coleta_id IN (${O[3]},${O[4]}) ORDER BY id`;
  const resultados=await Promise.all([despachar(O[3],M[0]),despachar(O[4],M[1])]);
  expect(resultados.map(r=>r.status).sort()).toEqual([200,409]);
  const [ocupacao]=await fixture.sql`SELECT COALESCE(SUM(quantidade_corpos),0)::int AS ocupacao
    FROM public.ordem_coleta WHERE veiculo_id=${V2}
      AND status IN ('EM_DESLOCAMENTO','EM_TRANSPORTE')`;
  expect([2,3]).toContain(Number(ocupacao.ocupacao));
  const ordens=await fixture.sql`SELECT status::text,motorista_id,veiculo_id FROM public.ordem_coleta
    WHERE id IN (${O[3]},${O[4]}) ORDER BY id`;
  expect(ordens.filter(r=>r.status==='EM_DESLOCAMENTO')).toHaveLength(1);
  expect(ordens.filter(r=>r.status==='PENDENTE_ALOCACAO')).toHaveLength(1);
  const vencedor = resultados.findIndex(r => r.status === 200);
  expect(ordens[vencedor]).toMatchObject({ status: 'EM_DESLOCAMENTO', motorista_id: String(M[vencedor]), veiculo_id: String(V2) });
  expect(ordens[1-vencedor]).toMatchObject({ status: 'PENDENTE_ALOCACAO', motorista_id: null, veiculo_id: null });
  const auditoria = await fixture.sql`SELECT usuario_id::text AS autor, descricao FROM public.log_atividade
    WHERE descricao IN (${'Ordem de coleta #OC-' + O[3] + ' despachada'},${'Ordem de coleta #OC-' + O[4] + ' despachada'})`;
  expect(auditoria).toEqual([{ autor: String(U[0]), descricao: 'Ordem de coleta #OC-' + O[3+vencedor] + ' despachada' }]);
  expect(await fixture.sql`SELECT id::text FROM public.anexo WHERE ordem_coleta_id IN (${O[3]},${O[4]}) ORDER BY id`).toEqual(anexosAntes);
});

test.each([
  {rota:'/api/svo/recursos-disponiveis',schema:schemas.RecursosDisponiveisSvo,handler:'recursosDisponiveisSvo'},
  {rota:'/api/svo/veiculos/'+V+'/ocupacao',schema:schemas.OcupacaoSvo,handler:'ocupacaoSvo'},
] as const)('GET $rota usa DTO operacional e trata erros declarados',async caso=>{
  const ok=await req(caso.rota,atendente);
  expect(ok.status).toBe(200);
  const corpo=await ok.json();
  expect(caso.schema.parse(corpo)).toEqual(corpo);
  if(caso.handler==='ocupacaoSvo'){
    expect(corpo).toMatchObject({id:String(V),capacidade:4});
    expect((await req('/api/svo/veiculos/9223372036854775807/ocupacao',atendente)).status).toBe(404);
  }else{
    expect(corpo.veiculos.find((v:{id:string})=>v.id===String(V))).toMatchObject({capacidade:4});
  }
  expect((await req(caso.rota+'?naoPrevisto=1',atendente)).status).toBe(400);
  expect((await fetch(base+caso.rota)).status).toBe(401);
  expect((await req(caso.rota,admin)).status).toBe(403);
  const metodo=await req(caso.rota,atendente,'DELETE');
  expect(metodo.status).toBe(405);
  expect(metodo.headers.get('allow')).toBe('GET');
  const falha=vi.spyOn(repositorio,caso.handler).mockRejectedValueOnce(new Error('fixture privada'));
  try{
    const erro=await req(caso.rota,atendente);
    expect(erro.status).toBe(500);
    expect(await erro.text()).not.toContain('fixture privada');
  }finally{falha.mockRestore();}
});

test.each([
  {path:'/api/svo/ordens-coleta?status=AGUARDANDO_DESPACHO',schema:schemas.OrdensSvo,recurso:'fila'},
  {path:'/api/svo/solicitacoes?status=CONFIRMADA_SVO',schema:schemas.SolicitacoesSvo,recurso:'pedidos'},
  {path:'/api/svo/ordens-coleta/minhas',schema:schemas.MinhasOrdensSvo,recurso:'minhas'},
  {path:'/api/svo/ordens-coleta/minhas/{id}',schema:schemas.MinhaOrdemSvo,recurso:'propria'},
] as const)('GET $path mantém formato e escopo próprios',async caso=>{
  const proprio=caso.recurso==='minhas'||caso.recurso==='propria';
  const ordemId=caso.recurso==='minhas'?38146:38147;
  const solicitacaoId=caso.recurso==='minhas'?38136:38137;
  const caminho=caso.path.replace('{id}',String(ordemId));
  if(proprio){
    await fixture.sql.begin(async tx=>{
      await tx`INSERT INTO public.solicitacao_obito
        (id,codigo,atendente_id,local_falecimento,endereco_remocao,solicitante_nome,status_triagem,triado_por_id,triado_em)
        VALUES (${solicitacaoId},${'#SVO-'+solicitacaoId},${U[0]},'Unidade fictícia','Rua fictícia','Pessoa fictícia',
          'CONFIRMADA_SVO',${U[0]},timezone('America/Maceio',CURRENT_TIMESTAMP))`;
      await tx`INSERT INTO public.ordem_coleta (id,solicitacao_obito_id,quantidade_corpos,status,motorista_id,veiculo_id)
        VALUES (${ordemId},${solicitacaoId},1,'EM_DESLOCAMENTO',${M[0]},${V})`;
    });
  }
  try{
    const ator=proprio?motorista1:atendente;
    const negado=proprio?atendente:admin;
    const ok=await req(caminho,ator);
    expect(ok.status).toBe(200);
    const dto=await ok.json();
    expect(caso.schema.parse(dto)).toEqual(dto);
    if(caso.recurso==='minhas')expect(dto.data.some((x:{id:string})=>x.id===String(ordemId))).toBe(true);
    if(caso.recurso==='propria'){
      expect(dto.id).toBe(String(ordemId));
      const alheio=await req(caminho,motorista2);
      const ausente=await req(caminho.replace(String(ordemId),'9223372036854775807'),ator);
      expect([alheio.status,ausente.status]).toEqual([404,404]);
      expect(await alheio.json()).toEqual(await ausente.json());
    }
    const invalid = caso.recurso==='fila'?'/api/svo/ordens-coleta?status=OUTRO'
      :caminho+(caminho.includes('?')?'&':'?')+'outro=1';
    expect((await req(invalid,ator)).status).toBe(400);
    expect((await fetch(base+caminho)).status).toBe(401);
    expect((await req(caminho,negado)).status).toBe(403);
    const metodo=await req(caminho,ator,'DELETE');
    expect(metodo.status).toBe(405);
    expect(metodo.headers.get('allow')?.split(',').map(x=>x.trim()).sort())
      .toEqual(caso.recurso==='pedidos'?['GET','POST']:['GET']);
    const falha=caso.recurso==='minhas'?vi.spyOn(repositorio,'minhasOrdens')
      :caso.recurso==='propria'?vi.spyOn(repositorio,'minhaOrdem')
      :caso.recurso==='fila'?vi.spyOn(fila,'listarOrdensPendentes'):vi.spyOn(fila,'listarSolicitacoes');
    falha.mockRejectedValueOnce(new Error('fixture privada'));
    try{
      const erro=await req(caminho,ator);
      expect(erro.status).toBe(500);
      expect(await erro.text()).not.toContain('fixture privada');
    }finally{falha.mockRestore();}
  }finally{
    if(proprio){
      await fixture.sql.begin(async tx=>{
        await tx`DELETE FROM public.ordem_coleta WHERE id=${ordemId} AND solicitacao_obito_id=${solicitacaoId}`;
        await tx`DELETE FROM public.solicitacao_obito WHERE id=${solicitacaoId} AND atendente_id=${U[0]}`;
      });
    }
  }
});

test.each([
  {acao:'despachar',statusAntes:'PENDENTE_ALOCACAO',statusDepois:'EM_DESLOCAMENTO',body:{motoristaId:M[2],veiculoId:V},evento:'ordem_despachada'},
  {acao:'iniciar',statusAntes:'EM_DESLOCAMENTO',statusDepois:'EM_DESLOCAMENTO',body:{kmInicial:100},evento:'ordem_iniciada'},
  {acao:'etapa',statusAntes:'EM_DESLOCAMENTO',statusDepois:'EM_TRANSPORTE',body:undefined,evento:'ordem_transporte'},
  {acao:'concluir',statusAntes:'EM_TRANSPORTE',statusDepois:'CONCLUIDA',body:{kmFinal:110},evento:'ordem_concluida'},
  {acao:'cancelar',statusAntes:'EM_DESLOCAMENTO',statusDepois:'CANCELADA',body:{},evento:'ordem_cancelada'},
] as const)('PATCH $acao confirma estado e auditoria sem alterar registros a partir de erro',async caso=>{
  const gestao=caso.acao==='despachar'||caso.acao==='cancelar';
  const ator=gestao?atendente:await criarJwt({id:String(U[3]),perfil:'MOTORISTA'});
  const id=O[2],path='/api/svo/ordens-coleta/'+id+'/'+caso.acao;
  const iniciada=caso.acao==='etapa'||caso.acao==='concluir';
  await fixture.sql`UPDATE public.ordem_coleta SET status=${caso.statusAntes},motorista_id=${caso.acao==='despachar'?null:M[2]},
    veiculo_id=${caso.acao==='despachar'?null:V},km_inicial=${iniciada?100:null},km_final=NULL,
    data_inicio=${iniciada?'2099-01-01 08:00:00':null},data_fim=NULL WHERE id=${id}`;
  const estado=()=>fixture.sql`SELECT status::text,km_inicial,km_final,data_inicio,data_fim,motorista_id::text,veiculo_id::text
    FROM public.ordem_coleta WHERE id=${id}`;
  const antes=await estado();
  expect((await fetch(base+path,{method:'PATCH'})).status).toBe(401);
  expect((await req(path,gestao?motorista1:atendente,'PATCH',caso.body)).status).toBe(403);
  const ausente=await req(path.replace(String(id),'999999999'),ator,'PATCH',caso.body);
  expect(ausente.status).toBe(404);
  if(!gestao)expect((await req(path,motorista1,'PATCH',caso.body)).status).toBe(404);
  const metodo=await req(path,ator,'OPTIONS');
  expect(metodo.status).toBe(405);
  expect(metodo.headers.get('allow')).toBe('PATCH');
  if(caso.body){
    expect((await req(path,ator,'PATCH',{kmInicial:-1,kmFinal:-1,extra:true})).status).toBe(400);
    for(const [tipo,body,status] of [
      ['text/plain','fixture',415],
      ['application/json',JSON.stringify({descricao:'x'.repeat(66*1024)}),413],
    ] as const){
      const r=await fetch(base+path,{method:'PATCH',headers:{Authorization:'Bearer '+ator,'Content-Type':tipo},body});
      expect(r.status).toBe(status);
    }
  }else expect((await req(path+'?extra=x',ator,'PATCH')).status).toBe(400);
  const falha=caso.acao==='despachar'?vi.spyOn(repositorio,'prepararDespacho')
    :caso.acao==='cancelar'?vi.spyOn(repositorio,'cancelarOrdem'):vi.spyOn(repositorio,'executarOrdem');
  falha.mockRejectedValueOnce(new Error('fixture privada'));
  try{
    const r=await req(path,ator,'PATCH',caso.body);
    expect(r.status).toBe(500);
    expect(await r.text()).not.toContain('fixture privada');
  }finally{falha.mockRestore();}
  expect(await estado()).toEqual(antes);
  const ok=await req(path,ator,'PATCH',caso.body);
  expect(ok.status).toBe(200);
  const corpo=await ok.json();
  expect((caso.acao==='despachar'?schemas.OrdemDespachada:schemas.OrdemExecucaoSvo).parse(corpo)).toEqual(corpo);
  const [depois]=await estado();
  expect(depois.status).toBe(caso.statusDepois);
  if(caso.acao==='iniciar')expect(depois.km_inicial).toBe(100);
  if(caso.acao==='concluir')expect(depois.km_final).toBe(110);
  expect(depois).toMatchObject({motorista_id:String(M[2]),veiculo_id:String(V)});
  expect((await req(path,ator,'PATCH',caso.body)).status).toBe(caso.acao==='despachar'?404:409);
  expect(await estado()).toEqual([depois]);
  const logs=await fixture.sql`SELECT usuario_id::text AS autor FROM log_atividade
    WHERE descricao LIKE ${'Ordem de coleta #OC-'+id+' %'} AND tipo_evento=${caso.evento}`;
  expect(logs).toEqual([{autor:String(gestao?U[0]:U[3])}]);
});
