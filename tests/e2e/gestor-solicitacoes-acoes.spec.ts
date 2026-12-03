import { expect, test } from '@playwright/test';
import { verifiedSql } from '../../backend/src/database/scripts/verify-test-db.js';

test.use({ hasTouch: true });

for (const width of [390, 768, 1280, 1397]) {
  test(`SCRUM-211: ações de solicitações acessíveis em ${width}px com API real`, async ({ page }, info) => {
    const sql = await verifiedSql(true);
    const id = 89221100 + width;
    const codigo = `E2E-211-${width}`;
    const rota = `/gestor/solicitacoes/${id}`;
    const erros: string[] = [];
    page.on('pageerror', erro => erros.push(erro.message));
    let criada = false;
    try {
      await sql`INSERT INTO public.solicitacao_viagem
        (id, codigo, solicitante_id, origem, destino, finalidade, qtd_passageiros, data_hora_saida, status)
        VALUES (${id}, ${codigo}, -27003, 'Sede', 'Unidade', 'Fixture SCRUM-211', 2, '2099-03-02 10:00', 'PENDENTE')`;
      criada = true;

      await page.setViewportSize({ width, height: 900 });
      await page.goto('/login');
      await page.getByLabel('E-mail', { exact: true }).fill('t1-gestor_frota@example.invalid');
      await page.getByLabel('Senha', { exact: true }).fill('T1-fixture-2026!');
      await page.getByRole('button', { name: 'Entrar', exact: true }).click();
      await expect(page).not.toHaveURL('/login');
      if (width < 1024) await page.getByRole('button', { name: 'Expandir menu' }).click();
      const lista = page.waitForResponse(r => new URL(r.url()).pathname === '/api/solicitacoes-viagem' && r.request().method() === 'GET');
      await page.getByRole('navigation').getByRole('button', { name: 'Solicitações', exact: true }).click();
      expect((await lista).status()).toBe(200);
      await page.getByLabel('Buscar', { exact: true }).fill(codigo);

      const linha = page.getByRole('row').filter({ hasText: `#${codigo}` });
      const detalhes = linha.getByRole('button', { name: `Ver detalhes de #${codigo}`, exact: true });
      const aprovar = linha.getByRole('button', { name: `Aprovar #${codigo}`, exact: true });
      const rejeitar = linha.getByRole('button', { name: `Rejeitar #${codigo}`, exact: true });
      const editar = linha.getByRole('button', { name: `Editar #${codigo}`, exact: true });
      const tabela = page.locator('.sol-tabela-wrap');
      await expect(linha).toBeVisible();
      // Move apenas a página no eixo vertical para evitar a auto-rolagem horizontal de tap/click.
      await linha.evaluate(el => window.scrollBy(0, Math.max(0, el.getBoundingClientRect().top - 160)));
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth && scrollX === 0)).toBe(true);
      expect(await tabela.evaluate(el => el.scrollLeft)).toBe(0);
      if (width >= 1280) {
        const protocolo = linha.getByRole('cell', { name: `#${codigo}`, exact: true });
        await expect(protocolo).toBeInViewport({ ratio: 1 });
        expect(await tabela.evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
      }
      for (const acao of [detalhes, aprovar, rejeitar, editar]) {
        const alcance = await acao.evaluate(el => {
          const { left, right, top, bottom, width, height } = el.getBoundingClientRect();
          const bloco = el.closest('.sol-tabela-wrap')!.getBoundingClientRect();
          const alvo = document.elementFromPoint(left + width / 2, top + height / 2);
          return {
            left, right, top, bottom, largura: width, altura: height,
            larguraTela: innerWidth, alturaTela: innerHeight, inicioTabela: bloco.left, fimTabela: bloco.right,
            clicavel: alvo !== null && el.contains(alvo),
          };
        });
        expect(alcance.left).toBeGreaterThanOrEqual(Math.max(0, alcance.inicioTabela) - 1);
        expect(alcance.right).toBeLessThanOrEqual(Math.min(alcance.larguraTela, alcance.fimTabela) + 1);
        expect(alcance.top).toBeGreaterThanOrEqual(0);
        expect(alcance.bottom).toBeLessThanOrEqual(alcance.alturaTela);
        expect(alcance.clicavel).toBe(true);
        expect(alcance.largura).toBeGreaterThanOrEqual(40);
        expect(alcance.altura).toBeGreaterThanOrEqual(40);
      }
      await page.screenshot({ path: info.outputPath(`acoes-gestor-${width}.png`) });

      await detalhes.focus();
      await expect(detalhes).toBeFocused();
      for (const acao of [aprovar, rejeitar, editar]) {
        await page.keyboard.press('Tab');
        await expect(acao).toBeFocused();
      }
      expect(await tabela.evaluate(el => el.scrollLeft)).toBe(0);
      await detalhes.tap();
      await expect(page).toHaveURL(rota);
      await expect(page.getByRole('heading', { name: `Chamado #${codigo}` })).toBeVisible();
      await page.goBack();
      await page.getByLabel('Buscar', { exact: true }).fill(codigo);
      await editar.tap();
      await expect(page).toHaveURL(`${rota}/editar`);
      await expect(page.getByRole('button', { name: 'Salvar alterações' })).toBeVisible();
      await page.goBack();
      await page.getByLabel('Buscar', { exact: true }).fill(codigo);
      await aprovar.focus();
      await page.keyboard.press('Enter');
      await expect(page).toHaveURL(`${rota}/aprovar`);
      await expect(page.getByRole('button', { name: 'Confirmar aprovação' })).toBeDisabled();
      await page.goBack();
      await page.getByLabel('Buscar', { exact: true }).fill(codigo);

      page.once('dialog', dialog => dialog.dismiss());
      await rejeitar.tap();
      expect(await sql`SELECT status FROM public.solicitacao_viagem WHERE id=${id}`).toEqual([{ status: 'PENDENTE' }]);
      const motivo = 'Regressão sintética SCRUM-211';
      page.once('dialog', dialog => dialog.accept(motivo));
      const decisao = page.waitForResponse(r => new URL(r.url()).pathname.endsWith(`/${id}/rejeitar`) && r.request().method() === 'POST');
      await rejeitar.tap();
      expect((await decisao).status()).toBe(200);
      await expect(linha.getByText('Recusada', { exact: true })).toBeVisible();
      expect(await sql`SELECT status, motivo_rejeicao FROM public.solicitacao_viagem WHERE id=${id}`)
        .toEqual([{ status: 'REPROVADA', motivo_rejeicao: motivo }]);
      const recarregada = page.waitForResponse(r => new URL(r.url()).pathname === '/api/solicitacoes-viagem' && r.request().method() === 'GET');
      await page.reload();
      expect((await recarregada).status()).toBe(200);
      await page.getByLabel('Buscar', { exact: true }).fill(codigo);
      await expect(linha.getByText('Recusada', { exact: true })).toBeVisible();
      expect(erros).toEqual([]);
    } finally {
      try {
        if (criada) await sql.begin(async tx => {
          await tx`DELETE FROM public.log_atividade WHERE solicitacao_viagem_id=${id}`;
          await tx`DELETE FROM public.solicitacao_viagem WHERE id=${id}`;
        });
      } finally {
        await sql.end();
      }
    }
  });
}
