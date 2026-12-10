import { randomBytes } from 'node:crypto';
import { expect, test } from '@playwright/test';
import { verifiedSql } from '../../backend/src/database/scripts/verify-test-db.js';

test('SCRUM-268 compartilha comentários entre gestor e solicitante após recarga', async ({ page, request }, info) => {
  const db = await verifiedSql(true);
  const pedido = (BigInt(Date.now()) * 1000n + BigInt(randomBytes(2).readUInt16BE())).toString();
  const outroPedido = (BigInt(pedido) + 1n).toString();
  const codigo = 'S11-' + randomBytes(4).toString('hex').toUpperCase();
  const outroCodigo = codigo + 'O';
  const prefixo = 'SCRUM-268 ' + codigo;
  let criou = false;

  async function login(email: string) {
    const resposta = await request.post('/api/auth/login', {
      data: { email, senha: 'T1-fixture-2026!' },
    });
    expect(resposta.status()).toBe(200);
    return (await resposta.json()).token as string;
  }

  try {
    await db`INSERT INTO public.solicitacao_viagem
      (id,codigo,solicitante_id,origem,destino,finalidade,qtd_passageiros,data_hora_saida,status)
      VALUES (${pedido},${codigo},-27003,'Sede','Unidade teste','Conversa SCRUM-268',1,'2026-12-03 10:00','PENDENTE')`;
    criou = true;
    await db`INSERT INTO public.solicitacao_viagem
      (id,codigo,solicitante_id,origem,destino,finalidade,qtd_passageiros,data_hora_saida,status)
      VALUES (${outroPedido},${outroCodigo},-27001,'Sede','Outra unidade','Outro registro SCRUM-268',1,'2026-12-03 11:00','PENDENTE')`;

    const tokenGestor = await login('t1-gestor_frota@example.invalid');
    await page.goto('/login');
    await page.evaluate((token) => sessionStorage.setItem('token', token), tokenGestor);
    await page.goto('/gestor/solicitacoes/' + pedido);
    await expect(page.getByRole('heading', { name: 'Chamado #' + codigo })).toBeVisible();

    const comentarioGestor = prefixo + ' mensagem do gestor';
    await page.getByLabel('Novo comentário').fill(comentarioGestor);
    const gravacaoGestor = page.waitForResponse(resposta =>
      new URL(resposta.url()).pathname === '/api/anotacoes' && resposta.request().method() === 'POST');
    await page.getByRole('button', { name: 'Adicionar comentário' }).click();
    const respostaGestor = await gravacaoGestor;
    expect(respostaGestor.status()).toBe(201);
    const registroGestor = (await respostaGestor.json()).data;
    expect(registroGestor).toMatchObject({
      autorId: '-27002', autorNome: 'Fixture T1 GESTOR_FROTA', texto: comentarioGestor,
    });
    await expect(page.getByText(comentarioGestor, { exact: true })).toBeVisible();
    await page.reload();
    await expect(page.getByText(comentarioGestor, { exact: true })).toBeVisible();

    const tokenSolicitante = await login('t1-solicitante_interno@example.invalid');
    await page.evaluate((token) => sessionStorage.setItem('token', token), tokenSolicitante);
    await page.goto('/solicitante/minhas-solicitacoes/' + pedido);
    await expect(page.getByText(comentarioGestor, { exact: true })).toBeVisible();

    const comentarioSolicitante = prefixo + ' resposta do solicitante';
    await page.route(url => url.pathname === '/api/anotacoes', async route => {
      if (route.request().method() === 'POST' && route.request().postDataJSON()?.texto === prefixo + ' gravação recusada') {
        return route.fulfill({ status: 500, json: { error: { code: 'ERRO_INTERNO', message: 'Não foi possível salvar o comentário.' } } });
      }
      return route.fallback();
    });
    await page.getByLabel('Novo comentário').fill(prefixo + ' gravação recusada');
    await page.getByRole('button', { name: 'Adicionar comentário' }).click();
    await expect(page.getByRole('alert')).toContainText('Não foi possível salvar');
    await expect(page.getByLabel('Novo comentário')).toHaveValue(prefixo + ' gravação recusada');
    await expect(page.getByRole('region', { name: 'Comentários' }).getByRole('listitem').getByText(prefixo + ' gravação recusada', { exact: true })).toHaveCount(0);

    await page.getByLabel('Novo comentário').fill(comentarioSolicitante);
    const gravacaoSolicitante = page.waitForResponse(resposta =>
      new URL(resposta.url()).pathname === '/api/anotacoes' && resposta.request().method() === 'POST');
    await page.getByRole('button', { name: 'Adicionar comentário' }).click();
    const respostaSolicitante = await gravacaoSolicitante;
    expect(respostaSolicitante.status()).toBe(201);
    expect((await respostaSolicitante.json()).data).toMatchObject({
      autorId: '-27003', autorNome: 'Fixture T1 SOLICITANTE_INTERNO', texto: comentarioSolicitante,
    });
    await expect(page.getByText(comentarioGestor, { exact: true })).toBeVisible();
    await expect(page.getByText(comentarioSolicitante, { exact: true })).toBeVisible();
    await page.reload();
    await expect(page.getByText(comentarioGestor, { exact: true })).toBeVisible();
    await expect(page.getByText(comentarioSolicitante, { exact: true })).toBeVisible();

    const outroRegistro = await request.get(`/api/anotacoes?tipoRegistro=SOLICITACAO_VIAGEM&registroId=${outroPedido}`, {
      headers: { Authorization: 'Bearer ' + tokenSolicitante },
    });
    expect(outroRegistro.status()).toBe(404);

    for (const width of [390, 768, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      await expect(page.getByText(comentarioGestor, { exact: true })).toBeVisible();
      await expect(page.getByText(comentarioSolicitante, { exact: true })).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await page.screenshot({ path: info.outputPath(`comentarios-${width}.png`), fullPage: true });
    }
  } finally {
    try {
      if (criou) await db.begin(async tx => {
        const notas = await tx`SELECT id::text FROM public.anotacao WHERE solicitacao_viagem_id=${pedido}`;
        for (const nota of notas) {
          await tx`DELETE FROM public.log_atividade WHERE descricao=${'Registrou anotação ID ' + nota.id}`;
        }
        await tx`DELETE FROM public.anotacao WHERE solicitacao_viagem_id=${pedido}`;
        await tx`DELETE FROM public.solicitacao_viagem WHERE (id=${pedido} AND codigo=${codigo}) OR (id=${outroPedido} AND codigo=${outroCodigo})`;
      });
    } finally { await db.end(); }
  }
});
