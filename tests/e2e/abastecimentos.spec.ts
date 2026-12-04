import { selecionarOpcao } from './fixtures/controls';
import { expect, test } from '@playwright/test';
import { verifiedSql } from '../../backend/src/database/scripts/verify-test-db.js';

let token: string;
let sql: Awaited<ReturnType<typeof verifiedSql>>;
const vehicleIds = [938001, 938002];
const driverId = 938001;
const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/aZkAAAAASUVORK5CYII=', 'base64');

test.beforeAll(async ({ request }) => {
  await expect.poll(async () => (await request.get('/api/auth/sessao')).status(), { timeout: 20_000 }).toBe(401);
  const login = await request.post('/api/auth/login', { data: { email: 't1-adm@example.invalid', senha: 'T1-fixture-2026!' } });
  expect(login.status()).toBe(200);
  token = (await login.json()).token;
  sql = await verifiedSql();
  await sql`insert into veiculo (id, placa, marca, modelo, ano, tipo) values
    (938001, 'E2EA001', 'Fixture', 'Abastecimento A', 2026, 'PASSEIO'),
    (938002, 'E2EA002', 'Fixture', 'Abastecimento B', 2026, 'PASSEIO')`;
  await sql`insert into motorista (id, nome, cnh, categoria_cnh, validade_cnh)
    values (938001, 'Fixture E2E Abastecimento', '93800000001', 'B', '2099-01-01')`;
  await sql`insert into abastecimento (veiculo_id, motorista_id, litragem, valor_total, quilometragem, data_abastecimento, posto) values
    (938001, 938001, 10, 50, 1000, '2026-01-15', 'Fixture posto A'),
    (938002, 938001, 20, 120, 2000, '2026-02-15', 'Fixture posto B')`;
});

test.afterEach(async () => {
  if (!sql) return;
  await sql`DELETE FROM log_atividade WHERE tipo_evento='abastecimento_criado'
    AND descricao IN (SELECT 'Registrou abastecimento ID ' || id FROM abastecimento
      WHERE veiculo_id = ${vehicleIds[0]} AND quilometragem IN (1390,1768,2280))`;
  await sql`delete from abastecimento_comprovante where abastecimento_id in (select id from abastecimento where veiculo_id = ${vehicleIds[0]} and quilometragem in (1390, 1768, 2280))`;
  await sql`delete from abastecimento where veiculo_id = ${vehicleIds[0]} and quilometragem in (1390, 1768, 2280)`;
});

test.afterAll(async () => {
  if (!sql) return;
  try {
    await sql`delete from abastecimento_comprovante where abastecimento_id in (select id from abastecimento where veiculo_id in ${sql(vehicleIds)})`;
    await sql`delete from abastecimento where veiculo_id in ${sql(vehicleIds)}`;
    await sql`delete from motorista where id = ${driverId}`;
    await sql`delete from veiculo where id in ${sql(vehicleIds)}`;
  } finally { await sql.end(); }
});

for (const width of [390, 768, 1280]) {
  test(`comprovante compartilhado PDF real permanece disponível após reload em ${width}px`, async ({ page, request }) => {
    const [registro] = await sql`SELECT id FROM abastecimento WHERE veiculo_id=938001 AND quilometragem=1000`;
    const bytes = Buffer.from('%PDF-1.7\nFixture comprovante compartilhado\n%%EOF');
    const response = await request.post(`/api/abastecimentos/${registro.id}/comprovante`, {
      headers: { Authorization: `Bearer ${token}` },
      multipart: { arquivo: { name: 'comprovante-s9.pdf', mimeType: 'application/pdf', buffer: bytes } },
    });
    expect(response.status()).toBe(201);
    const { data } = await response.json();
    try {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/login');
      await page.evaluate(value => sessionStorage.setItem('token', value), token);
      await page.goto('/gestor/abastecimentos');
      for (let reload = 0; reload < 2; reload++) {
        const botao = page.locator('tbody tr').filter({ hasText: 'E2EA001' }).getByRole('button', { name: 'Baixar comprovante' });
        await expect(botao).toBeVisible();
        await botao.focus();
        const baixando = page.waitForEvent('download');
        await page.keyboard.press('Enter');
        const download = await baixando;
        expect(download.suggestedFilename()).toBe('comprovante-s9.pdf');
        const stream = await download.createReadStream();
        const chunks: Buffer[] = [];
        for await (const chunk of stream) chunks.push(Buffer.from(chunk));
        expect(Buffer.concat(chunks)).toEqual(bytes);
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
        await page.reload();
      }
      const [persistido] = await sql`SELECT abastecimento_id,dados FROM anexo WHERE id=${data.id}`;
      expect(persistido).toEqual({ abastecimento_id: registro.id, dados: bytes });
    } finally {
      const admin = await verifiedSql(true);
      try {
        await admin`DELETE FROM anexo WHERE id=${data.id}`;
        await admin`DELETE FROM log_atividade WHERE usuario_id=${data.autorId} AND descricao=${`Anexou arquivo ID ${data.id}`}`;
      } finally { await admin.end(); }
    }
  });
}

for (const width of [390, 768, 1280]) {
  test(`abastecimentos consulta, filtra e registra em ${width}px`, async ({ page }, info) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/login');
    await page.evaluate(value => sessionStorage.setItem('token', value), token);
    await page.goto('/gestor/abastecimentos');
    await expect(page.getByRole('heading', { name: 'Abastecimentos', exact: true })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Indicadores de abastecimento' })).toBeVisible();
    const action = page.locator('tbody tr').filter({ hasText: 'E2EA001' }).getByRole('button', { name: 'Ver detalhes' });
    await action.click();
    const details = page.getByRole('dialog', { name: 'Detalhes do abastecimento' });
    await expect(details).toContainText('Fixture posto A');
    await expect(details).toContainText('Fixture E2E Abastecimento');
    await expect(page).toHaveURL(/\/admin\/abastecimentos$/);
    await page.screenshot({ path: info.outputPath(`abastecimento-detalhes-${width}.png`), fullPage: true });
    await page.keyboard.press('Escape');
    await expect(action).toBeFocused();
    const rows = page.locator('tbody tr');
    await expect(rows.filter({ hasText: 'E2EA001' })).toBeVisible();
    await expect(rows.filter({ hasText: 'E2EA002' })).toBeVisible();
    await page.getByLabel('Período final').fill('2026-02-28');
    await selecionarOpcao(page.getByLabel('Filtrar por veículo'), String(vehicleIds[0]));
    await expect(rows.filter({ hasText: 'E2EA001' })).toBeVisible();
    await expect(rows.filter({ hasText: 'E2EA002' })).toHaveCount(0);
    await expect(page.locator('article').filter({ hasText: 'Registros' })).toContainText('1');
    await expect(page.locator('article').filter({ hasText: 'Litros abastecidos' })).toContainText('10 L');
    await expect(page.locator('article').filter({ hasText: 'Valor total' })).toContainText('50,00');
    await page.getByLabel('Período inicial').fill('2026-02-01');
    await expect(rows.filter({ hasText: 'E2EA001' })).toHaveCount(0);
    await page.getByLabel('Período inicial').fill('');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.screenshot({ path: info.outputPath(`abastecimentos-${width}.png`), fullPage: true });

    const open = page.getByRole('button', { name: 'Registrar abastecimento' });
    await open.focus();
    await expect(open).toBeFocused();
    await page.keyboard.press('Enter');
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await selecionarOpcao(dialog.getByLabel('Veículo', { exact: true }), String(vehicleIds[0]));
    await selecionarOpcao(dialog.getByLabel('Motorista', { exact: true }), String(driverId));
    await dialog.getByLabel('Data', { exact: true }).fill('2026-03-15');
    await dialog.getByLabel('Quilometragem', { exact: true }).fill(String(1000 + width));
    await dialog.getByLabel('Litros', { exact: true }).fill('15');
    await dialog.getByLabel('Valor total', { exact: true }).fill('90');
    await dialog.getByLabel('Tanque completo').check();
    await dialog.getByLabel('Comprovante').setInputFiles({ name: `comprovante-${width}.png`, mimeType: 'image/png', buffer: png });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.screenshot({ path: info.outputPath(`abastecimento-cadastro-${width}.png`), fullPage: true });
    let release!: () => void;
    const gate = new Promise<void>(resolve => { release = resolve; });
    await page.route('**/api/abastecimentos', async route => {
      if (route.request().method() === 'POST') await gate;
      await route.continue();
    });
    try {
      await dialog.getByRole('button', { name: 'Registrar', exact: true }).click();
      await expect(dialog).toBeVisible();
      await expect(dialog.getByRole('button', { name: /registrando|salvando/i })).toBeDisabled();
      const rows = await sql`select id from abastecimento where veiculo_id = ${vehicleIds[0]} and quilometragem = ${1000 + width}`;
      expect(rows).toHaveLength(0);
    } finally { release(); }
    await expect(dialog).toBeHidden();
    const persisted = await sql`select id, motorista_id, quilometragem, litragem, valor_total, tanque_completo from abastecimento where veiculo_id = ${vehicleIds[0]} and quilometragem = ${1000 + width}`;
    expect(persisted).toHaveLength(1);
    expect(persisted[0]).toMatchObject({ motorista_id: String(driverId), quilometragem: 1000 + width, litragem: '15.00', valor_total: '90.00', tanque_completo: true });
    const [receipt] = await sql`select nome, tipo, dados from abastecimento_comprovante where abastecimento_id = ${persisted[0].id}`;
    expect(receipt.nome).toBe(`comprovante-${width}.png`);
    expect(receipt.tipo).toBe('image/png');
    expect(Buffer.from(receipt.dados)).toEqual(png);
    await page.getByLabel('Período final').fill('');
    const newRow = rows.filter({ hasText: 'E2EA001' }).filter({ hasText: `${new Intl.NumberFormat('pt-BR').format(1000 + width)}km` });
    const download = page.waitForEvent('download');
    await newRow.getByRole('button', { name: 'Baixar comprovante' }).click();
    expect((await download).suggestedFilename()).toBe(`comprovante-${width}.png`);
  });
}

test('km menor recebe 409 real no formulário; igualdade confirma e persiste após reload', async ({ page }) => {
  const posto = 'Fixture E2E Caso B km';
  await page.setViewportSize({ width: 390, height: 900 });
  await page.goto('/login');
  await page.evaluate(value => sessionStorage.setItem('token', value), token);
  await page.goto('/gestor/abastecimentos');
  await page.getByRole('button', { name: 'Registrar abastecimento' }).click();
  const dialog = page.getByRole('dialog');
  await selecionarOpcao(dialog.getByLabel('Veículo', { exact: true }), String(vehicleIds[0]));
  await selecionarOpcao(dialog.getByLabel('Motorista', { exact: true }), String(driverId));
  await dialog.getByLabel('Data', { exact: true }).fill('2026-03-15');
  await dialog.getByLabel('Quilometragem', { exact: true }).fill('999');
  await dialog.getByLabel('Litros', { exact: true }).fill('10');
  await dialog.getByLabel('Valor total', { exact: true }).fill('60');
  await dialog.getByLabel('Posto de combustível (opcional)', { exact: true }).fill(posto);
  const resposta = () => page.waitForResponse(r => r.url().endsWith('/api/abastecimentos') && r.request().method() === 'POST');
  try {
    const rejeicao = resposta();
    await dialog.getByRole('button', { name: 'Registrar', exact: true }).click();
    expect((await rejeicao).status()).toBe(409);
    await expect(dialog.getByRole('alert')).toContainText('Quilometragem inferior');
    await expect(dialog.getByLabel('Quilometragem', { exact: true })).toHaveValue('999');
    expect(await sql`SELECT id FROM abastecimento WHERE veiculo_id=938001 AND posto=${posto}`).toHaveLength(0);
    await dialog.getByLabel('Quilometragem', { exact: true }).fill('1000');
    const confirmacao = resposta();
    await dialog.getByRole('button', { name: 'Registrar', exact: true }).click();
    const response = await confirmacao;
    expect(response.status()).toBe(201);
    const { data } = await response.json();
    await expect(dialog).not.toBeVisible();
    await page.reload();
    const linha = page.locator('tbody tr').filter({ hasText: 'E2EA001' }).filter({ hasText: '15/03/2026' });
    await expect(linha).toBeVisible();
    await linha.getByRole('button', { name: 'Ver detalhes' }).click();
    await expect(page.getByRole('dialog', { name: 'Detalhes do abastecimento' })).toContainText(posto);
    expect(await sql`SELECT quilometragem FROM abastecimento WHERE id=${data.id} AND veiculo_id=938001 AND posto=${posto}`)
      .toEqual([{ quilometragem: 1000 }]);
    expect(await sql`SELECT tipo_evento FROM log_atividade
      WHERE descricao=${`Registrou abastecimento ID ${data.id}`}`).toEqual([{tipo_evento:'abastecimento_criado'}]);
  } finally {
    await sql`DELETE FROM log_atividade WHERE tipo_evento='abastecimento_criado'
      AND descricao IN (SELECT 'Registrou abastecimento ID ' || id FROM abastecimento
        WHERE veiculo_id=938001 AND posto=${posto})`;
    await sql`DELETE FROM abastecimento WHERE veiculo_id=938001 AND posto=${posto}`;
  }
});

test('consulta inválida oferece nova tentativa', async ({ page }) => {
  await page.goto('/login');
  await page.evaluate(value => sessionStorage.setItem('token', value), token);
  let permitirRespostaValida = false;
  await page.route('**/api/abastecimentos', route => {
    if (route.request().method() !== 'GET') return route.continue();
    return !permitirRespostaValida
      ? route.fulfill({ status: 200, contentType: 'application/json', body: '{"data":[{"id":"1"}]}' })
      : route.continue();
  });
  await page.goto('/gestor/abastecimentos');
  await expect(page.getByRole('alert')).toBeVisible();
  permitirRespostaValida = true;
  await page.getByRole('button', { name: 'Tentar novamente' }).click();
  await expect(page.locator('tbody tr').filter({ hasText: 'E2EA001' })).toBeVisible();
});

test('cadastro aceita motorista e quilometragem ausentes e preserva formulário em erro do servidor', async ({ page }) => {
  await page.goto('/login');
  await page.evaluate(value => sessionStorage.setItem('token', value), token);
  await page.goto('/gestor/abastecimentos');
  await expect(page.locator('tbody tr').filter({ hasText: 'E2EA001' })).toBeVisible();
  await page.getByRole('button', { name: 'Registrar abastecimento' }).click();
  const dialog = page.getByRole('dialog');
  await selecionarOpcao(dialog.getByLabel('Veículo', { exact: true }), String(vehicleIds[0]));
  await dialog.getByLabel('Data', { exact: true }).fill('2026-03-15');
  await dialog.getByLabel('Litros', { exact: true }).fill('15');
  await dialog.getByLabel('Valor total', { exact: true }).fill('90');
  const corpos: Array<{motorista_id: string | null; quilometragem: number | null}> = [];
  await page.route('**/api/abastecimentos', async route => {
    if (route.request().method() !== 'POST') return route.continue();
    corpos.push(route.request().postDataJSON());
    await route.fulfill({ status: 500, contentType: 'application/json', body: JSON.stringify({ error: { code: 'ERRO_INTERNO', message: 'Falha ao registrar abastecimento.' } }) });
  });
  await dialog.getByRole('button', { name: 'Registrar', exact: true }).click();
  await expect(dialog.getByRole('alert')).toContainText('Falha ao registrar abastecimento');
  expect(corpos).toHaveLength(1);
  expect(corpos[0]).toMatchObject({motorista_id:null,quilometragem:null});
  await expect(dialog.getByRole('button', { name: 'Registrar', exact: true })).toBeEnabled();

  await selecionarOpcao(dialog.getByLabel('Motorista', { exact: true }), String(driverId));
  await dialog.getByLabel('Quilometragem', { exact: true }).fill('3000');
  await dialog.getByRole('button', { name: 'Registrar', exact: true }).click();
  await expect(dialog.getByRole('alert')).toContainText('Falha ao registrar abastecimento');
  expect(corpos).toHaveLength(2);
  expect(corpos[1]).toMatchObject({motorista_id:String(driverId),quilometragem:3000});
  await expect(dialog.getByLabel('Quilometragem', { exact: true })).toHaveValue('3000');
  await expect(dialog.getByRole('button', { name: 'Registrar', exact: true })).toBeEnabled();
});

for (const width of [390, 768, 1280]) {
  test(`indicadores reais preservam filtros e navegação em ${width}px`, async ({ page, request }) => {
    await page.setViewportSize({ width, height: 900 });
    const gestor = await request.post('/api/auth/login', { data: {
      email: 't1-gestor_frota@example.invalid', senha: 'T1-fixture-2026!',
    } });
    expect(gestor.status()).toBe(200);
    await page.goto('/login');
    await page.evaluate(value => sessionStorage.setItem('token', value), (await gestor.json()).token);
    await page.goto('/gestor/abastecimentos');
    const entrada = page.getByRole('link', { name: 'Indicadores de abastecimento' });
    await entrada.focus();
    await expect(entrada).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('heading', { name: 'Indicadores de abastecimento', exact: true })).toBeVisible();
    const voltar = page.getByRole('link', { name: 'Voltar para abastecimentos' });
    const filtros = [
      page.getByLabel('Veículo', { exact: true }),
      page.getByLabel('Período inicial'),
      page.getByLabel('Período final'),
      page.getByRole('button', { name: 'Aplicar filtros' }),
      page.getByRole('button', { name: 'Limpar filtros' }),
    ];
    await expect(filtros[0]).toBeEnabled();
    await voltar.focus();
    let anterior = voltar;
    for (const controle of filtros) {
      await page.keyboard.press('Tab');
      // O Chromium visita os segmentos da data antes de sair do input nativo.
      if (await anterior.getAttribute('type') === 'date') {
        for (let segmento = 0; segmento < 4 && await anterior.evaluate(el => el === document.activeElement); segmento++) {
          await page.keyboard.press('Tab');
        }
      }
      await expect(controle).toBeFocused();
      anterior = controle;
      const foco = await controle.evaluate(elemento => {
        const estilo = getComputedStyle(elemento);
        return elemento.matches(':focus-visible') && estilo.outlineStyle !== 'none' &&
          Number.parseFloat(estilo.outlineWidth) > 0;
      });
      expect(foco).toBe(true);
    }

    await page.getByLabel('Veículo', { exact: true }).selectOption(String(vehicleIds[0]));
    await page.getByLabel('Período inicial').fill('2026-01-15');
    await page.getByLabel('Período final').fill('2026-01-15');
    const consulta = page.waitForResponse(r => r.url().includes('/api/abastecimentos/indicadores?') &&
      new URL(r.url()).searchParams.get('veiculoId') === String(vehicleIds[0]));
    await page.getByRole('button', { name: 'Aplicar filtros' }).click();
    const resposta = await consulta;
    expect(resposta.status()).toBe(200);
    expect((await resposta.json()).data.quantidade).toBe(1);
    await expect(page.getByRole('article').filter({ hasText: 'Total gasto' })).toContainText('R$ 50');
    await expect(page.getByRole('article').filter({ hasText: 'Litros abastecidos' })).toContainText('10');
    await expect(page.getByText('Dados insuficientes', { exact: true })).toBeVisible();
    await page.reload();
    await expect(page.getByLabel('Veículo', { exact: true })).toHaveValue(String(vehicleIds[0]));
    await expect(page.getByLabel('Período inicial')).toHaveValue('2026-01-15');
    await expect(page.getByText('Dados insuficientes', { exact: true })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);

    const conferirEstado = async () => {
      await conferirContraste(page);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    };
    await conferirEstado();
    await page.getByLabel('Período inicial').fill('2026-01-16');
    await page.getByRole('button', { name: 'Aplicar filtros' }).click();
    await expect(page.getByRole('alert')).toContainText('A data inicial não pode ser posterior');
    await expect(page.getByLabel('Período inicial')).toHaveAttribute('aria-invalid', 'true');
    await expect(page.getByText('Dados insuficientes', { exact: true })).toBeVisible();
    await conferirEstado();

    const endpoint = '**/api/abastecimentos/indicadores*';
    await page.route(endpoint, route => route.abort());
    await page.reload();
    const erro = page.getByRole('alert');
    const retry = page.getByRole('button', { name: 'Tentar novamente os indicadores' });
    await expect(erro).toBeVisible();
    await expect(retry).toBeVisible();
    await conferirEstado();
    await page.unroute(endpoint);

    let liberar!: () => void;
    const espera = new Promise<void>(resolve => { liberar = resolve; });
    await page.route(endpoint, async route => {
      await espera;
      await route.continue();
    }, { times: 1 });
    try {
      await retry.focus();
      await expect(retry).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(page.getByRole('status').filter({ hasText: 'Carregando indicadores' })).toBeVisible();
      await conferirEstado();
    } finally {
      liberar();
    }
    await expect(page.getByText('Dados insuficientes', { exact: true })).toBeVisible();
    await expect(erro).toHaveCount(0);
    await conferirEstado();

    await page.getByLabel('Período inicial').fill('2099-01-01');
    await page.getByLabel('Período final').fill('2099-01-01');
    await page.getByRole('button', { name: 'Aplicar filtros' }).click();
    await expect(page.getByRole('status').filter({ hasText: 'Nenhum abastecimento encontrado para os filtros.' })).toBeVisible();
    await conferirEstado();
    await page.getByRole('button', { name: 'Limpar filtros' }).click();
    await expect(page).toHaveURL(/\/gestor\/abastecimentos\/indicadores$/);
    await page.goto('/gestor/abastecimentos/indicadores?inicio=2026-01-15&inicio=2026-01-16');
    await expect(erro).toContainText('Filtros inválidos na URL');
    await conferirEstado();
    await page.goto('/gestor/abastecimentos/indicadores?qualquer=1');
    await expect(erro).toContainText('Filtros inválidos na URL');
    await conferirEstado();
  });
}

test('indicadores negam acesso direto aos demais perfis', async ({ browser, request, baseURL }) => {
  for (const perfil of ['solicitante_interno', 'motorista', 'atendente_svo']) {
    const login = await request.post('/api/auth/login', { data: {
      email: 't1-' + perfil + '@example.invalid', senha: 'T1-fixture-2026!',
    } });
    expect(login.status()).toBe(200);
    const { token } = await login.json();
    const consulta = await request.get('/api/abastecimentos/indicadores', {
      headers: { Authorization: 'Bearer ' + token },
    });
    expect(consulta.status()).toBe(403);
    const page = await browser.newPage({ baseURL });
    try {
      await page.goto('/login');
      await page.evaluate(value => sessionStorage.setItem('token', value), token);
      await page.goto('/gestor/abastecimentos/indicadores');
      await expect(page).not.toHaveURL(/\/abastecimentos\/indicadores/);
      await expect(page.getByRole('heading', { name: 'Indicadores de abastecimento', exact: true })).toHaveCount(0);
    } finally {
      await page.close();
    }
  }
});

test('ADM recupera data inválida e conserva o recorte mais recente', async ({ page }) => {
  const endpoint = '**/api/abastecimentos/indicadores*';
  const rota = '/admin/abastecimentos/indicadores';
  await page.goto('/login');
  await page.evaluate(value => sessionStorage.setItem('token', value), token);
  await page.goto('/admin/abastecimentos');
  await page.getByRole('link', { name: 'Indicadores de abastecimento' }).click();
  await expect(page).toHaveURL(new RegExp(rota + '$'));
  await expect(page.getByRole('heading', { name: 'Indicadores de abastecimento', exact: true })).toBeVisible();

  let consultas = 0;
  const contar = () => { consultas++; };
  await page.route(endpoint, async route => { contar(); await route.continue(); });
  await page.goto(rota + '?inicio=2026-02-30');
  await expect(page.getByRole('alert')).toContainText('Filtros inválidos na URL');
  expect(consultas).toBe(0);
  await page.getByRole('button', { name: 'Limpar filtros' }).click();
  await expect(page).toHaveURL(new RegExp(rota + '$'));
  const seletor = page.getByLabel('Veículo', { exact: true });
  await expect(seletor).toBeEnabled();
  await expect(page.getByText('Carregando indicadores...')).toHaveCount(0);
  const consultasAntesDoFormulario = consultas;
  const inicio = page.getByLabel('Período inicial');
  await inicio.fill('10000-01-01');
  await expect(inicio).toHaveValue('10000-01-01');
  await page.getByRole('button', { name: 'Aplicar filtros' }).click();
  await expect(page.getByRole('alert')).toContainText('Informe datas válidas');
  expect(consultas).toBe(consultasAntesDoFormulario);
  await page.getByRole('button', { name: 'Limpar filtros' }).click();
  await expect(page.getByRole('alert')).toHaveCount(0);

  function sinal() {
    let resolve!: () => void;
    const promise = new Promise<void>(ok => { resolve = ok; });
    return { promise, resolve };
  }
  const antigaPronta = sinal();
  const liberar = sinal();
  const antigaEncerrada = sinal();
  await page.unroute(endpoint);
  await page.route(endpoint, async route => {
    const id = new URL(route.request().url()).searchParams.get('veiculoId');
    if (id !== String(vehicleIds[0])) { await route.continue(); return; }
    try {
      const response = await route.fetch();
      antigaPronta.resolve();
      await liberar.promise;
      await route.fulfill({ response }).catch(error => {
        if (!/interception|cancell?ed|aborted/i.test(String(error))) throw error;
      });
    } finally {
      antigaEncerrada.resolve();
    }
  });

  try {
    await seletor.selectOption(String(vehicleIds[0]));
    await page.getByRole('button', { name: 'Aplicar filtros' }).click();
    await antigaPronta.promise;
    await expect(page.getByText('Carregando indicadores...')).toBeVisible();
    await seletor.selectOption(String(vehicleIds[1]));
    await page.getByRole('button', { name: 'Aplicar filtros' }).click();
    const total = page.getByRole('article').filter({ hasText: 'Total gasto' });
    await expect(total).toContainText('R$ 120');
    liberar.resolve();
    await antigaEncerrada.promise;
    await expect(total).toContainText('R$ 120');
    await expect(seletor).toHaveValue(String(vehicleIds[1]));
    await expect(page.getByText('Carregando indicadores...')).toHaveCount(0);
    await expect(page.getByRole('alert')).toHaveCount(0);
    await page.reload();
    await expect(seletor).toHaveValue(String(vehicleIds[1]));
    await expect(total).toContainText('R$ 120');
  } finally {
    liberar.resolve();
  }
});

test('SCRUM-277 compara API e painel com tanque parcial e limites inclusivos', async ({ page, request }) => {
  const id = vehicleIds[0];
  const inicio = '2027-01-01';
  const fim = '2027-01-03';
  await sql`insert into abastecimento
    (veiculo_id, litragem, valor_total, quilometragem, data_abastecimento, tanque_completo) values
    (${id}, 30.25, 190.15, 3100, '2026-12-31', true),
    (${id}, 30.25, 190.15, 3200, '2027-01-01', true),
    (${id}, 14.50, 87.10, 3300, '2027-01-02', false),
    (${id}, 30.50, 190.50, 3501, '2027-01-03', true),
    (${id}, 20, 100, 3700, '2027-01-04', true)`;
  try {
    // Litros 30,25 + 14,50 + 30,50. Custo 190,15 + 87,10 + 190,50.
    // Consumo (3501 - 3200) / (14,50 + 30,50) = 6,6889 km/L.
    const query = new URLSearchParams({ veiculoId: String(id), inicio, fim });
    const resposta = await request.get('/api/abastecimentos/indicadores?' + query, {
      headers: { Authorization: 'Bearer ' + token },
    });
    expect(resposta.status()).toBe(200);
    expect((await resposta.json()).data).toMatchObject({
      quantidade: 3, totalLitros: '75.25', totalCusto: '467.75',
      consumoPorDistancia: { estado: 'DISPONIVEL', valor: '6.6889', trechosValidos: 1 },
    });
    await page.goto('/login');
    await page.evaluate(value => sessionStorage.setItem('token', value), token);
    await page.goto('/admin/abastecimentos/indicadores?' + query);
    for (const width of [390, 768, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      await expect(page.getByRole('article').filter({ hasText: 'Litros abastecidos' })).toContainText('75,25 L');
      await expect(page.getByRole('article').filter({ hasText: 'Total gasto' })).toContainText('R$ 467,75');
      await expect(page.getByRole('article').filter({ hasText: 'Consumo médio' })).toContainText('6,6889 km/L');
      await expect(page.getByText('Distância total indisponível para este recorte.')).toBeVisible();
      await conferirContraste(page);
      const seletor = page.getByLabel('Veículo', { exact: true });
      await seletor.focus();
      await page.keyboard.press('Tab');
      await expect(page.getByLabel('Período inicial')).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
    await page.reload();
    await expect(page.getByLabel('Período inicial')).toHaveValue(inicio);
    await expect(page.getByLabel('Período final')).toHaveValue(fim);
    await expect(page.getByText('6,6889 km/L')).toBeVisible();
  } finally {
    await sql`delete from abastecimento where veiculo_id=${id}
      and data_abastecimento between '2026-12-31' and '2027-01-04'`;
  }
});

async function conferirContraste(page: import('@playwright/test').Page) {
  const contrastes = await page.locator('.abastecimentos').locator('h1, h2, h3, p, strong, label, a, button, select, input').evaluateAll(elementos => {
    function luminancia(cor: string) {
      const canais = cor.match(/[\d.]+/g)?.slice(0, 3).map(Number) ?? [];
      return canais.reduce((soma, canal, i) => {
        const valor = canal / 255;
        const linear = valor <= 0.04045 ? valor / 12.92 : ((valor + 0.055) / 1.055) ** 2.4;
        return soma + linear * [0.2126, 0.7152, 0.0722][i];
      }, 0);
    }
    return elementos.filter(elemento => elemento.getClientRects().length > 0 && !elemento.matches(':disabled')).map(elemento => {
      const frente = luminancia(getComputedStyle(elemento).color);
      let fundo = '';
      for (let ancestral: Element | null = elemento; ancestral; ancestral = ancestral.parentElement) {
        const cor = getComputedStyle(ancestral).backgroundColor;
        if (cor.startsWith('rgb(')) { fundo = cor; break; }
      }
      if (!fundo) throw new Error('Fundo do elemento não identificado.');
      const tras = luminancia(fundo);
      return (Math.max(frente, tras) + 0.05) / (Math.min(frente, tras) + 0.05);
    });
  });
  expect(contrastes.length).toBeGreaterThan(0);
  for (const contraste of contrastes) expect(contraste).toBeGreaterThanOrEqual(4.5);
}


for (const [perfil, email] of [
  ['admin', 't1-adm@example.invalid'],
  ['gestor', 't1-gestor_frota@example.invalid'],
] as const) {
  test('periodo civil com teclado e veiculo do catalogo em ' + perfil, async ({browser, request, baseURL}) => {
    const login = await request.post('/api/auth/login', {data:{email, senha:'T1-fixture-2026!'}});
    expect(login.status()).toBe(200);
    const context = await browser.newContext({baseURL, locale:'en-US'});
    try {
      const page = await context.newPage();
      const rota = '/' + perfil + '/abastecimentos/indicadores';
      const consultas: URL[] = [];
      page.on('request', req => {
        const url = new URL(req.url());
        if(url.pathname === '/api/abastecimentos/indicadores') consultas.push(url);
      });
      await page.goto('/login');
      await page.evaluate(jwt => sessionStorage.setItem('token', jwt), (await login.json()).token);
      await page.goto(rota + '?inicio=2026-01-14&fim=2026-01-14');
      const veiculo = page.locator('#indicadores-veiculo');
      const inicio = page.locator('#indicadores-inicio');
      const fim = page.locator('#indicadores-fim');
      const aplicar = page.getByRole('button', {name:'Aplicar filtros'});
      const mudarDia = async (campo: typeof inicio, tecla: 'ArrowUp' | 'ArrowDown', esperado: string) => {
        await campo.click({position:{x:55,y:16}});
        await page.keyboard.press(tecla);
        await expect(campo).toHaveValue(esperado);
      };
      await expect(veiculo.locator('option[value="-27001"]')).toBeDisabled();
      await veiculo.selectOption(String(vehicleIds[0]));
      await mudarDia(inicio, 'ArrowUp', '2026-01-15');
      await mudarDia(fim, 'ArrowUp', '2026-01-15');

      const aplicarEConferir = async (dataFinal: string) => {
        const resposta = page.waitForResponse(r => {
          const url = new URL(r.url());
          return url.pathname === '/api/abastecimentos/indicadores' &&
            url.searchParams.get('veiculoId') === String(vehicleIds[0]) &&
            url.searchParams.get('inicio') === '2026-01-15' &&
            url.searchParams.get('fim') === dataFinal;
        });
        await aplicar.click();
        const confirmada = await resposta;
        expect(confirmada.status()).toBe(200);
        expect((await confirmada.json()).data).toMatchObject({
          totalCusto:'50.00', totalLitros:'10.00', consumoPorDistancia:{estado:'DADOS_INSUFICIENTES'},
        });
        expect(new URL(page.url()).searchParams).toEqual(new URL(confirmada.url()).searchParams);
      };

      await aplicarEConferir('2026-01-15');
      await page.reload();
      await expect(inicio).toHaveValue('2026-01-15');
      await expect(fim).toHaveValue('2026-01-15');
      await expect(veiculo).toHaveValue(String(vehicleIds[0]));
      await mudarDia(fim, 'ArrowUp', '2026-01-16');
      await aplicarEConferir('2026-01-16');
      await mudarDia(fim, 'ArrowDown', '2026-01-15');
      await mudarDia(fim, 'ArrowDown', '2026-01-14');
      const antes = consultas.length;
      await aplicar.click();
      await expect(inicio).toHaveAttribute('aria-invalid','true');
      expect(consultas).toHaveLength(antes);
      expect(new URL(page.url()).searchParams.get('fim')).toBe('2026-01-16');

      await page.goto(rota + '?inicio=2026-02-30&fim=2026-03-01');
      await expect(page.getByRole('alert')).toContainText('Filtros');
      expect(consultas).toHaveLength(antes);
      await page.goto(rota + '?veiculoId=-27001&inicio=2026-01-15&fim=2026-01-15');
      await expect(page.locator('#indicadores-validacao')).toContainText('identificador positivo');
      await expect(inicio).not.toHaveAttribute('aria-invalid','true');
      expect(consultas).toHaveLength(antes);
      const semFiltros = page.waitForResponse(r => {
        const url = new URL(r.url());
        return url.pathname === '/api/abastecimentos/indicadores' && !url.search;
      });
      await page.getByRole('button',{name:'Limpar filtros'}).click();
      expect((await semFiltros).status()).toBe(200);
      expect(new URL(page.url()).search).toBe('');
      await expect(inicio).toHaveValue('');
      await expect(fim).toHaveValue('');
      await expect(veiculo).toHaveValue('');
    }finally{await context.close();}
  });
}

test('URL rejeita parâmetros indevidos e mantém o estado vazio acessível nas três larguras', async ({ page, request }) => {
  const rota = '/admin/abastecimentos/indicadores';
  const invalidos = [
    'inicio=2027-01-01&inicio=2027-01-02',
    'parametroDesconhecido=1',
    'inicio=0000-01-01',
    'veiculoId=9223372036854775808',
  ];
  const headers = { Authorization: 'Bearer ' + token };
  await page.goto('/login');
  await page.evaluate(value => sessionStorage.setItem('token', value), token);

  const consultas: string[] = [];
  page.on('request', req => {
    if (new URL(req.url()).pathname === '/api/abastecimentos/indicadores') consultas.push(req.url());
  });
  for (const query of invalidos) {
    expect((await request.get('/api/abastecimentos/indicadores?' + query, { headers })).status()).toBe(400);
    await page.goto(rota + '?' + query);
    await expect(page.getByRole('alert')).toContainText(/filtros inválidos|identificador positivo/i);
  }
  expect(consultas).toHaveLength(0);

  for (const width of [390, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(rota + '?inicio=0001-01-01&fim=0001-01-01');
    await expect(page.getByRole('status').filter({ hasText: 'Nenhum abastecimento encontrado' })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await conferirContraste(page);
    for (const nome of ['Aplicar filtros', 'Limpar filtros']) {
      const botao = page.getByRole('button', { name: nome });
      await expect(botao).toBeVisible();
      expect((await botao.boundingBox())?.height).toBeGreaterThanOrEqual(40);
    }
    const recurso = (url: URL) =>
      url.pathname === '/api/abastecimentos/indicadores' &&
      url.searchParams.get('veiculoId') === String(vehicleIds[0]) &&
      url.searchParams.get('inicio') === '2026-01-15' &&
      url.searchParams.get('fim') === '2026-01-15';
    let liberarFalha!: () => void;
    const aguardarFalha = new Promise<void>(resolve => { liberarFalha = resolve; });
    let confirmarInterceptacao!: () => void;
    const interceptada = new Promise<void>(resolve => { confirmarInterceptacao = resolve; });
    await page.route(recurso, async intercepted => {
      confirmarInterceptacao();
      await aguardarFalha;
      await intercepted.fulfill({
        status: 503,
        contentType: 'application/json',
        body: JSON.stringify({
          error: { code: 'SERVICO_INDISPONIVEL', message: 'Serviço temporariamente indisponível.' },
        }),
      });
    });
    try {
      await page.goto(rota + '?veiculoId=' + vehicleIds[0] + '&inicio=2026-01-15&fim=2026-01-15');
      await interceptada;
      await expect(page.getByRole('status').filter({ hasText: 'Carregando indicadores' })).toBeVisible();
      await conferirContraste(page);
    } finally {
      liberarFalha();
    }
    await expect(page.getByRole('alert')).toBeVisible();
    await page.unrouteAll({ behavior: 'wait' });
    await conferirContraste(page);
    const retry = page.getByRole('button', { name: 'Tentar novamente os indicadores' });
    await expect(retry).toBeVisible();
    expect((await retry.boundingBox())?.height).toBeGreaterThanOrEqual(40);
    await retry.click();
    await expect(page.getByText('Dados insuficientes', { exact: true })).toBeVisible();
    await conferirContraste(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});
