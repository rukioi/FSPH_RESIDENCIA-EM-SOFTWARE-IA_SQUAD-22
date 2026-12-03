import * as repositorio from '../../src/modules/usuarios/usuarios.repository.js';
import { afterAll, beforeAll, expect, test, vi } from 'vitest';
import bcrypt from 'bcrypt';
import { randomBytes } from 'node:crypto';
import { SignJWT } from 'jose';
import type { AddressInfo } from 'node:net';
import { criarJwt } from '../../src/security/jwt.js';
import { createApp } from '../../src/app.js';
import { verifiedSql } from '../../src/database/scripts/verify-test-db.js';
import { authSchemas } from '../../src/modules/auth/auth.schemas.js';
import { usuariosSchemas } from '../../src/modules/usuarios/usuarios.schemas.js';

let sql: Awaited<ReturnType<typeof verifiedSql>>;
const server = createApp();
let base: string;
let adminToken: string;
const ids = [29001, 29002];
beforeAll(async () => {
  sql = await verifiedSql();
  await sql`insert into public.usuario (id,nome,email,senha_hash,perfil,ativo) values
    (29001,'Fixture T29 Admin','t29-admin@example.invalid','fixture-sem-login','ADM',true),
    (29002,'Fixture T29 Alvo','t29-alvo@example.invalid','fixture-sem-login','GESTOR_FROTA',true)`;
  adminToken = await criarJwt({ id: '29001', perfil: 'ADM' });
  await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});
afterAll(async () => {
  await new Promise<void>(resolve => server.close(() => resolve()));
  await sql`delete from public.log_atividade where usuario_id in ${sql(ids)}`;
  await sql`delete from public.usuario where id in ${sql(ids)} or email = 't29-novo@example.invalid'`;
  await sql.end();
});
async function call(path: string, token = adminToken, method = 'GET', body?: unknown) {
  return fetch(base + path, { method, headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body) });
}
test('usuário inativo/inexistente é 401 e perfil efetivo muda acesso sem novo JWT', async () => {
  const token = await criarJwt({ id: '29002', perfil: 'ADM' });
  expect((await call('/api/admin/usuarios', token)).status).toBe(403);
  const sessao = await call('/api/auth/sessao?id=29001', token);
  expect(sessao.status).toBe(200);
  const corpo = await sessao.json();
  expect(authSchemas.Sessao.parse(corpo)).toEqual(corpo);
  expect(corpo).toEqual({ data: { id: '29002', nome: 'Fixture T29 Alvo', email: 't29-alvo@example.invalid', perfil: 'GESTOR_FROTA' } });
  await sql`update public.usuario set perfil='ADM' where id=29002`;
  const lista = await call('/api/admin/usuarios', token);
  expect(lista.status).toBe(200);
  const dados = await lista.json();
  expect(usuariosSchemas.Usuarios.parse(dados)).toEqual(dados);
  expect(dados.find((row:{id:string})=>row.id==='29002')).toEqual({
    id:'29002', nome:'Fixture T29 Alvo', email:'t29-alvo@example.invalid', perfil:'ADM', ativo:true, criado_em:expect.any(String),
  });
  await sql`update public.usuario set ativo=false where id=29002`;
  expect((await call('/api/auth/sessao', token)).status).toBe(401);
  expect((await call('/api/admin/usuarios', await criarJwt({ id:'29999', perfil:'ADM' }))).status).toBe(401);
});
test('campos internos e perfis visuais são rejeitados sem alterar o registro', async () => {
  for (const extra of [{ativo:false}, {senha_hash:'privado'}, {id:7}, {criado_em:'2020-01-01'}, {perfil:'Gestor da Frota'}]) {
    const response = await call('/api/admin/usuarios/29002', adminToken, 'PUT',
      {nome:'Fixture T29 Alvo',email:'t29-alvo@example.invalid',perfil:'SOLICITANTE_INTERNO',...extra});
    expect(response.status).toBe(400);
  }
});
test('status exige booleano explícito e repetição não inverte nem duplica auditoria', async () => {
  const path='/api/admin/usuarios/29002/status';
  expect((await call(path,adminToken,'PATCH')).status).toBe(400);
  expect((await call(path,adminToken,'PATCH',{ativo:'true'})).status).toBe(400);
  for (let i=0;i<2;i++) {
    const response=await call(path,adminToken,'PATCH',{ativo:true});
    expect(response.status).toBe(200);
    const dto=await response.json();
    expect(usuariosSchemas.UsuarioStatus.parse(dto)).toEqual(dto);
    expect(dto.ativo).toBe(true);
  }
  const [row]=await sql`select count(*)::int as n from public.log_atividade where usuario_id=29001 and descricao like '%29002%Ativo%'`;
  expect(row.n).toBe(1);
});
test('senha inválida em criação ou edição preserva usuário e auditoria', async () => {
  const dados = { nome: 'Fixture T29 Novo', email: 't29-novo@example.invalid', perfil: 'SOLICITANTE_INTERNO' };
  const [antes] = await sql`SELECT senha_hash='fixture-sem-login' AS inalterada FROM public.usuario WHERE id=29002`;
  const [auditoria] = await sql`SELECT count(*)::int AS total FROM public.log_atividade WHERE usuario_id=29001`;
  expect(antes.inalterada).toBe(true);
  for (const senha of ['a'.repeat(7), 'é'.repeat(37)]) {
    expect((await call('/api/admin/usuarios', adminToken, 'POST', { ...dados, senha })).status).toBe(400);
    expect((await call('/api/admin/usuarios/29002', adminToken, 'PUT',
      { ...dados, email: 't29-alvo@example.invalid', senha })).status).toBe(400);
  }
  expect(await sql`SELECT senha_hash='fixture-sem-login' AS inalterada FROM public.usuario WHERE id=29002`)
    .toEqual([{ inalterada: true }]);
  expect(await sql`SELECT id FROM public.usuario WHERE email='t29-novo@example.invalid'`).toHaveLength(0);
  expect(await sql`SELECT count(*)::int AS total FROM public.log_atividade WHERE usuario_id=29001`).toEqual([auditoria]);
});

test('cadastro e edição persistem enum real e nunca retornam hash', async () => {
  const dados={nome:'Fixture T29 Novo',email:'t29-novo@example.invalid',perfil:'SOLICITANTE_INTERNO',senha:'T29-fixture-2026!'};
  const response=await call('/api/admin/usuarios',adminToken,'POST',dados);
  expect(response.status).toBe(201);
  const novo=await response.json();
  expect(usuariosSchemas.Usuario.parse(novo)).toEqual(novo);
  expect(novo.perfil).toBe('SOLICITANTE_INTERNO');
  expect(novo).not.toHaveProperty('senha_hash');
  const updated=await call(`/api/admin/usuarios/${novo.id}`,adminToken,'PUT',{nome:dados.nome,email:dados.email,perfil:'GESTOR_FROTA'});
  expect(updated.status).toBe(200);
  const dto=await updated.json();
  expect(usuariosSchemas.Usuario.parse(dto)).toEqual(dto);
  expect(dto.perfil).toBe('GESTOR_FROTA');
  expect(await sql`SELECT perfil, senha_hash <> 'fixture-sem-login' AS protegida FROM usuario WHERE id=${novo.id}`)
    .toEqual([{perfil:'GESTOR_FROTA',protegida:true}]);
  expect((await call('/api/admin/usuarios/29999/status',adminToken,'PATCH',{ativo:true})).status).toBe(404);
});

test('todas as famílias protegidas negam ausência de token e usuário desativado', async () => {
  const token=await criarJwt({id:'29002',perfil:'ADM'});
  await sql`update public.usuario set ativo=false where id=29002`;
  for (const [method,path] of [
    ['GET','/api/auth/sessao'], ['GET','/api/dashboard'], ['GET','/api/dashboard/graficos'],
    ['GET','/api/dashboard/pendencias'], ['GET','/api/dashboard/gestor'],
    ['GET','/api/veiculos'], ['POST','/api/veiculos'], ['PUT','/api/veiculos/1'], ['DELETE','/api/veiculos/1'],
    ['GET','/api/motoristas'], ['POST','/api/motoristas'], ['PATCH','/api/motoristas/1'], ['DELETE','/api/motoristas/1'],
    ['GET','/api/documentos'], ['POST','/api/documentos'], ['GET','/api/documentos/pendencias'],
    ['GET','/api/abastecimentos'], ['POST','/api/abastecimentos'],
    ['GET','/api/admin/usuarios'], ['POST','/api/admin/usuarios'], ['PUT','/api/admin/usuarios/1'],
    ['PATCH','/api/admin/usuarios/1/status'], ['GET','/api/admin/auditoria/logs'],
    ['GET','/api/svo/ordens-coleta'], ['POST','/api/svo/solicitacoes'], ['PATCH','/api/svo/ordens-coleta/1/despachar'],
  ]) {
    expect((await fetch(base+path,{method})).status,path).toBe(401);
    expect((await call(path,token,method)).status,path).toBe(401);
  }
  const huge=await criarJwt({id:'99999999999999999999',perfil:'ADM'});
  expect((await call('/api/auth/sessao',huge)).status).toBe(401);
});
test('concorrência de status grava apenas uma mudança e preserva matriz sem equivalência ADM/SVO',async()=>{
  const path='/api/admin/usuarios/29002/status';
  const responses=await Promise.all([call(path,adminToken,'PATCH',{ativo:true}),call(path,adminToken,'PATCH',{ativo:true})]);
  expect(responses.map(r=>r.status)).toEqual([200,200]);
  const [count]=await sql`select count(*)::int as n from public.log_atividade where usuario_id=29001 and descricao like '%29002%Ativo%'`;
  expect(count.n).toBe(2); // One earlier activation and one concurrent transition, not two.
  expect((await call('/api/svo/ordens-coleta',adminToken)).status).toBe(403);
});

test('login real confirma o DTO, nega senha incorreta e não grava sessão ou auditoria', async () => {
  const senha = randomBytes(16).toString('hex');
  const hash = await bcrypt.hash(senha, 4);
  const email = 't29-admin@example.invalid';
  await sql`UPDATE public.usuario SET senha_hash=${hash} WHERE id=29001`;
  const estado = () => sql`SELECT (SELECT md5(to_jsonb(u)::text) FROM public.usuario u WHERE id=29001) AS usuario,
    (SELECT count(*)::int FROM public.log_atividade WHERE usuario_id=29001) AS auditoria`;
  const antes = await estado();
  const login = (dados: unknown) => fetch(base + '/api/auth/login', {
    method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(dados),
  });
  const incorreta = await login({ email, senha: senha + 'a' });
  const ausente = await login({ email: 'nao-cadastrado@example.invalid', senha });
  expect([incorreta.status,ausente.status]).toEqual([401,401]);
  expect(await incorreta.json()).toEqual(await ausente.json());
  const correta = await login({ email, senha });
  expect(correta.status).toBe(200);
  const corpo = await correta.json();
  expect(authSchemas.Login.parse(corpo)).toEqual(corpo);
  expect(corpo.usuario).toEqual({ id:'29001', nome:'Fixture T29 Admin', email, perfil:'ADM' });
  const sessao = await call('/api/auth/sessao',corpo.token);
  expect(sessao.status).toBe(200);
  expect((await sessao.json()).data).toEqual(corpo.usuario);
  expect(await estado()).toEqual(antes);
});

test('sessão rejeita token inválido, expirado ou com assinatura alterada para conta ativa', async()=>{
  const exp = await new SignJWT({ perfil:'ADM' }).setProtectedHeader({alg:'HS256'})
    .setSubject('29001').setExpirationTime(1).sign(new TextEncoder().encode(process.env.JWT_SECRET!));
  const [cabecalho,payload,assinatura] = adminToken.split('.');
  const corrompido = [cabecalho,payload,(assinatura[0]==='A'?'B':'A')+assinatura.slice(1)].join('.');
  for(const token of ['invalido',exp,corrompido]){
    const resposta = await call('/api/auth/sessao',token);
    expect(resposta.status).toBe(401);
    expect((await resposta.json()).error.code).toBe('NAO_AUTENTICADO');
  }
  expect((await call('/api/auth/sessao',adminToken)).status).toBe(200);
});


test.each([
  ['POST','','criarUsuarioComAtividade',{nome:'Fixture',email:'t29-falha@example.invalid',perfil:'MOTORISTA',senha:'T29-fixture-2026!'}],
  ['PUT','/29002','editarUsuarioComAtividade',{nome:'Fixture',email:'t29-alvo@example.invalid',perfil:'GESTOR_FROTA'}],
  ['PATCH','/29002/status','alterarStatusComAtividade',{ativo:true}],
] as const)('%s valida transporte e sanitiza falha sem efeito persistido',async(method,segmento,handler,body)=>{
  const path='/api/admin/usuarios'+segmento;
  const gestor=await criarJwt({id:'-27002',perfil:'GESTOR_FROTA'});
  const estado=()=>sql`select id::text,nome,ativo,perfil from public.usuario
    where id=29002 or email='t29-falha@example.invalid' order by id`;
  const antes=await estado();
  const trilha=()=>sql`select count(*)::int as n from public.log_atividade where usuario_id=29001`;
  const auditoria=await trilha();
  expect((await call(path,'',method,body)).status).toBe(401);
  expect((await call(path,gestor,method,body)).status).toBe(403);
  const naoPermitido=await fetch(base+path,{method:'DELETE'});
  expect(naoPermitido.status).toBe(405);
  expect(naoPermitido.headers.get('allow')).toContain(method);
  if(method==='PUT')expect((await call('/api/admin/usuarios/29999',adminToken,method,body)).status).toBe(404);
  for(const [tipo,dados,status] of [
    ['text/plain','fixture',415],['application/json',JSON.stringify({nome:'x'.repeat(66*1024)}),413],
  ] as const) {
    expect((await fetch(base+path,{method,body:dados,headers:{
      Authorization:'Bearer '+adminToken,'Content-Type':tipo,
    }})).status).toBe(status);
  }
  const falha=vi.spyOn(repositorio,handler).mockRejectedValueOnce(new Error('fixture privada'));
  try{
    const r=await call(path,adminToken,method,body);
    expect(r.status).toBe(500);
    expect(await r.text()).not.toContain('fixture privada');
  }finally{falha.mockRestore();}
  expect(await estado()).toEqual(antes);
  expect(await trilha()).toEqual(auditoria);
});
