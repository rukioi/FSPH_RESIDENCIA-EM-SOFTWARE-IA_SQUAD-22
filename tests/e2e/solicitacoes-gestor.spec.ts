import { verifiedSql } from '../../backend/src/database/scripts/verify-test-db.js';
import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.route(url => url.pathname === '/api/anotacoes' && url.searchParams.get('registroId') === '1', async route => {
    expect(route.request().method()).toBe('GET');
    expect(Object.fromEntries(new URL(route.request().url()).searchParams)).toEqual({
      tipoRegistro: 'SOLICITACAO_VIAGEM', registroId: '1', page: '1', limit: '20',
    });
    await route.fulfill({ json: { data: [], meta: { page: 1, limit: 20, total: 0 } } });
  });
  await page.route(url => url.pathname === '/api/anexos' && url.searchParams.get('registroId') === '1', async route => {
    expect(route.request().method()).toBe('GET');
    expect(Object.fromEntries(new URL(route.request().url()).searchParams)).toEqual({
      tipoRegistro: 'SOLICITACAO_VIAGEM', registroId: '1', page: '1', limit: '20',
    });
    await route.fulfill({ json: { data: [], meta: { page: 1, limit: 20, total: 0 } } });
  });
});

for (const width of [390, 768, 1280]) {
  test(`gestor consulta e edita solicitação em ${width}px`, async ({ page }, info) => {
    await page.setViewportSize({ width, height: 900 });
    await page.addInitScript(() => sessionStorage.setItem('token', 'fixture'));
    await page.route('**/api/auth/sessao', route => route.fulfill({ json: { data: { id: '1', nome: 'Gestor', email: 'gestor@example.invalid', perfil: 'GESTOR_FROTA' } } }));
    let pedido = { id: '1', codigo: 'TRP-1', codigoExibicao: '#TRP-1', solicitante: { id: '2', nome: 'Solicitante' }, origem: 'Sede', destino: 'Unidade', finalidade: null as string | null, qtdPassageiros: null as number | null, dataHoraSaida: '2026-11-10T08:00:00-03:00', status: 'APROVADA' };
    await page.route('**/api/solicitacoes-viagem**', async route => {
      const url = new URL(route.request().url());
      if (url.pathname.endsWith('/historico')) return route.fulfill({ json: { data: [], meta: { page: 1, limit: 20, total: 0 } } });
      if (route.request().method() === 'PATCH') {
        expect(route.request().postDataJSON()).toEqual({ destino: 'Hospital' });
        pedido = { ...pedido, destino: 'Hospital', status: 'PENDENTE' };
        return route.fulfill({ json: { data: pedido } });
      }
      if (url.pathname.endsWith('/1')) return route.fulfill({ json: { data: { ...pedido, motivoRejeicao: null, dataHoraRetornoPrevisto: null, motorista: null, veiculo: null } } });
      return route.fulfill({ json: { data: [pedido], meta: { page: 1, limit: 100, total: 1 } } });
    });
    await page.route(url => url.pathname === '/api/notificacoes/sincronizar', route => route.request().method() === 'POST' ? route.fulfill({ json: { data: { atualizadas: 0 } } }) : route.fallback());
  await page.route(url => url.pathname === '/api/notificacoes', route => route.request().method() === 'GET' ? route.fulfill({ json: { data: [], meta: { page: 1, limit: 20, total: 0, naoLidas: 0 } } }) : route.fallback());
  await page.goto('/gestor/solicitacoes');
    await expect(page.getByText('#TRP-1')).toBeVisible();
    await page.getByLabel('Buscar').fill('Unidade');
    await page.getByRole('button', { name: 'Ver detalhes de #TRP-1' }).click();
    await expect(page.getByRole('heading', { name: 'Chamado #TRP-1' })).toBeVisible();
    await page.getByRole('button', { name: 'Editar', exact: true }).click();
    await page.getByLabel('Destino').fill('Hospital');
    await page.getByRole('button', { name: 'Salvar alterações' }).click();
    await expect(page.getByRole('status')).toContainText('Alterações salvas');
    await expect(page.getByRole('status')).toContainText('pendente de análise');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.screenshot({ path: info.outputPath(`solicitacoes-edicao-${width}.png`), fullPage: true });
  });
}

test('gestor aprova e agenda com recursos disponíveis e consulta o histórico', async ({ page }) => {
  const db = await verifiedSql(true);
  const pedido = 89227001, usuario = 89227002, motorista = 89227003, veiculo = 89227004;
  let criou = false;
  try {
    await db.begin(async tx => {
      await tx`INSERT INTO public.usuario(id,nome,email,senha_hash,perfil,ativo)
        VALUES (${usuario},'Conta institucional E2E','scrum227-e2e@example.invalid','fixture','MOTORISTA',true)`;
      await tx`INSERT INTO public.motorista(id,usuario_id,nome,cnh,categoria_cnh,validade_cnh,status)
        VALUES (${motorista},${usuario},'Motorista SCRUM 227','E2E-227','D','2099-12-31','DISPONIVEL')`;
      await tx`INSERT INTO public.veiculo(id,placa,marca,modelo,ano,tipo,status)
        VALUES (${veiculo},'E2S2A27','Fixture','Veículo SCRUM 227',2026,'PASSEIO','DISPONIVEL')`;
      await tx`INSERT INTO public.solicitacao_viagem(id,codigo,solicitante_id,origem,destino,finalidade,qtd_passageiros,data_hora_saida,status)
        VALUES (${pedido},'E2E-227',-27003,'Sede','Unidade','Fixture',2,'2099-03-02 10:00','PENDENTE')`;
      await tx`INSERT INTO public.indisponibilidade_motorista (motorista_id,tipo,inicio,fim,autor_id)
        VALUES (${motorista},'FOLGA',now()-interval '1 hour',now()+interval '1 day',-27002)`;
    });
    criou = true;
    await page.goto('/login');
    await page.getByLabel('E-mail', { exact: true }).fill('t1-gestor_frota@example.invalid');
    await page.getByLabel('Senha', { exact: true }).fill('T1-fixture-2026!');
    await page.getByRole('button', { name: 'Entrar', exact: true }).click();
    await expect(page).not.toHaveURL('/login');
    await page.route('**/api/notificacoes/sincronizar', route => route.abort());
    let liberarAuxiliar!: () => void;
    const auxiliarPendente = new Promise<void>(resolve => { liberarAuxiliar = resolve; });
    let consultas = 0;
    await page.route('**/api/solicitacoes-viagem/disponibilidade?*', route => {
      consultas++;
      return route.continue();
    });
    await page.route('**/api/motoristas/*/transicoes?*', async route => {
      await auxiliarPendente;
      await route.continue().catch(() => {});
    });
    const respostaInicial = page.waitForResponse(r => new URL(r.url()).pathname.endsWith('/disponibilidade'));
    await page.goto('/gestor/solicitacoes/' + pedido + '/aprovar');
    expect((await respostaInicial).status()).toBe(200);
    await expect(page.getByText('Consultando disponibilidade...')).toBeHidden();
    await expect(page.getByRole('radio', { name: /Motorista SCRUM 227/ })).toBeEnabled();
    expect(consultas).toBe(1);
    await page.getByRole('radio', { name: /E2S2A27/ }).click();
    await page.getByRole('radio', { name: /Motorista SCRUM 227/ }).click();
    const confirmar = page.getByRole('button', { name: 'Confirmar aprovação', exact: true });
    await expect(confirmar).toBeEnabled();
    const invalidar = () => page.evaluate(async () => {
      const modulo = '/src/shared/api/dataChanges.ts';
      const { notifyDataChanged } = await import(modulo);
      notifyDataChanged();
    });
    const atualizada = page.waitForResponse(r => new URL(r.url()).pathname.endsWith('/disponibilidade'));
    await invalidar();
    expect((await atualizada).status()).toBe(200);
    await expect(confirmar).toBeEnabled();
    expect(consultas).toBe(2);

    const rolagem = await page.locator('body').evaluate(body => body.style.overflow);
    await confirmar.click();
    const confirmacao = page.getByRole('dialog', { name: 'Confirmar aprovação?' });
    await expect(confirmacao).toBeVisible();
    await expect.poll(() => page.locator('body').evaluate(body => body.style.overflow)).toBe('hidden');
    liberarAuxiliar();
    await expect(page.getByRole('radio', { name: /Motorista SCRUM 227.*Folga/ })).toBeEnabled();
    await expect(confirmacao).toBeVisible();

    await db`INSERT INTO public.indisponibilidade_motorista (motorista_id,tipo,inicio,fim,autor_id)
      VALUES (${motorista},'FOLGA','2099-03-02 09:00-03','2099-03-02 15:00-03',-27002)`;
    await invalidar();
    await expect(confirmacao).toBeHidden();
    await expect.poll(() => page.locator('body').evaluate(body => body.style.overflow)).toBe(rolagem);
    await expect(page.getByRole('radio', { name: /Motorista SCRUM 227/ })).toBeDisabled();
    await db`DELETE FROM public.indisponibilidade_motorista WHERE motorista_id=${motorista} AND inicio='2099-03-02 09:00-03'`;

    let tentativas = 0;
    let liberarRetry!: () => void;
    const retryPendente = new Promise<void>(resolve => { liberarRetry = resolve; });
    const interceptarRetry = async (route: import('@playwright/test').Route) => {
      if (++tentativas === 1) {
        await route.fulfill({ status: 500, json: { error: { code: 'ERRO_INTERNO', message: 'Falha de disponibilidade E2E' } } });
      } else {
        await retryPendente;
        await route.continue();
      }
    };
    const rotaDisponibilidade = '**/api/solicitacoes-viagem/disponibilidade?*';
    await page.route(rotaDisponibilidade, interceptarRetry);
    await invalidar();
    await expect(page.getByRole('alert')).toContainText('Falha de disponibilidade E2E');
    const retry = page.getByRole('button', { name: 'Tentar novamente' });
    await retry.click();
    await expect(page.getByText('Consultando disponibilidade...')).toBeVisible();
    await page.evaluate(() => window.dispatchEvent(new Event('focus')));
    const recuperada = page.waitForResponse(r => new URL(r.url()).pathname.endsWith('/disponibilidade') && r.ok());
    liberarRetry();
    await recuperada;
    await expect(retry).toBeHidden();
    await expect(page.getByRole('radio', { name: /Motorista SCRUM 227/ })).toBeEnabled();
    expect(tentativas).toBe(2);
    await page.unroute(rotaDisponibilidade, interceptarRetry);
    await page.getByRole('radio', { name: /Motorista SCRUM 227/ }).click();
    await page.locator('#ap-retorno-hora').fill('09:00');
    await expect(confirmar).toBeDisabled();

    let liberarAnterior!: () => void;
    const anteriorPendente = new Promise<void>(resolve => { liberarAnterior = resolve; });
    await page.route('**/api/solicitacoes-viagem/disponibilidade?*', async route => {
      if (new URL(route.request().url()).searchParams.get('fim')?.includes('T13:00')) {
        await anteriorPendente;
      }
      await route.continue().catch(() => {});
    });
    const cancelada = page.waitForEvent('requestfailed', {
      predicate: r => r.url().includes('/disponibilidade?') && new URL(r.url()).searchParams.get('fim')?.includes('T13:00') === true,
    });
    const anterior = page.waitForRequest(r => r.url().includes('/disponibilidade?') && new URL(r.url()).searchParams.get('fim')?.includes('T13:00') === true);
    await page.locator('#ap-retorno-hora').fill('13:00');
    await anterior;
    await expect(page.getByRole('button', { name: 'Confirmar aprovação' })).toBeDisabled();
    const nova = page.waitForResponse(r => r.url().includes('/disponibilidade?') && new URL(r.url()).searchParams.get('fim')?.includes('T14:00') === true);
    await page.locator('#ap-retorno-hora').fill('14:00');
    await cancelada;
    liberarAnterior();
    expect((await nova).status()).toBe(200);
    await expect(page.getByText('Consultando disponibilidade...')).toBeHidden();
    await expect(page.getByRole('button', { name: 'Confirmar aprovação' })).toBeEnabled();
    await page.getByRole('radio', { name: /E2S2A27/ }).click();
    await page.getByRole('radio', { name: /Motorista SCRUM 227/ }).click();
    await page.getByRole('button', { name: 'Confirmar aprovação' }).click();
    const modal = page.getByRole('dialog', { name: 'Confirmar aprovação?' });
    await expect(modal).toContainText('E2S2A27');
    await expect(modal).toContainText('Motorista SCRUM 227');
    const aprovar = page.waitForResponse(r => new URL(r.url()).pathname.endsWith('/'+pedido+'/aprovar') && r.request().method() === 'POST');
    const agendar = page.waitForResponse(r => new URL(r.url()).pathname.endsWith('/'+pedido+'/agendar') && r.request().method() === 'POST');
    await modal.getByRole('button', { name: 'Confirmar aprovação' }).click();
    expect((await aprovar).status()).toBe(200);
    expect((await agendar).status()).toBe(200);
    await expect(page).toHaveURL('/gestor/solicitacoes');
    const [reserva] = await db`SELECT status, motorista_id::text, veiculo_id::text FROM public.solicitacao_viagem WHERE id=${pedido}`;
    expect(reserva).toMatchObject({status:'AGENDADA',motorista_id:String(motorista),veiculo_id:String(veiculo)});

    await db`INSERT INTO public.log_atividade(usuario_id,descricao,solicitacao_viagem_id,data_hora)
      SELECT -27002, 'Evento anterior ' || g, ${pedido}, '2026-11-04 10:00:00'::timestamp - g * interval '1 day'
      FROM generate_series(0,19) g`;
    await page.getByRole('button', { name: 'Ver detalhes de #E2E-227' }).click();
    await expect(page.getByText('Evento anterior 19', {exact:true})).toBeVisible();
    await expect(page.getByText('04/11/2026 10:00')).toBeVisible();
    await page.getByRole('button', { name: 'Próxima' }).click();
    await expect(page.getByText(/agendou a solicitação/i)).toBeVisible();
  } finally {
    try {
      if (criou) await db.begin(async tx => {
        await tx`DELETE FROM public.notificacao WHERE descricao='Solicitação #E2E-227'
          OR viagem_id IN (SELECT id FROM public.viagem WHERE solicitacao_id=${pedido})`;
        await tx`DELETE FROM public.log_atividade WHERE solicitacao_viagem_id=${pedido}`;
        await tx`DELETE FROM public.viagem WHERE solicitacao_id=${pedido}`;
        await tx`DELETE FROM public.solicitacao_viagem WHERE id=${pedido}`;
        await tx`DELETE FROM public.indisponibilidade_motorista WHERE motorista_id=${motorista}`;
        await tx`DELETE FROM public.motorista WHERE id=${motorista}`;
        await tx`DELETE FROM public.usuario WHERE id=${usuario}`;
        await tx`DELETE FROM public.veiculo WHERE id=${veiculo}`;
      });
    } finally { await db.end(); }
  }
});
