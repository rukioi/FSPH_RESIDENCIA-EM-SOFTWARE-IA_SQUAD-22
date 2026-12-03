import { expect, test } from '@playwright/test';

// RESILIÊNCIA CONTROLADA: somente a falha GET do Dashboard é injetada.
// Login e recuperação consultam o backend e PostgreSQL reais do harness.
for (const status of [500, 503, 504]) {
  test(`SCRUM-213 erro ${status} não vira zero; nova tentativa recupera a API real`, async ({ page }, info) => {
    let falhar = true;
    let chamadas = 0;
    await page.route(url => url.pathname === '/api/dashboard/gestor', route => {
      if (route.request().method() !== 'GET') return route.continue();
      chamadas++;
      if (falhar) return route.fulfill({ status, json: { error: { code: 'FALHA_CONTROLADA', message: `Falha controlada ${status}` } } });
      return route.continue();
    });
    await page.goto('/login');
    await page.getByLabel('E-mail', { exact: true }).fill('t1-gestor_frota@example.invalid');
    await page.getByLabel('Senha', { exact: true }).fill('T1-fixture-2026!');
    await page.getByRole('button', { name: 'Entrar', exact: true }).click();
    const alerta = page.getByRole('alert').filter({ hasText: 'Não foi possível carregar o painel agora.' });
    await expect(alerta).toBeVisible({ timeout: 10_000 });
    await expect(page.getByRole('region', { name: 'Indicadores', exact: true })).toHaveCount(0);
    expect(chamadas).toBeGreaterThan(0);
    await page.screenshot({ path: info.outputPath(`erro-controlado-${status}.png`) });
    falhar = false;
    const aguardarDashboard = () => page.waitForResponse(r =>
      r.request().method() === 'GET' && new URL(r.url()).pathname === '/api/dashboard/gestor' && r.status() === 200);
    const resposta = aguardarDashboard();
    await alerta.getByRole('button', { name: 'Recarregar' }).click();
    const body = await (await resposta).json();
    const kpi = page.getByRole('region', { name: 'Indicadores', exact: true }).locator('article').filter({ hasText: 'Chamados pendentes' });
    await expect(kpi.locator('strong')).toHaveText(String(body.data.indicadores.pendentes));
    await expect(alerta).toHaveCount(0);
    const [respostaF5] = await Promise.all([aguardarDashboard(), page.reload()]);
    const dadosF5 = await respostaF5.json();
    await expect(kpi.locator('strong')).toHaveText(String(dadosF5.data.indicadores.pendentes));
  });
}
