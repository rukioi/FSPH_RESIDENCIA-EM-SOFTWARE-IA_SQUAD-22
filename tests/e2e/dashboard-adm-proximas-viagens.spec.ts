import { expect, test } from '@playwright/test';
import { prepararRelatoriosS10 } from '../../backend/tests/integration/relatorios-s10.fixture.js';
import type { ApiSchemas } from '../../frontend/src/shared/api/generated/schema';

for (const width of [390, 768, 1280, 1397]) {
  const quantidadePassadas = width < 1024 ? 5 : 6;
  test(`ADM exibe detalhes das viagens futuras com ${quantidadePassadas} passadas em ${width}px`, async ({ page }, info) => {
    await page.setViewportSize({ width, height: 900 });
    const dados = await prepararRelatoriosS10();
    try {
      const ids = [7251001, ...Array.from({ length: quantidadePassadas }, (_, i) => 7251002 + i), 7251008];
      await dados.sql`UPDATE public.solicitacao_viagem
        SET status=CASE WHEN id=7251001 THEN 'PRONTA_PARA_INICIAR'::public.status_solicitacao ELSE 'AGENDADA'::public.status_solicitacao END,
          origem=CASE id WHEN 7251001 THEN 'Hospital de origem' WHEN 7251008 THEN 'Unidade de origem' ELSE origem END,
          destino=CASE id WHEN 7251001 THEN 'Unidade de destino' WHEN 7251008 THEN 'Hospital de destino' ELSE destino END,
          data_hora_saida=date_trunc('day', CURRENT_TIMESTAMP AT TIME ZONE 'America/Maceio')
          + CASE id WHEN 7251001 THEN interval '1 day 8 hours' WHEN 7251008 THEN interval '1 day 11 hours'
            ELSE interval '-1 day 6 hours' + (id - 7251002) * interval '2 hours' END
        WHERE id=ANY(${ids}::bigint[])`;
      await dados.sql`UPDATE public.viagem
        SET status='AGENDADA', km_inicial=NULL, km_final=NULL, data_inicio=NULL, data_fim=NULL
        WHERE solicitacao_id=ANY(${ids}::bigint[])`;
      const [janela] = await dados.sql`SELECT to_char(hoje - 2, 'DD/MM/YYYY') AS inicio,
        to_char(hoje + 3, 'DD/MM/YYYY') AS fim
        FROM (SELECT (CURRENT_TIMESTAMP AT TIME ZONE 'America/Maceio')::date AS hoje) dia`;
      const agendaSql = await dados.sql`SELECT v.id::text, s.id::text AS "solicitacaoId", s.codigo, s.origem, s.destino, s.status::text,
        s.data_hora_saida > CURRENT_TIMESTAMP AT TIME ZONE 'America/Maceio' AS futura
        FROM public.viagem v JOIN public.solicitacao_viagem s ON s.id=v.solicitacao_id
        WHERE s.id=ANY(${ids}::bigint[]) AND v.status='AGENDADA'
        ORDER BY v.id`;
      const passadas = agendaSql.filter(viagem => !viagem.futura);
      const futuras = agendaSql.filter(viagem => viagem.futura);
      expect(passadas).toHaveLength(quantidadePassadas);
      expect(futuras.map(viagem => viagem.solicitacaoId)).toEqual(['7251001', '7251008']);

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
        expect(data.viagens.proximas.map(({ id, solicitacaoId }) => ({ id, solicitacaoId })))
          .toEqual(futuras.map(({ id, solicitacaoId }) => ({ id, solicitacaoId })));
        expect(data.gestao.proximasViagens.map(item => String(item.id)))
          .toEqual(passadas.slice(0, 5).map(item => item.solicitacaoId));
        await expect(painel.getByRole('listitem')).toHaveCount(futuras.length);
        for (const viagem of futuras) {
          const linha = painel.getByRole('listitem').filter({ hasText: viagem.codigo });
          await expect(linha).toContainText(`${viagem.origem} → ${viagem.destino}`);
          await expect(linha).toContainText(viagem.status.replaceAll('_', ' ').toLowerCase());
          await expect(linha.getByRole('link', { name: 'Ver', exact: true }))
            .toHaveAttribute('href', `/admin/solicitacoes/${viagem.solicitacaoId}`);
        }
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
        if (recarga === 0) await page.reload();
      }

      await painel.screenshot({ path: info.outputPath(`adm-proximas-viagens-${width}.png`) });
      await painel.getByRole('listitem').filter({ hasText: 'S10-REL-1' })
        .getByRole('link', { name: 'Ver', exact: true }).press('Enter');
      await expect(page).toHaveURL('/admin/solicitacoes/7251001');
      await expect(page.getByRole('heading', { name: /Chamado #S10-REL-1/ })).toBeVisible();
    } finally {
      await dados.limpar();
    }
  });
}
