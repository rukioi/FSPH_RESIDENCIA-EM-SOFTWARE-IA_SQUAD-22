import { beforeAll, afterAll, expect, test, vi } from 'vitest';
import type { AddressInfo } from 'node:net';
import { verifiedSql } from '../../src/database/scripts/verify-test-db.js';
import { criarJwt } from '../../src/security/jwt.js';
import { createApp } from '../../src/app.js';
import * as veiculosController from '../../src/modules/veiculos/veiculos.controller.js';
import * as veiculosService from '../../src/modules/veiculos/veiculos.service.js';
import * as consultasSvo from '../../src/modules/svo/svo.consultas.repository.js';
import * as dashboardSvo from '../../src/modules/svo/svo.dashboard.repository.js';
import { operations, schemas } from '../../src/shared/contract/registry.js';
import { veiculo, listaVeiculos, respostaVeiculo } from '../../src/modules/veiculos/veiculos.schemas.js';

const sql = await verifiedSql();
const server = createApp();
let base: string;
let admin: string;
let svo: string;
let negado: string;
let inactive: string;
const input = { placa:'T32TEST', marca:'Fixture', modelo:'Contrato #32', ano:2026 };
beforeAll(async () => {
  await sql`INSERT INTO public.usuario (id,nome,email,senha_hash,perfil,ativo) VALUES
    (32001,'Fixture T32 ADM','t32-adm@example.invalid','sem-login','ADM',true),
    (32002,'Fixture T32 SVO','t32-svo@example.invalid','sem-login','ATENDENTE_SVO',true),
    (32003,'Fixture T32 Motorista','t32-motorista@example.invalid','sem-login','MOTORISTA',true),
    (32004,'Fixture T32 Inativo','t32-inativo@example.invalid','sem-login','ADM',false)`;
  [admin,svo,negado,inactive] = await Promise.all(['32001','32002','32003','32004'].map(id=>criarJwt({id,perfil:'ADM'})));
  await new Promise<void>(resolve=>server.listen(0,'127.0.0.1',resolve));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});
afterAll(async () => {
  await new Promise<void>(resolve=>server.close(()=>resolve()));
  await sql`DELETE FROM public.documento_veiculo WHERE veiculo_id IN (SELECT id FROM public.veiculo WHERE placa LIKE 'T32%')`;
  await sql`DELETE FROM public.veiculo WHERE placa LIKE 'T32%'`;
  await sql`DELETE FROM public.usuario WHERE id IN (32001,32002,32003,32004)`;
  await sql.end();
});
function call(path:string,method='GET',body?:unknown,token=admin) {
  return fetch(base+path,{method,headers:{Authorization:`Bearer ${token}`,'Content-Type':'application/json'},body:body === undefined ? undefined : JSON.stringify(body)});
}
test('todas as operações protegidas do inventário mantêm 401 e a correlação',async()=>{
  for (const operation of operations.filter(o=>o.perfis.length)) {
    const response = await fetch(base+operation.path.replace('{id}','1').replace('{registroId}','1'),{method:operation.method.toUpperCase()});
    expect(response.status,operation.id).toBe(401);
    expect(response.headers.get('X-Request-Id')).toMatch(/^[a-f0-9-]{36}$/);
  }
});
test('piloto preserva perfis efetivos, conta inativa e método/Allow antes de autenticação',async()=>{
  expect((await call('/api/veiculos','GET',undefined,negado)).status).toBe(403);
  expect((await call('/api/veiculos','GET',undefined,inactive)).status).toBe(401);
  expect((await call('/api/veiculos','POST',input,svo)).status).toBe(403);
  expect((await call('/api/veiculos','GET',undefined,svo)).status).toBe(200);
  const method = await fetch(base+'/api/veiculos',{method:'OPTIONS'});
  expect(method.status).toBe(405); expect(method.headers.get('Allow')).toBe('GET, POST');
  expect((await fetch(base+'/api/veiculos/1')).status).toBe(405);
  expect((await fetch(base+'/api/dashboard/kpis')).status).toBe(404);
});
test('HTTP e PostgreSQL preservam cadastro/defaults, parcialidade, vínculo, duplicidade e exclusão',async()=>{
  expect((await call('/api/veiculos','POST',{...input,capacidade_passageiros:0})).status).toBe(400);
  expect((await call('/api/veiculos','POST',{...input,vinculo:'LOCADO'})).status).toBe(400);
  expect((await call('/api/veiculos','POST',{...input,status:null})).status).toBe(400);
  const created = await call('/api/veiculos','POST',{...input,ignorado:'sem efeito'});
  expect(created.status).toBe(201);
  const row = respostaVeiculo.parse(await created.json()).data;
  expect(row).toMatchObject({tipo:'PASSEIO',status:'DISPONIVEL',capacidade_obitos:0,capacidade_passageiros:5,quilometragem_atual:0,is_svo:false,vinculo:'PROPRIO',fornecedor_locacao:null});
  expect(typeof row.id).toBe('string'); expect(row.criado_em).toMatch(/T/);
  expect((await call('/api/veiculos','POST',input)).status).toBe(409);
  const updated = await call('/api/veiculos/'+row.id,'PUT',{marca:'Fixture editada',ano:1901,tipo:'VAN',capacidade_obitos:99});
  expect(updated.status).toBe(200);
  expect(respostaVeiculo.parse(await updated.json()).data).toMatchObject({marca:'Fixture editada',ano:2026,tipo:'PASSEIO',capacidade_obitos:0});
  const rented = await call('/api/veiculos/'+row.id,'PATCH',{vinculo:'LOCADO',fornecedor_locacao:'Fixture locação'});
  expect(rented.status).toBe(200);
  expect((await call('/api/veiculos/'+row.id,'PATCH',{vinculo:'LOCADO'})).status).toBe(400);
  const retained = respostaVeiculo.parse(await (await call('/api/veiculos/'+row.id,'PATCH',{fornecedor_locacao:null})).json()).data;
  expect(retained.fornecedor_locacao).toBe('Fixture locação');
  const own = respostaVeiculo.parse(await (await call('/api/veiculos/'+row.id,'PATCH',{vinculo:'PROPRIO'})).json()).data;
  expect(own.fornecedor_locacao).toBeNull();
  expect(own).not.toHaveProperty('fornecedor_locacao_id');
  expect(veiculo.parse(JSON.parse(JSON.stringify((await sql`SELECT * FROM public.veiculo WHERE id=${row.id}`)[0]))))
    .toEqual({ ...own, fornecedor_locacao_id: null });
  expect((await call('/api/veiculos/0','PATCH',{})).status).toBe(404);
  expect(await (await call('/api/veiculos/'+row.id,'DELETE')).json()).toEqual({data:{success:true}});
  expect((await call('/api/veiculos/'+row.id,'DELETE')).status).toBe(404);
});
test('BIGINT acima de MAX_SAFE_INTEGER e colunas nullable sobrevivem sem conversão silenciosa',async()=>{
  await sql`INSERT INTO public.veiculo (id,placa,marca,modelo,ano,tipo,status,capacidade_obitos,capacidade_passageiros,quilometragem_atual,is_svo,criado_em)
    VALUES (9007199254740993,'T32BIG',null,'Precisão',null,'PASSEIO',null,null,null,null,null,null)`;
  const rows = listaVeiculos.parse(await (await call('/api/veiculos')).json()).data;
  expect(rows.find(row=>row.placa==='T32BIG')).toMatchObject({id:'9007199254740993',marca:null,ano:null,status:null,criado_em:null});
});
test('FK de exclusão conserva 500 legado sem SQL/dado sensível',async()=>{
  const row = respostaVeiculo.parse(await (await call('/api/veiculos','POST',{...input,placa:'T32FK'})).json()).data;
  await sql`INSERT INTO public.documento_veiculo (veiculo_id,tipo_documento,data_vencimento) VALUES (${row.id},'Fixture','2030-01-01')`;
  const log = vi.spyOn(console,'error').mockImplementation(()=>{});
  try {
    const response = await call('/api/veiculos/'+row.id,'DELETE');
    expect(response.status).toBe(500);
    expect(await response.json()).toEqual({error:{code:'ERRO_INTERNO',message:'Falha ao remover veículo.'}});
    expect(JSON.stringify(log.mock.calls)).not.toContain('documento_veiculo');
  } finally { log.mockRestore(); }
});
test('SCRUM-146 consulta detalhes e históricos persistidos com autorização e respostas válidas',async()=>{
  const solicitacaoId = '32010';
  const ordemId = '32011';
  await sql.begin(async tx=>{
    await tx`INSERT INTO public.solicitacao_obito
      (id,codigo,atendente_id,local_falecimento,endereco_remocao,solicitante_nome,
       status_triagem,triagem_observacoes,triado_por_id,triado_em,criado_em)
      VALUES (${solicitacaoId},'#SVO-32010',32002,'Unidade fictícia','Rua fictícia, 10',
        'Solicitante fictício','CONFIRMADA_SVO','Triagem fictícia',32002,
        '2026-11-05 16:30:00.654321'::timestamp,'2026-11-05 14:30:00.123456'::timestamp)`;
    await tx`INSERT INTO public.ordem_coleta (id,solicitacao_obito_id,quantidade_corpos,status)
      VALUES (${ordemId},${solicitacaoId},1,'PENDENTE_ALOCACAO')`;
  });
  try {
    const casos = [
      ['/api/svo/solicitacoes/32010','DetalheSolicitacaoSvo','consultarSolicitacaoDetalhada'],
      ['/api/svo/solicitacoes/32010/historico','HistoricoSvo','consultarHistoricoSvo'],
      ['/api/svo/ordens-coleta/32011','DetalheOrdemSvo','consultarOrdemDetalhada'],
      ['/api/svo/ordens-coleta/32011/historico','HistoricoSvo','consultarHistoricoSvo'],
    ] as const;
    for (const [path,nomeSchema,funcao] of casos) {
      const response = await call(path,'GET',undefined,svo);
      expect(response.status,path).toBe(200);
      const json = await response.json();
      expect(schemas[nomeSchema].parse(json),path).toEqual(json);
      expect((await call(path+'?naoPrevisto=1','GET',undefined,svo)).status,path).toBe(400);
      expect((await call(path.replace(/3201[01]/,'9223372036854775807'),'GET',undefined,svo)).status,path).toBe(404);
      const metodo=await call(path,'DELETE',undefined,svo);
      expect(metodo.status,path).toBe(405);
      expect(metodo.headers.get('allow'),path).toBe('GET');
      const falha=vi.spyOn(consultasSvo,funcao).mockRejectedValueOnce(new Error('fixture privada'));
      try{
        const erro=await call(path,'GET',undefined,svo);
        expect(erro.status,path).toBe(500);
        expect(await erro.text()).not.toContain('fixture privada');
      }finally{falha.mockRestore();}
      if (path === '/api/svo/solicitacoes/32010') {
        expect(json.criadoEm).toBe('2026-11-05T14:30:00.123456');
        expect(json.triadoEm).toBe('2026-11-05T16:30:00.654321');
      }
      expect((await call(path,'GET',undefined,negado)).status,path).toBe(403);
      expect((await fetch(base+path)).status,path).toBe(401);
    }

  } finally {
    await sql`DELETE FROM public.ordem_coleta WHERE id=${ordemId}`;
    await sql`DELETE FROM public.solicitacao_obito WHERE id=${solicitacaoId}`;
  }
});

test('SCRUM-146/149: listas e dashboard validam HTTP, perfil efetivo e parâmetros',async()=>{
  const caminhos = [
    ['/api/svo/solicitacoes/paginadas?page=1&limit=5','ListaSolicitacoesSvoPaginada'],
    ['/api/svo/ordens-coleta/paginadas?page=1&limit=5','ListaOrdensSvoPaginada'],
    ['/api/svo/dashboard?periodo=7d','DashboardOperacionalSvo'],
    ['/api/svo/dashboard/filas','FilasOperacionaisSvo'],
    ['/api/svo/dashboard/atividades?limite=5','AtividadesRecentesSvo'],
  ] as const;
  for (const [path,nomeSchema] of caminhos) {
    const ok = await call(path,'GET',undefined,svo);
    expect(ok.status,path).toBe(200);
    const dto = await ok.json();
    expect(schemas[nomeSchema].parse(dto),path).toEqual(dto);
    const metodo = await call(path,'DELETE',undefined,svo);
    expect(metodo.status,path).toBe(405);
    expect(metodo.headers.get('allow'),path).toBe('GET');
    const erroSimulado = new Error('fixture privada');
    const falha = nomeSchema==='ListaSolicitacoesSvoPaginada'
      ? vi.spyOn(consultasSvo,'consultarSolicitacoesPaginadas')
      : nomeSchema==='ListaOrdensSvoPaginada' ? vi.spyOn(consultasSvo,'consultarOrdensPaginadas')
      : nomeSchema==='DashboardOperacionalSvo' ? vi.spyOn(dashboardSvo,'consultarDashboardSvo')
      : nomeSchema==='FilasOperacionaisSvo' ? vi.spyOn(dashboardSvo,'consultarFilasSvo')
      : vi.spyOn(dashboardSvo,'consultarAtividadesSvo');
    falha.mockRejectedValueOnce(erroSimulado);
    try{
      const erro=await call(path,'GET',undefined,svo);
      expect(erro.status,path).toBe(500);
      expect(await erro.text()).not.toContain('fixture privada');
    }finally{falha.mockRestore();}
    expect((await call(path,'GET',undefined,negado)).status,path).toBe(403);
    expect((await fetch(base+path)).status,path).toBe(401);
  }
  for (const path of [
    '/api/svo/solicitacoes/paginadas?status=',
    '/api/svo/solicitacoes/paginadas?page=0',
    '/api/svo/solicitacoes/paginadas?limit=101',
    '/api/svo/ordens-coleta/paginadas?status=INVALIDO',
    '/api/svo/dashboard?periodo=amanha',
    '/api/svo/dashboard/atividades?limite=51',
    '/api/svo/dashboard/filas?desconhecido=1',
  ]) {
    expect((await call(path,'GET',undefined,svo)).status,path).toBe(400);
  }
});

test('consultas legadas reais correspondem aos schemas sem exigir migração de formato',async()=>{
  // Anexos e anotações exigem vínculo explícito e têm suítes de integração próprias.
  for (const operation of operations.filter(o=>o.method==='get' && !o.path.includes('{id}') && !['veiculos','solicitacoes','anexos','anotacoes'].includes(o.modulo))) {
    const query = operation.path==='/api/svo/ordens-coleta' ? '?status=AGUARDANDO_DESPACHO'
      : operation.path==='/api/abastecimentos/indicadores' ? '?inicio=2099-01-01&fim=2099-01-31'
      : operation.path==='/api/relatorios' ? '?tipo=viagens&inicio=2099-01-01&fim=2099-01-31'
      : operation.path==='/api/svo/relatorios' ? '?inicio=2099-01-01&fim=2099-01-31' : '';
    const path = operation.path+query;
    const token = operation.perfis.includes('MOTORISTA') ? negado : operation.perfis.includes('ADM') ? admin : svo;
    const response = await call(path,'GET',undefined,token);
    expect(response.status,operation.id).toBe(200);
    const body = await response.json();
    const result = schemas[operation.response].safeParse(body);
    expect(result.success,result.success ? operation.id : operation.id+JSON.stringify(result.error.issues)).toBe(true);
  }
  const paged = await call('/api/admin/auditoria/logs?page=1&limit=2');
  expect(schemas.Auditoria.safeParse(await paged.json()).success).toBe(true);
});

test('listagem de veículos prova DTO exato com fixture, perfis e falha segura', async () => {
  const cadastro=await call('/api/veiculos','POST',{...input,placa:'T32LISTA'});
  expect(cadastro.status).toBe(201);
  const {data:veiculoCriado}=respostaVeiculo.parse(await cadastro.json());
  for(const token of [admin,svo]){
    const response=await call('/api/veiculos','GET',undefined,token);
    expect(response.status).toBe(200);
    const corpo=await response.json();
    const dto=listaVeiculos.parse(corpo);
    expect(dto).toEqual(corpo);
    expect(dto.data.find(row=>row.id===veiculoCriado.id)).toEqual(veiculoCriado);
  }
  const falha=vi.spyOn(veiculosController,'listarVeiculos').mockRejectedValueOnce(new Error('fixture privada'));
  try{
    const response=await call('/api/veiculos');
    expect(response.status).toBe(500);
    expect(await response.text()).not.toContain('fixture privada');
    expect(response.headers.get('x-request-id')).toBeTruthy();
  }finally{falha.mockRestore();}
  expect((await call('/api/veiculos')).status).toBe(200);
});

test.each([
  {method:'POST',handler:'criar',sucesso:201},
  {method:'PUT',handler:'editar',sucesso:200},
  {method:'PATCH',handler:'editar',sucesso:200},
  {method:'DELETE',handler:'remover',sucesso:200},
] as const)('$method veículo classifica os erros próprios e mantém estado após rejeição', async caso=>{
  const placa='T32'+caso.method;
  const [fixture]=await sql`INSERT INTO public.veiculo(placa,marca,modelo,ano,tipo)
    VALUES(${placa},'Fixture','Paridade',2026,'PASSEIO') RETURNING id::text`;
  const [conflito]=await sql`INSERT INTO public.veiculo(placa,marca,modelo,ano,tipo)
    VALUES(${placa+'X'},'Fixture','Paridade',2026,'PASSEIO') RETURNING id::text`;
  const cadastro=caso.method==='POST';
  const exclusao=caso.method==='DELETE';
  const path=cadastro?'/api/veiculos':'/api/veiculos/'+fixture.id;
  const entrada=cadastro?{...input,placa:placa+'N'}:exclusao?undefined:{marca:'Editada'};
  const estado=()=>sql`SELECT id::text,placa,marca,status FROM public.veiculo
    WHERE id IN (${fixture.id},${conflito.id}) OR placa=${placa+'N'} ORDER BY id`;
  const antes=await estado();
  expect((await fetch(base+path,{method:caso.method})).status).toBe(401);
  expect((await call(path,caso.method,entrada,svo)).status).toBe(403);
  const metodo=await fetch(base+path,{method:'OPTIONS'});
  expect(metodo.status).toBe(405);
  expect(metodo.headers.get('allow')?.split(',').map(x=>x.trim()).sort())
    .toEqual(cadastro?['GET','POST']:['DELETE','PATCH','PUT']);
  if(!cadastro)expect((await call('/api/veiculos/9223372036854775807',caso.method,entrada)).status).toBe(404);
  if(!exclusao){
    expect((await call(path,caso.method,{...entrada,vinculo:'OUTRO'})).status).toBe(400);
    expect((await call(path,caso.method,{...entrada,placa:placa+'X'})).status).toBe(409);
    for(const [tipo,body,status] of [
      ['text/plain','fixture',415],
      ['application/json',JSON.stringify({marca:'x'.repeat(66*1024)}),413],
    ] as const){
      const erro=await fetch(base+path,{method:caso.method,headers:{Authorization:'Bearer '+admin,'Content-Type':tipo},body});
      expect(erro.status).toBe(status);
    }
  }
  const falha=vi.spyOn(veiculosService,caso.handler).mockRejectedValueOnce(new Error('fixture privada'));
  try{
    const erro=await call(path,caso.method,entrada);
    expect(erro.status).toBe(500);
    expect(await erro.text()).not.toContain('fixture privada');
  }finally{falha.mockRestore();}
  expect(await estado()).toEqual(antes);

  const resposta=await call(path,caso.method,entrada);
  expect(resposta.status).toBe(caso.sucesso);
  const corpo=await resposta.json();
  const depois=await estado();
  if(exclusao){
    expect(schemas.ExclusaoVeiculo.parse(corpo)).toEqual(corpo);
    expect(depois.map(x=>x.id)).toEqual([conflito.id]);
  }else{
    expect(respostaVeiculo.parse(corpo)).toEqual(corpo);
    const row=depois.find(x=>x.id===corpo.data.id);
    expect(row).toMatchObject({placa:cadastro?placa+'N':placa,marca:cadastro?input.marca:'Editada'});
    expect(depois.find(x=>x.id===conflito.id)).toEqual(antes.find(x=>x.id===conflito.id));
  }
});
