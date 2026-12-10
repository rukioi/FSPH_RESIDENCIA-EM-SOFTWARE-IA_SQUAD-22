import { selecionarOpcao } from './fixtures/controls';
import { expect, test } from '@playwright/test';
import { verifiedSql } from '../../backend/src/database/scripts/verify-test-db.js';

let token:string;
let sql:Awaited<ReturnType<typeof verifiedSql>>;

async function criarContaMotorista(cenario: string) {
  const email = `t30-e2e-motorista-${cenario}@example.invalid`;
  await sql`INSERT INTO public.usuario (nome, email, senha_hash, perfil, ativo)
    VALUES ('Fixture T30 E2E conta motorista', ${email}, 'sem-login', 'MOTORISTA', true)`;
  return email;
}
test.beforeAll(async({request})=>{
  await expect.poll(async()=>(await request.get('/api/auth/sessao')).status(),{timeout:20_000}).toBe(401);
  const login=await request.post('/api/auth/login',{data:{email:'t1-adm@example.invalid',senha:'T1-fixture-2026!'}});
  expect(login.status()).toBe(200); token=(await login.json()).token;
  sql=await verifiedSql();
});
test.afterAll(async()=>{
  if (!sql) return;
  const admin = await verifiedSql(true);
  try {
    await admin.begin(async tx => {
      await tx`DELETE FROM public.documento_historico
        WHERE motorista_id IN (SELECT id FROM public.motorista WHERE nome LIKE 'Fixture T30 E2E%')`;
      await tx`DELETE FROM public.motorista WHERE nome LIKE 'Fixture T30 E2E%'`;
      await tx`DELETE FROM public.usuario WHERE nome='Fixture T30 E2E conta motorista'
        AND email IN ('t30-e2e-motorista-390@example.invalid', 't30-e2e-motorista-768@example.invalid',
          't30-e2e-motorista-1280@example.invalid', 't30-e2e-motorista-confirmacao@example.invalid')`;
    });
  } finally {
    await admin.end();
    await sql.end();
  }
});
for(const width of [390,768,1280]) {
  test(`motoristas confirma cadastro, filtros e detalhes em ${width}px`,async({page},info)=>{
    await page.setViewportSize({width,height:900});
    await page.goto('/login'); await page.evaluate(t=>sessionStorage.setItem('token',t),token);
    await page.goto('/gestor/motoristas');
    await expect(page.getByRole('heading',{name:'Motoristas',exact:true})).toBeVisible();
    await expect(page.getByText('Carregando motoristas...')).toHaveCount(0);
    await page.getByRole('button',{name:'Cadastrar motorista',exact:true}).click();
    const dialog=page.getByRole('dialog');
    const name=`Fixture T30 E2E ${width}`;
    await dialog.getByLabel('Nome completo').fill(name);
    const email = await criarContaMotorista(String(width));
    await dialog.getByLabel('E-mail de acesso').fill(email);
    await dialog.getByLabel('Número da CNH').fill(`3000000${String(width).padStart(4,'0')}`);
    await selecionarOpcao(dialog.getByLabel('Categoria da CNH'), 'B');
    await dialog.getByLabel('Validade da CNH').fill('2099-01-01');
    await page.screenshot({path:info.outputPath(`motorista-cadastro-${width}.png`),fullPage:true});
    let release!:()=>void;const gate=new Promise<void>(resolve=>{release=resolve;});
    await page.route('**/api/motoristas',async route=>{
      if(route.request().method()==='POST') await gate;
      await route.continue();
    });
    try {
      await dialog.getByRole('button',{name:'Cadastrar motorista',exact:true}).click();
      await expect(dialog.getByRole('button',{name:'Salvando...'})).toBeDisabled();
      await expect(page.locator('.motorista-card').filter({hasText:name})).toHaveCount(0);
    } finally {release();}
    await expect(dialog).toHaveCount(0);
    await expect(page.getByRole('status').filter({hasText:`Motorista cadastrado e vinculado ao acesso ${email}.`})).toBeVisible();
    await page.unroute('**/api/motoristas');
    await page.getByRole('searchbox').fill(name);
    const card=page.locator('.motorista-card').filter({hasText:name});
    await expect(card).toBeVisible();
    await selecionarOpcao(page.getByLabel('Filtrar grupo operacional'), 'SEM_GRUPO');
    await expect(card).toBeVisible();
    await sql`UPDATE public.motorista SET grupo_operacional = 'AMBOS', categoria_cnh = 'AB' WHERE nome = ${name}`;
    await page.reload();
    await page.getByRole('searchbox').fill(name);
    await selecionarOpcao(page.getByLabel('Filtrar grupo operacional'), 'SVO');
    await expect(card).toHaveCount(0);
    await selecionarOpcao(page.getByLabel('Filtrar grupo operacional'), 'AMBOS');
    await selecionarOpcao(page.getByLabel('Filtrar categoria CNH'), 'AB');
    await expect(card).toBeVisible();
    await expect(card).toContainText('Histórico de chamados indisponível');
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    await page.screenshot({path:info.outputPath(`motoristas-${width}.png`),fullPage:true});
    await card.getByRole('button',{name:'Ver detalhes'}).click();
    await expect(page).toHaveURL(/\/admin\/motoristas\/\d+$/);
    await expect(page.getByRole('heading',{name})).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    await page.screenshot({path:info.outputPath(`motorista-detalhes-${width}.png`),fullPage:true});
  });
}
test('grupo cadastral combina filtros, mantém a contagem e pode ser limpo separadamente', async ({ page, request }) => {
  const prefixo = 'Fixture T30 E2E Grupo';
  const grupos = ['SVO', 'ADMINISTRATIVO', 'AMBOS', undefined] as const;
  for (const [indice, grupo] of grupos.entries()) {
    const cadastro = await request.post('/api/motoristas', {
      headers: { Authorization: 'Bearer ' + token },
      data: { nome: `${prefixo} ${indice}`, cnh: `3000099100${indice}`, categoria_cnh: 'B',
        validade_cnh: '2099-01-01', grupo_operacional: grupo },
    });
    expect(cadastro.status()).toBe(201);
  }

  await page.goto('/login');
  await page.evaluate(t => sessionStorage.setItem('token', t), token);
  await page.goto('/gestor/motoristas');
  await expect(page.getByRole('heading', { name: 'Motoristas', exact: true })).toBeVisible();
  const cards = page.locator('.motorista-card');
  const resultados = page.locator('.motoristas-resultado');
  const busca = page.getByRole('searchbox');
  const grupo = page.getByLabel('Filtrar grupo operacional');
  await busca.fill(prefixo);
  await expect(cards).toHaveCount(4);
  const total = await resultados.textContent();
  const contagemGeral = Number(total?.match(/de (\d+) motoristas/)?.[1]);
  expect(contagemGeral).toBeGreaterThanOrEqual(4);

  await selecionarOpcao(page.getByLabel('Filtrar disponibilidade'), 'DISPONIVEL');
  await selecionarOpcao(page.getByLabel('Filtrar categoria CNH'), 'B');
  for (const [indice, categoria] of ['SVO', 'ADMINISTRATIVO', 'AMBOS', 'SEM_GRUPO'].entries()) {
    await selecionarOpcao(grupo, categoria);
    await expect(cards).toHaveCount(1);
    await expect(cards.first().getByRole('heading')).toHaveText(`${prefixo} ${indice}`);
    await expect(resultados).toHaveText(`1 de ${contagemGeral} motoristas`);
  }
  await expect(cards.first()).toContainText('Não informado');
  await selecionarOpcao(grupo, 'TODOS');
  await expect(busca).toHaveValue(prefixo);
  await expect(cards).toHaveCount(4);
  await expect(resultados).toHaveText(`4 de ${contagemGeral} motoristas`);
  await selecionarOpcao(page.getByLabel('Filtrar categoria CNH'), 'TODOS');
  await selecionarOpcao(grupo, 'AMBOS');
  await page.getByRole('button', { name: 'Limpar filtros' }).click();
  await expect(busca).toHaveValue('');
  await expect(cards).toHaveCount(contagemGeral);
  await expect(resultados).toHaveText(`${contagemGeral} de ${contagemGeral} motoristas`);
});

test('motoristas mostra resposta inválida, 403, vazio e nova tentativa',async({page})=>{
  await page.goto('/login');await page.evaluate(t=>sessionStorage.setItem('token',t),token);
  let body:unknown={data:[{id:'1'}]};let status=200;
  await page.route('**/api/motoristas',route=>route.fulfill({status,contentType:'application/json',body:JSON.stringify(body)}));
  await page.goto('/gestor/motoristas');
  await expect(page.getByRole('alert')).toContainText('Tente novamente');
  body={error:{code:'ACESSO_NEGADO',message:'Acesso não permitido.'}};status=403;
  await page.getByRole('button',{name:'Tentar novamente'}).click();
  await expect(page.getByRole('alert')).toContainText('Acesso não permitido');
  body={data:[]};status=200;
  await page.getByRole('button',{name:'Tentar novamente'}).click();
  await expect(page.getByRole('alert')).toHaveCount(0);
  await expect(page.getByText('Nenhum motorista encontrado para os filtros selecionados.')).toBeVisible();
});

test('consulta anterior não apaga um cadastro já confirmado',async({page})=>{
  await page.goto('/login');await page.evaluate(t=>sessionStorage.setItem('token',t),token);
  let release!:()=>void;const gate=new Promise<void>(resolve=>{release=resolve;});
  let started!:()=>void;const pending=new Promise<void>(resolve=>{started=resolve;});
  let cancelled!:()=>void;const aborted=new Promise<void>(resolve=>{cancelled=resolve;});
  let primeiraConsultaInterceptada=false;
  page.on('requestfailed',request=>{if(request.url().endsWith('/api/motoristas'))cancelled();});
  await page.route('**/api/motoristas',async route=>{
    if(route.request().method()!=='GET' || primeiraConsultaInterceptada) return route.continue();
    primeiraConsultaInterceptada=true;
    started();await gate;
    await route.fulfill({status:200,contentType:'application/json',body:'{"data":[]}'});
  });
  await page.goto('/gestor/motoristas');await pending;
  await page.getByRole('button',{name:'Cadastrar motorista',exact:true}).click();
  const dialog=page.getByRole('dialog');
  await dialog.getByLabel('Nome completo').fill('Fixture T30 E2E confirmação');
  await dialog.getByLabel('E-mail de acesso').fill(await criarContaMotorista('confirmacao'));
  await dialog.getByLabel('Número da CNH').fill('30000009999');
  await selecionarOpcao(dialog.getByLabel('Categoria da CNH'), 'B');
  await dialog.getByLabel('Validade da CNH').fill('2099-01-01');
  try {
    await dialog.getByRole('button',{name:'Cadastrar motorista',exact:true}).click();
    await expect(dialog).toHaveCount(0);
    await aborted;
  } finally {release();}
  await page.getByRole('searchbox').fill('Fixture T30 E2E confirmação');
  await expect(page.locator('.motorista-card')).toHaveCount(1);
  await expect(page.getByText('Carregando motoristas...')).toHaveCount(0);
});
