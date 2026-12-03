import { randomBytes } from 'node:crypto';
import { expect, test } from '@playwright/test';
import { verifiedSql } from '../../backend/src/database/scripts/verify-test-db.js';

test('SCRUM-206 exibe anotação persistida como texto no DOM após recarga', async ({ page, request }) => {
  const sql = await verifiedSql(true);
  const placa = 'S11' + randomBytes(2).toString('hex').toUpperCase();
  const texto = '<strong>Marcação literal da fixture</strong>';
  let veiculoId: string | undefined;
  try {
    const [veiculo] = await sql`INSERT INTO public.veiculo (placa,marca,modelo,ano,tipo,status)
      VALUES (${placa},'Fixture','SCRUM-206 DOM',2026,'PASSEIO','DISPONIVEL') RETURNING id::text`;
    veiculoId = veiculo.id;
    const login = await request.post('/api/auth/login', {
      data: { email: 't1-adm@example.invalid', senha: 'T1-fixture-2026!' },
    });
    expect(login.status()).toBe(200);
    const { token } = await login.json();
    const gravacao = await request.post('/api/anotacoes', {
      headers: { Authorization: 'Bearer ' + token },
      data: { tipoRegistro: 'VEICULO', registroId: veiculoId, texto },
    });
    expect(gravacao.status()).toBe(201);
    const { data } = await gravacao.json();
    expect(await sql`SELECT texto FROM public.anotacao WHERE id=${data.id}`).toEqual([{ texto }]);

    await page.goto('/login');
    await page.evaluate(value => sessionStorage.setItem('token', value), token);
    await page.goto('/gestor/veiculos/' + veiculoId);
    for (const recarregar of [false, true]) {
      if (recarregar) await page.reload();
      const item = page.locator('.anotacoes__item').filter({ hasText: texto });
      await expect(item.getByText(texto, { exact: true })).toBeVisible();
      await expect(item.locator('p strong')).toHaveCount(0);
    }
  } finally {
    try {
      if (veiculoId) {
        await sql.begin(async tx => {
          const notas = await tx`SELECT id FROM public.anotacao WHERE veiculo_id=${veiculoId} AND texto=${texto}`;
          for (const nota of notas) {
            await tx`DELETE FROM public.log_atividade WHERE descricao=${'Registrou anotação ID ' + nota.id}`;
            await tx`DELETE FROM public.anotacao WHERE id=${nota.id}`;
          }
          await tx`DELETE FROM public.veiculo WHERE id=${veiculoId} AND placa=${placa}`;
        });
      }
    } finally {
      await sql.end();
    }
  }
});
