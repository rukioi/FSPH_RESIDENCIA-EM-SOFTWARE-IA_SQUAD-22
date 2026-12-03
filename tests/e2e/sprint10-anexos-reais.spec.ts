import { createHash } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import bcrypt from 'bcrypt';
import { expect, test } from '@playwright/test';
import { prepararAnexos } from '../../backend/tests/helpers/anexos-fixture';

// SCRUM-210/213: API e SQL reais, sem interceptação, token injetado ou seed remoto.
// O helper oficial verifica a identidade isolada antes de criar/limpar os registros.
let fixture: Awaited<ReturnType<typeof prepararAnexos>>;
const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/aZkAAAAASUVORK5CYII=', 'base64');

test.beforeAll(async () => {
  process.env.JWT_SECRET = 'fixture-t1-jwt-2026-32-bytes-minimum';
  fixture = await prepararAnexos();
  const hash = await bcrypt.hash('T1-fixture-2026!', 4);
  await fixture.sql`UPDATE usuario SET senha_hash=${hash} WHERE id=92194`;
});
test.afterEach(async () => { await fixture?.limparUploads(); });
test.afterAll(async () => { await fixture?.limpar(); });

for (const width of [390, 768, 1280, 1397]) {
  test(`SCRUM-213 anexo real: rejeição, retry, download e reload em ${width}px`, async ({ page }, info) => {
    const erros: string[] = [];
    const http: { metodo: string; rota: string; status: number }[] = [];
    page.on('pageerror', error => erros.push(error.message));
    page.on('response', response => {
      const rota = new URL(response.url()).pathname;
      if (rota.startsWith('/api/')) http.push({ metodo: response.request().method(), rota, status: response.status() });
    });
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/login');
    await page.getByLabel('E-mail', { exact: true }).fill('anexos-92194@example.invalid');
    await page.getByLabel('Senha', { exact: true }).fill('T1-fixture-2026!');
    await page.getByRole('button', { name: 'Entrar', exact: true }).click();
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    if (width < 1024) await page.getByRole('button', { name: 'Expandir menu' }).click();
    await page.getByRole('link', { name: 'Solicitações', exact: true }).click();
    await page.getByLabel('Buscar', { exact: true }).fill('ANX-92194');
    await page.getByRole('button', { name: 'Ver detalhes de #ANX-92194', exact: true }).click();
    const painel = page.locator('section.anexos');
    await expect(painel.getByText('Nenhum arquivo anexado a este registro.')).toBeVisible();
    const input = painel.getByLabel('Selecionar arquivo');
    const enviar = painel.getByRole('button', { name: 'Enviar arquivo', exact: true });

    // MIME declarado PNG com bytes inválidos chega ao backend e recebe 415 real.
    await input.setInputFiles({ name: 'assinatura-invalida.png', mimeType: 'image/png', buffer: Buffer.from('nao e imagem') });
    const rejeicao = page.waitForResponse(r => new URL(r.url()).pathname === '/api/anexos' && r.request().method() === 'POST');
    await enviar.click();
    expect((await rejeicao).status()).toBe(415);
    await expect(painel.getByRole('alert')).toBeVisible();
    await expect(painel.getByRole('status')).toHaveCount(0);
    expect(await fixture.sql`SELECT id FROM anexo WHERE autor_id=92194`).toHaveLength(0);

    // Limite preventivo do frontend: sem alegar uma resposta HTTP 413 inexistente.
    const postsAntes = http.filter(r => r.rota === '/api/anexos' && r.metodo === 'POST').length;
    await input.setInputFiles({ name: 'excedente.png', mimeType: 'image/png', buffer: Buffer.alloc(5 * 1024 * 1024 + 1) });
    await enviar.click();
    await expect(painel.getByRole('alert')).toContainText('no máximo 5 MiB');
    expect(http.filter(r => r.rota === '/api/anexos' && r.metodo === 'POST')).toHaveLength(postsAntes);

    const nome = `scrum-213-${width}.png`;
    await input.setInputFiles({ name: nome, mimeType: 'image/png', buffer: png });
    const upload = page.waitForResponse(r => new URL(r.url()).pathname === '/api/anexos' && r.request().method() === 'POST');
    await enviar.focus();
    await page.keyboard.press('Enter');
    const resposta = await upload;
    expect(resposta.status()).toBe(201);
    const { data } = await resposta.json();
    await expect(painel.getByRole('status')).toHaveText('Arquivo enviado com sucesso.');
    await expect(painel.getByRole('alert')).toHaveCount(0);
    await expect(enviar).toBeDisabled();
    const [persistido] = await fixture.sql`SELECT solicitacao_viagem_id,autor_id,sha256,dados FROM anexo WHERE id=${data.id}`;
    expect(persistido).toEqual({ solicitacao_viagem_id: '92194', autor_id: '92194', sha256: createHash('sha256').update(png).digest('hex'), dados: png });
    expect(await fixture.sql`SELECT id FROM log_atividade WHERE usuario_id=92194 AND descricao=${`Anexou arquivo ID ${data.id}`}`).toHaveLength(1);

    await page.reload();
    const item = painel.getByRole('listitem').filter({ hasText: nome });
    await expect(item).toBeVisible();
    const download = page.waitForEvent('download');
    const respostaDownload = page.waitForResponse(r => new URL(r.url()).pathname === `/api/anexos/${data.id}`);
    await item.getByRole('button', { name: 'Baixar', exact: true }).click();
    const arquivo = await download;
    expect(arquivo.suggestedFilename()).toBe(nome);
    const chunks: Buffer[] = [];
    for await (const chunk of await arquivo.createReadStream()) chunks.push(Buffer.from(chunk));
    expect(Buffer.concat(chunks)).toEqual(png);
    const protegido = await respostaDownload;
    expect(protegido.status()).toBe(200);
    expect(protegido.headers()['cache-control']).toBe('private, no-store');
    expect(protegido.headers()['x-content-type-options']).toBe('nosniff');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    expect(erros).toEqual([]);
    expect(http.filter(r => r.status >= 400)).toEqual([{ metodo: 'POST', rota: '/api/anexos', status: 415 }]);
    await page.screenshot({ path: info.outputPath(`anexo-real-reload-${width}.png`), fullPage: true });
    const evidencia = JSON.stringify({ width, http, anexoId: data.id, autor: persistido.autor_id, vinculo: persistido.solicitacao_viagem_id, sha256: persistido.sha256, bytes: png.length, auditoria: 1, erros }, null, 2);
    await writeFile(info.outputPath('http-sql.json'), evidencia);
    await info.attach('http-sql', { contentType: 'application/json', body: evidencia });
  });
}
