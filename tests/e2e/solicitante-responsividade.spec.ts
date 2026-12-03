import { expect, test } from '@playwright/test';
import { solicitacoesSchemas } from '../../backend/src/modules/solicitacoes/solicitacoes.schemas';

for (const width of [390, 768, 1280, 1397]) {
  test(`Solicitante mantém a tabela e o cabeçalho dentro da tela em ${width}px`, async ({ page }, info) => {
    await page.setViewportSize({ width, height: 895 });
    await page.goto('/login');
    await page.getByLabel('E-mail', { exact: true }).fill('t1-solicitante_interno@example.invalid');
    await page.getByLabel('Senha', { exact: true }).fill('T1-fixture-2026!');
    const autenticacao = page.waitForResponse(r =>
      new URL(r.url()).pathname === '/api/auth/login' && r.request().method() === 'POST');
    await page.getByRole('button', { name: 'Entrar', exact: true }).click();
    expect((await autenticacao).status()).toBe(200);
    await expect(page).toHaveURL('/solicitante/minhas-solicitacoes');
    const tabela = page.getByRole('table');
    await expect(tabela.getByRole('button', { name: 'Ver detalhes' }).first()).toBeVisible();

    const consulta = page.waitForResponse(r =>
      new URL(r.url()).pathname === '/api/solicitacoes-viagem' && r.request().method() === 'GET');
    await page.reload();
    const resposta = await consulta;
    expect(resposta.status()).toBe(200);
    const { data } = solicitacoesSchemas.ListaSolicitacoesViagem.parse(await resposta.json());
    expect(data.length).toBeGreaterThan(0);
    expect(data[0].codigoExibicao).toMatch(/^#[^#]/);
    await expect(tabela.getByRole('row').nth(1).getByRole('cell').first())
      .toHaveText(data[0].codigoExibicao);
    await expect(tabela.getByRole('columnheader', { name: 'Ações' })).toBeAttached();
    const detalhe = tabela.getByRole('button', { name: 'Ver detalhes' }).first();
    await expect(detalhe).toBeVisible();
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    const contidoNoCabecalho = await page.locator('.cabecalho__caminho').evaluate(caminho => {
      const cabecalho = caminho.closest('header')!.getBoundingClientRect();
      const texto = caminho.getBoundingClientRect();
      return texto.top >= cabecalho.top && texto.bottom <= cabecalho.bottom;
    });
    expect(contidoNoCabecalho).toBe(true);

    const filtros = page.locator('.sol-tabela--solicitante .sol-filtros');
    const status = filtros.getByRole('combobox', { name: 'Status', exact: true });
    const periodo = filtros.getByRole('combobox', { name: 'Período', exact: true });
    await page.evaluate(() => document.fonts.ready);
    await filtros.screenshot({ path: info.outputPath(`filtros-solicitante-${width}.png`) });

    for (const [controle, texto] of [[status, 'Todos os status'], [periodo, 'Todo o período']] as const) {
      const rotulo = controle.locator('span').first();
      await expect(rotulo).toHaveText(texto);
      const { disponivel, necessaria } = await rotulo.evaluate(elemento => ({
        disponivel: elemento.clientWidth,
        necessaria: elemento.scrollWidth,
      }));
      expect(disponivel, `Largura visível de “${texto}”`).toBeGreaterThanOrEqual(necessaria);
    }

    if (width <= 900) {
      const menu = page.getByRole('button', { name: 'Expandir menu' });
      await menu.press('Enter');
      await expect(page.getByRole('button', { name: 'Retrair menu' })).toHaveAttribute('aria-expanded', 'true');
      await page.getByRole('button', { name: 'Minhas Solicitações', exact: true }).press('Enter');
      await expect(menu).toHaveAttribute('aria-expanded', 'false');
    }

    const linha = tabela.getByRole('row').nth(1);
    const dados = await linha.evaluate(row => {
      const [ticket, , trajeto, data, status, acoes] = row.querySelectorAll('td');
      const caixa = (elemento: Element) => elemento.getBoundingClientRect();
      const card = caixa(row);
      const botao = caixa(acoes.querySelector('button')!);
      const contenedor = row.closest('.sol-tabela-wrap')!;
      return {
        bordaCard: parseFloat(getComputedStyle(row).borderTopWidth) > 0,
        ticketAoLadoDoStatus: Math.abs(caixa(ticket).top - caixa(status).top) <= 2,
        trajetoEmNovaLinha: caixa(trajeto).top >= caixa(ticket).bottom,
        dataAbaixoDoTrajeto: caixa(data).top >= caixa(trajeto).bottom,
        acaoVisivelSemRolagem: botao.left >= card.left
          && botao.right <= Math.min(card.right, innerWidth)
          && botao.height >= 40
          && contenedor.scrollWidth <= contenedor.clientWidth,
      };
    });
    const novo = page.getByRole('button', { name: 'Nova solicitação', exact: true });
    if (width <= 640) {
      const ctaPreencheTopo = await novo.evaluate(button => {
        const topo = button.closest('.pagina__topo')!.getBoundingClientRect();
        return Math.abs(button.getBoundingClientRect().width - topo.width) <= 1;
      });
      expect(dados).toEqual({
        bordaCard: true,
        ticketAoLadoDoStatus: true,
        trajetoEmNovaLinha: true,
        dataAbaixoDoTrajeto: true,
        acaoVisivelSemRolagem: true,
      });
      expect(ctaPreencheTopo).toBe(true);
      await expect(tabela.getByRole('columnheader', { name: 'Status' })).toBeAttached();
      await page.screenshot({ path: info.outputPath('solicitante-390-topo.png') });
      await linha.scrollIntoViewIfNeeded();
    } else {
      await expect(tabela.getByRole('columnheader', { name: 'Ações' })).toHaveText('Ações');
      await expect(tabela.getByRole('columnheader', { name: 'Status' })).toBeVisible();
      expect(dados).toMatchObject({ bordaCard: false, trajetoEmNovaLinha: false });
    }
    await page.screenshot({ path: info.outputPath(`solicitante-${width}.png`) });
    await detalhe.press('Enter');
    await expect(page).toHaveURL(/\/solicitante\/minhas-solicitacoes\/[^/]+$/);
  });
}
