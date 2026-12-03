import { beforeAll, afterAll, expect, test, vi } from 'vitest';
import type { AddressInfo } from 'node:net';
import { verifiedSql } from '../../src/database/scripts/verify-test-db.js';
import { createApp } from '../../src/app.js';
import { criarJwt } from '../../src/security/jwt.js';
import { notificacoesSchemas } from '../../src/modules/notificacoes/notificacoes.schemas.js';
import * as repositorio from '../../src/modules/notificacoes/notificacoes.repository.js';
import { registrarAtividades } from '../../src/modules/auditoria/auditoria.service.js';

const sql = await verifiedSql();
const server = createApp();
let base: string, gestor: string, outro: string, inativo: string;
beforeAll(async()=>{
  await sql`INSERT INTO public.usuario(id,nome,email,senha_hash,perfil,ativo) VALUES
    (91001,'Fixture notificações','notif-gestor@example.invalid','sem-login','GESTOR_FROTA',true),
    (91002,'Fixture destinatário','notif-outro@example.invalid','sem-login','SOLICITANTE_INTERNO',true),
    (91003,'Fixture inativo','notif-inativo@example.invalid','sem-login','ADM',false),
    (91004,'Fixture motorista','notif-motorista@example.invalid','sem-login','MOTORISTA',true)`;
  [gestor,outro,inativo] = await Promise.all(['91001','91002','91003'].map(id=>criarJwt({id,perfil:'ADM'})));
  await new Promise<void>(resolve=>server.listen(0,'127.0.0.1',resolve));
  base=`http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});
afterAll(async()=>{
  await new Promise<void>(resolve=>server.close(()=>resolve()));
  await sql`DELETE FROM public.notificacao WHERE descricao='Solicitação #TRP-91001'`;
  await sql`DELETE FROM public.log_atividade WHERE solicitacao_viagem_id=91001`;
  await sql`DELETE FROM public.solicitacao_viagem WHERE id=91001`;
  await sql`DELETE FROM public.motorista WHERE id=91001`;
  await sql`DELETE FROM public.usuario WHERE id IN (91001,91002,91003,91004)`;
  await sql.end();
});
function call(path='',method='GET',token=gestor) {
  return fetch(base+'/api/notificacoes'+path,{method,headers:{Authorization:`Bearer ${token}`}});
}
test('caixa exige sessão atual, limita filtros e oculta destinatários alheios',async()=>{
  expect((await fetch(base+'/api/notificacoes')).status).toBe(401);
  expect((await call('','GET',inativo)).status).toBe(401);
  for (const query of ['?page=0','?limit=101','?usuarioId=91002','?filtro=outro','?page=1&page=2']) {
    expect((await call(query)).status).toBe(400);
  }
  const [row] = await sql`INSERT INTO public.notificacao(usuario_id,chave,titulo,descricao,categoria)
    VALUES(91001,'fixture-leitura','Aviso real','Descrição mínima','informacao') RETURNING id::text`;
  const caixa = notificacoesSchemas.ListaNotificacoes.parse(await (await call()).json());
  expect(caixa.data.some(n=>n.id===row.id)).toBe(true);
  expect((await call(`/${row.id}/ler`,'POST',outro)).status).toBe(404);
  expect((await call(`/${row.id}/ler`,'POST')).status).toBe(200);
  const [lida] = await sql`SELECT lida_em FROM public.notificacao WHERE id=${row.id}`;
  expect(lida.lida_em).toBeInstanceOf(Date);
  await call(`/${row.id}/ler`,'POST');
  const [repetida] = await sql`SELECT lida_em FROM public.notificacao WHERE id=${row.id}`;
  expect(repetida.lida_em).toEqual(lida.lida_em);
});
test('evento de solicitação e aviso são atômicos; rollback não deixa notificação',async()=>{
  const [antes] = await sql`SELECT count(*)::int AS total FROM public.notificacao WHERE usuario_id=91001`;
  await expect(sql.begin(async tx=>{
    await tx`INSERT INTO public.solicitacao_viagem(id,codigo,solicitante_id,origem,destino,data_hora_saida)
      VALUES(91001,'TRP-91001',91002,'Sede','Unidade','2030-01-01 10:00:00')`;
    await registrarAtividades(tx,'91002',[{operacao:'solicitacao_viagem_criada',recursoId:'91001'}]);
    const [aviso] = await tx`SELECT titulo FROM public.notificacao WHERE usuario_id=91001 AND descricao='Solicitação #TRP-91001'`;
    expect(aviso.titulo).toBe('Nova solicitação aguardando análise');
    throw new Error('rollback da fixture');
  })).rejects.toThrow('rollback da fixture');
  const [depois] = await sql`SELECT count(*)::int AS total FROM public.notificacao WHERE usuario_id=91001`;
  expect(depois.total).toBe(antes.total);
});

test('evento confirmado aparece na caixa do solicitante e vencimento não duplica a cada sincronização',async()=>{
  await sql.begin(async tx=>{
    await tx`INSERT INTO public.solicitacao_viagem(id,codigo,solicitante_id,origem,destino,data_hora_saida)
      VALUES(91001,'TRP-91001',91002,'Sede','Unidade','2030-01-01 10:00:00')`;
    await registrarAtividades(tx,'91002',[{operacao:'solicitacao_viagem_criada',recursoId:'91001'}]);
  });
  const caixa = notificacoesSchemas.ListaNotificacoes.parse(await (await call('','GET',outro)).json());
  expect(caixa.data.some(n=>n.descricao==='Solicitação #TRP-91001')).toBe(true);
  await sql`INSERT INTO public.motorista(id,nome,cnh,categoria_cnh,validade_cnh)
    VALUES(91001,'Fixture CNH notificações','NOTIF91001','B',timezone('America/Maceio',CURRENT_TIMESTAMP)::date-1)`;
  expect((await call('/sincronizar','POST')).status).toBe(200);
  expect((await call('/sincronizar','POST')).status).toBe(200);
  const rows = await sql`SELECT categoria FROM public.notificacao WHERE usuario_id=91001 AND chave LIKE 'cnh:91001:%'`;
  expect(rows).toHaveLength(1);expect(rows[0].categoria).toBe('urgente');
  const outraCaixa = await sql`SELECT id FROM public.notificacao WHERE usuario_id=91002 AND chave LIKE 'cnh:%'`;
  expect(outraCaixa).toHaveLength(0);
});

test.each([
  {rota:'/api/notificacoes', query:'?page=1&filtro=nao-lidas', invalida:'?page=0', ator:'91001', alias:false},
  {rota:'/api/motorista/notificacoes', query:'?pagina=1&lida=false', invalida:'?lida=sim', ator:'91004', alias:true},
])('GET $rota restringe a caixa ao titular e protege os erros declarados', async caso => {
  const token = await criarJwt({id:caso.ator,perfil:'ADM'});
  const [propria] = await sql`INSERT INTO public.notificacao(usuario_id,chave,titulo,descricao,categoria)
    VALUES(${caso.ator},'fixture-206-caixa-propria','Propria','Fixture 206','informacao') RETURNING id::text`;
  const [alheia] = await sql`INSERT INTO public.notificacao(usuario_id,chave,titulo,descricao,categoria)
    VALUES(91002,'fixture-206-caixa-alheia','Alheia','Fixture 206','informacao') RETURNING id::text`;
  try {
    const url = base + caso.rota;
    const headers = { Authorization:'Bearer '+token };
    const estado = () => sql`SELECT id::text,lida_em FROM notificacao WHERE id IN (${propria.id},${alheia.id}) ORDER BY id`;
    const antes = await estado();
    const resposta = await fetch(url+caso.query,{headers});
    expect(resposta.status).toBe(200);
    const corpo = await resposta.json();
    expect(notificacoesSchemas.ListaNotificacoes.parse(corpo)).toEqual(corpo);
    expect(corpo.data.map((n:{id:string})=>n.id)).toContain(propria.id);
    expect(corpo.data.map((n:{id:string})=>n.id)).not.toContain(alheia.id);
    expect((await fetch(url+caso.invalida,{headers})).status).toBe(400);
    expect((await fetch(url)).status).toBe(401);
    if(caso.alias)expect((await fetch(url,{headers:{Authorization:'Bearer '+gestor}})).status).toBe(403);
    const metodo = await fetch(url,{method:'DELETE',headers});
    expect(metodo.status).toBe(405);
    expect(metodo.headers.get('allow')).toBe('GET');
    const falha = vi.spyOn(repositorio,'consultarCaixa').mockRejectedValueOnce(new Error('fixture privada'));
    try {
      const erro = await fetch(url,{headers});
      expect(erro.status).toBe(500);
      expect(await erro.text()).not.toContain('fixture privada');
      expect(erro.headers.get('x-request-id')).toBeTruthy();
    } finally { falha.mockRestore(); }
    expect(await estado()).toEqual(antes);
  } finally {
    await sql`DELETE FROM notificacao WHERE id IN (${propria.id},${alheia.id}) AND descricao='Fixture 206'`;
  }
});

test.each([
  {rota:'/api/notificacoes/{id}/ler', method:'POST', ator:'91001', outro:'91002', alias:false},
  {rota:'/api/motorista/notificacoes/{id}/lida', method:'PATCH', ator:'91004', outro:'-27004', alias:true},
])('$method $rota preserva a primeira leitura e a caixa alheia', async caso => {
  const titular = await criarJwt({id:caso.ator,perfil:'ADM'});
  const outroTitular = await criarJwt({id:caso.outro,perfil:'ADM'});
  const rows = await sql`INSERT INTO notificacao(usuario_id,chave,titulo,descricao,categoria) VALUES
    (${caso.ator},'fixture-206-lida-propria','Fixture','Fixture 206 leitura','informacao'),
    (${caso.outro},'fixture-206-lida-alheia','Fixture','Fixture 206 leitura','informacao') RETURNING id::text,usuario_id::text`;
  const propria = rows.find(row=>row.usuario_id===caso.ator)!;
  const alheia = rows.find(row=>row.usuario_id===caso.outro)!;
  const path = (id:string) => base + caso.rota.replace('{id}',id);
  const request = (id:string,token:string|null=titular,method:string=caso.method) => fetch(path(id),{
    method,headers:token?{Authorization:'Bearer '+token}:{},
  });
  const estado = () => sql`SELECT id::text,lida_em FROM notificacao
    WHERE id IN (${propria.id},${alheia.id}) ORDER BY id`;
  try {
    const antes = await estado();
    expect((await request(propria.id,null)).status).toBe(401);
    if(caso.alias)expect((await request(propria.id,gestor)).status).toBe(403);
    expect((await request('9223372036854775808')).status).toBe(400);
    const cruzado = await request(propria.id,outroTitular);
    const inexistente = await request('9223372036854775807');
    expect([cruzado.status,inexistente.status]).toEqual([404,404]);
    expect(await cruzado.json()).toEqual(await inexistente.json());
    const metodo = await request(propria.id,titular,'DELETE');
    expect(metodo.status).toBe(405);
    expect(metodo.headers.get('allow')).toBe(caso.method);
    const falha = vi.spyOn(repositorio,'marcarLeitura').mockRejectedValueOnce(new Error('fixture privada'));
    try {
      const erro = await request(propria.id);
      expect(erro.status).toBe(500);
      expect(await erro.text()).not.toContain('fixture privada');
    } finally { falha.mockRestore(); }
    expect(await estado()).toEqual(antes);
    const primeira=await request(propria.id);
    expect(primeira.status).toBe(200);
    const corpo=await primeira.json();
    expect(notificacoesSchemas.NotificacoesAtualizadas.parse(corpo)).toEqual({data:{atualizadas:1}});
    const lidas=await estado();
    expect(lidas.find(row=>row.id===propria.id)?.lida_em).toBeInstanceOf(Date);
    expect(lidas.find(row=>row.id===alheia.id)?.lida_em).toBeNull();
    expect((await request(propria.id)).status).toBe(200);
    expect(await estado()).toEqual(lidas);
  } finally {
    await sql`DELETE FROM notificacao WHERE id IN (${propria.id},${alheia.id}) AND descricao='Fixture 206 leitura'`;
  }
});


test.each([
  ['/ler-todas','marcarLeitura'],
  ['/sincronizar','sincronizarVencimentos'],
] as const)('%s usa somente o destinatário da sessão e distingue falhas técnicas',async(path,handler)=>{
  const linhas=await sql`INSERT INTO notificacao(usuario_id,chave,titulo,descricao,categoria) VALUES
    (91002,'scrum206-caixa-titular','Fixture','Fixture SCRUM-206','informacao'),
    (91004,'scrum206-caixa-alheia','Fixture','Fixture SCRUM-206','informacao')
    RETURNING id::text`;
  const ids=linhas.map(l=>l.id);
  const estado=()=>sql`SELECT usuario_id::text,lida_em FROM notificacao WHERE id=ANY(${ids}::bigint[]) ORDER BY usuario_id`;
  const url=base+'/api/notificacoes'+path+'?usuarioId=91004';
  const request=(autenticado=true,method='POST')=>fetch(url,{method,
    headers:autenticado?{Authorization:'Bearer '+outro}:{}});
  try{
    const antes=await estado();
    expect((await request(false)).status).toBe(401);
    const metodo=await request(false,'DELETE');
    expect(metodo.status).toBe(405);
    expect(metodo.headers.get('allow')).toBe('POST');
    const falha=vi.spyOn(repositorio,handler).mockRejectedValueOnce(new Error('fixture privada'));
    try{
      const r=await request();
      expect(r.status).toBe(500);
      expect(await r.text()).not.toContain('fixture privada');
    }finally{falha.mockRestore();}
    expect(await estado()).toEqual(antes);
    const r=await request();
    expect(r.status).toBe(200);
    const dto=await r.json();
    expect(notificacoesSchemas.NotificacoesAtualizadas.parse(dto)).toEqual(dto);
    const depois=await estado();
    expect(depois[1]).toEqual(antes[1]);
    if(path==='/ler-todas')expect(depois[0].lida_em).toBeInstanceOf(Date);
    else{
      expect(dto).toEqual({data:{atualizadas:0}});
      expect(depois).toEqual(antes);
    }
    expect((await request()).status).toBe(200);
    expect(await estado()).toEqual(depois);
  }finally{await sql`DELETE FROM notificacao WHERE id=ANY(${ids}::bigint[]) AND descricao='Fixture SCRUM-206'`;}
});
