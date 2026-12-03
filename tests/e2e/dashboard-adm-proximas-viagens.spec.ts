import { expect, test } from '@playwright/test';
import { prepararRelatoriosS10 } from '../../backend/tests/integration/relatorios-s10.fixture.js';
import type { ApiSchemas } from '../../frontend/src/shared/api/generated/schema';

for (const width of [390, 768, 1280, 1397]) {
  test(`ADM exibe apenas viagens com saída futura em ${width}px`, async ({ page }, info) => {
    await page.setViewportSize({ width, height: 900 });
    const dados = await prepararRelatoriosS10();
    try {
      await dados.sql`UPDATE public.solicitacao_viagem
        SET status=CASE WHEN id=7251001 THEN 'PRONTA_PARA_INICIAR'::public.status_solicitacao ELSE 'AGENDADA'::public.status_solicitacao END,
          data_hora_saida=(CURRENT_TIMESTAMP AT TIME ZONE 'America/Maceio')
          + CASE WHEN id=7251001 THEN interval '1 day' ELSE interval '-1 day' END
        WHERE id IN (7251001,7251003)`;
      await dados.sql`UPDATE public.viagem
        SET status='AGENDADA', km_inicial=NULL, km_final=NULL, data_inicio=NULL, data_fim=NULL
        WHERE id=7252003`;
      const [janela] = await dados.sql`SELECT to_char(hoje - 2, 'DD/MM/YYYY') AS inicio,
        to_char(hoje + 3, 'DD/MM/YYYY') AS fim
        FROM (SELECT (CURRENT_TIMESTAMP AT TIME ZONE 'America/Maceio')::date AS hoje) dia`;
      const agendaSql = await dados.sql`SELECT v.id::text, s.id::text AS "solicitacaoId",
        s.data_hora_saida > CURRENT_TIMESTAMP AT TIME ZONE 'America/Maceio' AS futura
        FROM public.viagem v JOIN public.solicitacao_viagem s ON s.id=v.solicitacao_id
        WHERE s.id IN (7251001,7251003) AND v.status='AGENDADA'
        ORDER BY v.id`;
      expect([...agendaSql]).toEqual([
        { id: '7252001', solicitacaoId: '7251001', futura: true },
        { id: '7252003', solicitacaoId: '7251003', futura: false },
      ]);
      const esperadas = agendaSql.filter(viagem => viagem.futura).map(({ id, solicitacaoId }) => ({ id, solicitacaoId }));

      await page.goto('/login');
      await page.getByLabel('E-mail', { exact: true }).fill('t1-adm@example.invalid');
      await page.getByLabel('Senha', { exact: true }).fill('T1-fixture-2026!');
      await page.getByRole('button', { name: 'Entrar', exact: true }).click();
      await expect(page).toHaveURL('/admin/dashboard');

      const painel = page.getByRole('heading', { name: 'Próximas viagens', exact: true }).locator('..');
      for (let recarga = 0; recarga < 2; recarga++) {
        await page.getByRole('button', { name: 'Personalizado', exact: true }).click();
        await page.getByLabel('Início', { exact: true }).fill(janela.inicio);
        await page.getByLabel('Fim exclusivo', { exact: true }).fill(janela.fim);
        const resposta = page.waitForResponse(r => {
          const url = new URL(r.url());
          return url.pathname === '/api/dashboard' && url.searchParams.get('periodo') === 'personalizado';
        });
        await page.getByRole('button', { name: 'Aplicar período' }).click();
        const http = await resposta;
        expect(http.status()).toBe(200);
        const { data }: ApiSchemas['DashboardConsolidado'] = await http.json();
        expect(data.visao).toBe('GESTAO');
        if (data.visao !== 'GESTAO') throw new Error('Visão incorreta para administrador');
        expect(data.viagens.proximas.map(({ id, solicitacaoId }) => ({ id, solicitacaoId }))).toEqual(esperadas);
        await expect(painel).toContainText('S10-REL-1');
        await expect(painel.getByRole('listitem').filter({ hasText: 'S10-REL-1' })).toContainText('pronta para iniciar');
        await expect(painel).not.toContainText('S10-REL-3');
        const detalhe = painel.getByRole('link', { name: 'Ver', exact: true });
        await expect(detalhe).toHaveAttribute('href', '/admin/solicitacoes/7251001');
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
        if (recarga === 0) await page.reload();
      }

      await painel.screenshot({ path: info.outputPath(`adm-proximas-viagens-${width}.png`) });
      await painel.getByRole('link', { name: 'Ver', exact: true }).press('Enter');
      await expect(page).toHaveURL('/admin/solicitacoes/7251001');
      await expect(page.getByRole('heading', { name: /Chamado #S10-REL-1/ })).toBeVisible();
    } finally {
      await dados.limpar();
    }
  });
}
