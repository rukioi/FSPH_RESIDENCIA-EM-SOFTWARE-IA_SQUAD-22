import { expect, test } from '@playwright/test';

for (const width of [390, 768, 1280]) {
  test(`login apresenta erro português para 404 textual em ${width}px`, async ({ page }, info) => {
    await page.setViewportSize({ width, height: 900 });
    await page.route('**/api/auth/login', route => route.fulfill({ status: 404, contentType: 'text/plain', body: 'The page could not be found' }));
    await page.goto('/login', { waitUntil: 'domcontentloaded' });
    await page.getByLabel('E-mail', { exact: true }).fill('fixture@example.invalid');
    await page.getByLabel('Senha', { exact: true }).fill('fixture-password');
    await page.getByRole('button', { name: 'Entrar', exact: true }).click();
    await expect(page.getByRole('alert')).toHaveText('O serviço solicitado não foi encontrado. Tente novamente mais tarde.');
    await expect(page.getByRole('button', { name: 'Entrar', exact: true })).toBeEnabled();
    expect(await page.evaluate(() => sessionStorage.getItem('token'))).toBeNull();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.screenshot({ path: info.outputPath(`login-404-${width}.png`), fullPage: true });
  });
}

for (const width of [390, 768, 1280]) {
  test(`acesso de motorista mantém o formulário acessível em ${width}px`, async ({ page }, info) => {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    await page.goto('/login', { waitUntil: 'domcontentloaded' });
    await page.getByRole('button', { name: 'Entrar como motorista' }).focus();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL('/motorista/login');
    const formulario = page.getByRole('region', { name: 'Acesso do motorista' });
    await expect(formulario.getByRole('heading', { name: 'Gestão de Frotas' })).toBeVisible();
    await expect(page.getByLabel('E-mail', { exact: true })).toBeVisible();
    await expect(page.getByLabel('Senha', { exact: true })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight)).toBe(true);
    await page.screenshot({ path: info.outputPath(`login-motorista-${width}.png`), fullPage: true });
    const voltar = formulario.getByRole('link', { name: 'Voltar ao acesso geral' });
    expect((await voltar.boundingBox())?.height).toBeGreaterThanOrEqual(40);
    await voltar.focus();
    await expect(voltar).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('heading', { name: 'Acesse sua conta' })).toBeVisible();
  });
}

test('motorista entra no portal e acessa suas notificações', async ({ page }) => {
  await page.goto('/login');
  await page.getByRole('button', { name: 'Entrar como motorista' }).click();
  await page.getByLabel('E-mail', { exact: true }).fill('t1-motorista@example.invalid');
  await page.getByLabel('Senha', { exact: true }).fill('T1-fixture-2026!');
  const login = page.waitForResponse(r => new URL(r.url()).pathname === '/api/auth/login' && r.request().method() === 'POST');
  await page.getByRole('button', { name: 'Entrar', exact: true }).click();
  expect((await login).status()).toBe(200);
  await expect(page).toHaveURL('/motorista/login');
  await expect(page.getByRole('heading', { name: 'Olá, Fixture' })).toBeVisible();
  await page.getByRole('button', { name: /^Ir para Notificações/ }).click();
  await expect(page.getByRole('heading', { name: 'Notificações' })).toBeVisible();
});
