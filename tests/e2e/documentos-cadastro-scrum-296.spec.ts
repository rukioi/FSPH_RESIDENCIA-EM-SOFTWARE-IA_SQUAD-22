import { randomBytes } from 'node:crypto';
import { expect, test } from '@playwright/test';
import { verifiedSql } from '../../backend/src/database/scripts/verify-test-db.js';

test('SCRUM-296 cadastra documento com anexo privado, preserva filtros e atualiza a ficha', async ({ page, request }, info) => {
  const db = await verifiedSql(true);
  const placa = 'S12' + randomBytes(2).toString('hex').toUpperCase();
  const tipoDocumento = 'CRLV ' + placa;
  const validade = '2030-11-20';
  const imagem = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jX2sAAAAASUVORK5CYII=', 'base64',
  );
  let veiculoId: string | undefined;

  async function autenticar(perfil: string) {
    const resposta = await request.post('/api/auth/login', {
      data: { email: `t1-${perfil}@example.invalid`, senha: 'T1-fixture-2026!' },
    });
    expect(resposta.status()).toBe(200);
    const { token } = await resposta.json();
    return { Authorization: 'Bearer ' + token };
  }

  try {
    const [veiculo] = await db<{ id: string }[]>`INSERT INTO public.veiculo (placa,marca,modelo,ano,tipo,status)
      VALUES (${placa},'Fixture','SCRUM-296',2026,'PASSEIO','DISPONIVEL') RETURNING id::text`;
    veiculoId = veiculo.id;
    const adm = await autenticar('adm');

    await page.goto('/login');
    await page.evaluate(token => sessionStorage.setItem('token', token), adm.Authorization.slice(7));
    await page.goto('/admin/documentos');
    await page.getByText('Filtros de documentos', { exact: true }).click();
    await page.getByLabel('ID do veículo').fill(veiculoId);
    const filtro = page.waitForResponse(resposta => {
      const url = new URL(resposta.url());
      return url.pathname === '/api/documentos/consulta' && url.searchParams.get('veiculoId') === veiculoId;
    });
    await page.getByRole('button', { name: 'Aplicar filtros' }).click();
    expect((await (await filtro).json()).data).toEqual([]);

    const abrir = page.getByRole('button', { name: 'Cadastrar documento' });
    const dialogo = page.getByRole('dialog', { name: 'Cadastrar documento' });
    const tipo = dialogo.getByLabel('Tipo de documento');
    const salvar = dialogo.getByRole('button', { name: 'Salvar documento' });

    await abrir.press('Enter');
    await expect(tipo).toBeFocused();
    await tipo.fill('Cadastro cancelado');
    await page.keyboard.press('Escape');
    await expect(dialogo).toBeHidden();
    await expect(abrir).toBeFocused();
    expect(await db`SELECT id FROM public.documento_veiculo WHERE veiculo_id=${veiculoId}`).toEqual([]);

    await abrir.press('Enter');
    await expect(tipo).toHaveValue('');
    await dialogo.getByLabel('Veículo').selectOption(veiculoId);
    await salvar.click();
    await expect(tipo).toBeFocused();
    await expect(dialogo).toBeVisible();

    await tipo.fill(tipoDocumento);
    await dialogo.getByLabel('Data de vencimento').fill(validade);
    await dialogo.getByLabel('Anexo (opcional)').setInputFiles({
      name: 'crlv-teste.png', mimeType: 'image/png', buffer: imagem,
    });
    for (const width of [390, 768, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      await expect(salvar).toBeVisible();
      expect(await dialogo.evaluate(elemento =>
        elemento.scrollWidth <= elemento.clientWidth && elemento.getBoundingClientRect().right <= innerWidth,
      )).toBe(true);
      await page.screenshot({ path: info.outputPath(`cadastro-documento-${width}.png`) });
    }

    let envios = 0;
    await page.route(url => url.pathname === '/api/documentos', async rota => {
      if (rota.request().method() !== 'POST') return rota.fallback();
      envios += 1;
      if (envios === 1) return rota.abort('failed');
      return rota.continue();
    });
    await salvar.click();
    await expect(dialogo.getByRole('alert')).toContainText('Não foi possível conectar ao servidor');
    await expect(tipo).toHaveValue(tipoDocumento);
    await expect(dialogo.getByLabel('Veículo')).toHaveValue(veiculoId);
    await expect(dialogo.getByLabel('Data de vencimento')).toHaveValue(validade);
    expect(await dialogo.getByLabel('Anexo (opcional)').evaluate((input: HTMLInputElement) => input.files?.[0]?.name))
      .toBe('crlv-teste.png');

    const gravacao = page.waitForResponse(resposta =>
      new URL(resposta.url()).pathname === '/api/documentos' && resposta.request().method() === 'POST',
    );
    await salvar.evaluate((botao: HTMLButtonElement) => {
      botao.form?.requestSubmit();
      botao.form?.requestSubmit();
    });
    const resposta = await gravacao;
    expect(resposta.status()).toBe(201);
    const { data: documento } = await resposta.json();
    await expect(dialogo).toBeHidden();
    await expect(abrir).toBeFocused();
    await expect(page.getByText('Documento cadastrado com sucesso.')).toBeVisible();
    await expect(page.getByLabel('ID do veículo')).toHaveValue(veiculoId);
    await expect(page.getByRole('row').filter({ hasText: tipoDocumento })).toHaveCount(1);
    expect(envios).toBe(2);

    const acoes = page.locator('.docs__topo-acoes > button');
    const posicao = () => acoes.evaluateAll(elementos => elementos.map(elemento => {
      const { x, y } = elemento.getBoundingClientRect();
      return { x, y };
    }));
    const posicaoAntes = await posicao();
    await abrir.click();
    await expect(dialogo).toBeVisible();
    expect(await posicao()).toEqual(posicaoAntes);
    await page.keyboard.press('Escape');
    await expect(dialogo).toBeHidden();

    const historico = await request.get(`/api/documentos/${documento.id}/historico?tipo=DOCUMENTO_VEICULO`, {
      headers: adm,
    });
    expect(historico.status()).toBe(200);
    const { data: versoes } = await historico.json();
    expect(versoes).toMatchObject([{ versao: 1, tipoDocumento, dataValidade: validade, anexoId: expect.any(String) }]);
    const caminhoAnexo = '/api/anexos/' + versoes[0].anexoId;
    const anexo = await request.get(caminhoAnexo, { headers: adm });
    expect(anexo.status()).toBe(200);
    expect(anexo.headers()['content-type']).toContain('image/png');
    expect(await anexo.body()).toEqual(imagem);
    expect((await request.get(caminhoAnexo)).status()).toBe(401);
    const solicitante = await autenticar('solicitante_interno');
    const bloqueado = await request.get(caminhoAnexo, { headers: solicitante });
    expect([403, 404]).toContain(bloqueado.status());

    const gestor = await autenticar('gestor_frota');
    await page.evaluate(token => sessionStorage.setItem('token', token), gestor.Authorization.slice(7));
    await page.goto('/gestor/veiculos/' + veiculoId);
    await expect(page.getByRole('row').filter({ hasText: tipoDocumento })).toBeVisible();
    await abrir.click();
    await expect(dialogo.getByLabel('Veículo')).toHaveValue(`${placa} — SCRUM-296`);
    await tipo.fill('Licenciamento ' + placa);
    await dialogo.getByLabel('Data de vencimento').fill(validade);
    await salvar.click();
    await expect(dialogo).toBeHidden();
    const licenciamento = page.getByRole('row').filter({ hasText: 'Licenciamento ' + placa });
    await expect(licenciamento).toBeVisible();
    await page.reload();
    await expect(licenciamento).toBeVisible();
  } finally {
    try {
      if (veiculoId) await db.begin(async tx => {
        await tx`DELETE FROM public.documento_historico WHERE documento_veiculo_id IN
          (SELECT id FROM public.documento_veiculo WHERE veiculo_id=${veiculoId})`;
        await tx`DELETE FROM public.anexo WHERE documento_veiculo_id IN
          (SELECT id FROM public.documento_veiculo WHERE veiculo_id=${veiculoId})`;
        await tx`DELETE FROM public.documento_veiculo WHERE veiculo_id=${veiculoId}`;
        await tx`DELETE FROM public.veiculo WHERE id=${veiculoId}`;
      });
    } finally { await db.end(); }
  }
});
