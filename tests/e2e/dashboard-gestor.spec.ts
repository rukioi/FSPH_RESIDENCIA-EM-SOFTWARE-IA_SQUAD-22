import { expect, test, type Page } from '@playwright/test'
import type { ApiSchemas } from '../../frontend/src/shared/api/generated/schema.js'

type Gestao = Extract<ApiSchemas['DashboardConsolidado']['data'], { visao: 'GESTAO' }>
type Periodo = Gestao['gestao']['periodo']['periodo']

const escalaPendente = 'A escala não está confirmada para todos os candidatos no período.'
const matrizPendente = 'A aptidão por veículo depende da matriz de CNH.'

function dashboard(candidatos: number, motivo: Gestao['disponibilidadeMotoristas']['motivo'], selecao: Periodo = 'hoje'): ApiSchemas['DashboardConsolidado'] {
  const periodo = { periodo: selecao, inicio: '2026-11-06T00:00:00-03:00', fim: '2026-11-07T00:00:00-03:00', criterio: 'dataHoraSaida', fuso: 'America/Maceio' } as const
  const comEscalaIntegral = motivo === 'SEM_MATRIZ_CNH' ? candidatos : 0
  return { data: {
    visao: 'GESTAO',
    gestao: {
      periodo, veiculosPorStatus: [{ status: 'DISPONIVEL', total: 1 }], motoristasDisponiveis: 99, motoristasDisponiveisMotivo: 'Jornada indisponível', solicitacoesPorStatus: [{ status: 'PENDENTE', total: 1 }], proximasViagens: [],
      indicadores: { periodo, pendentes: 1, aprovadas: 0, reprovadas: 0, veiculosDisponiveis: 1, filaAguardandoAnalise: [{ id: '1', codigo: 'TRP-1', codigoExibicao: '#TRP-1', origem: 'Origem', destino: 'Destino', criadoEm: null, acao: 'ANALISAR' }], atividadeRecente: [], decisoesRecentes: [], indicadoresIndisponiveis: [] },
    },
    viagens: { criterio: 'dataInicio', quantidade: 0, porStatus: [], proximas: [] },
    documentos: { criterio: 'ESTADO_ATUAL', vencidos: 0, vencemHoje: 0, alertas: { estado: 'DISPONIVEL', valor: 0 } },
    abastecimentos: {
      estado: 'SEM_ABASTECIMENTOS', quantidade: 0, totalLitros: '0', totalCusto: '0', custoPorLitro: null,
      periodoObservado: { inicio: null, fim: null }, kmObservadosPorVeiculo: [],
      consumoPorDistancia: { estado: 'DADOS_INSUFICIENTES', valor: null, motivo: 'SEM_TRECHO_VALIDO', trechosValidos: 0, unidade: 'km/L', porVeiculo: [] },
    },
    disponibilidadeMotoristas: {
      candidatos, estado: 'PROVISORIA', motivo,
      cobertura: { comEscalaIntegral, semEscalaIntegral: candidatos - comEscalaIntegral, impedidos: 0 },
    },
  } }
}

async function simularSessao(page: Page, perfil: 'ADM' | 'GESTOR_FROTA') {
  await page.addInitScript(() => sessionStorage.setItem('token', 'fixture-dashboard'))
  await page.route(url => url.pathname.startsWith('/api/'), route => route.abort())
  await page.route('**/api/auth/sessao', route => route.fulfill({ json: { data: { id: '42', nome: 'Gestora', email: 'gestora@example.invalid', perfil } } }))
  await page.route('**/api/dashboard/pendencias', route => route.fulfill({ json: { data: { motoristas: [], documentos: [] } } }))
  await page.route(url => url.pathname === '/api/notificacoes/sincronizar', route => route.request().method() === 'POST' ? route.fulfill({ json: { data: { atualizadas: 0 } } }) : route.fallback())
  await page.route(url => url.pathname === '/api/notificacoes', route => route.request().method() === 'GET' ? route.fulfill({ json: { data: [], meta: { page: 1, limit: 20, total: 0, naoLidas: 0 } } }) : route.fallback())
  await page.route('**/api/motoristas', route => route.fulfill({ json: { data: [] } }))
}

function cartaoMotoristas(page: Page) {
  return page.getByRole('article').filter({ has: page.getByRole('link', { name: 'Consultar motoristas' }) })
}

async function abrirCadastro(page: Page, caminho: string) {
  const link = cartaoMotoristas(page).getByRole('link', { name: 'Consultar motoristas' })
  await expect(link).toHaveAttribute('href', caminho)
  await link.focus()
  await expect(link).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(caminho)
  await expect(page.getByRole('heading', { name: 'Motoristas', exact: true })).toBeVisible()
}

test('falhas persistentes mostram um aviso discreto somente depois das tentativas automáticas', async ({ page }, info) => {
  await page.setViewportSize({ width: 390, height: 900 })
  await simularSessao(page, 'GESTOR_FROTA')
  let chamadas = 0
  await page.route('**/api/dashboard?*', route => {
    chamadas++
    return route.fulfill({ status: 500, json: { error: { code: 'ERRO_INTERNO', message: 'Erro inesperado ao processar os dados do dashboard.' } } })
  })
  await page.goto('/gestor/dashboard')
  await expect.poll(() => chamadas).toBeGreaterThan(0)
  await expect(page.getByRole('button', { name: 'Recarregar' })).toHaveCount(0)
  const recarregar = page.getByRole('button', { name: 'Recarregar' })
  await expect(recarregar).toBeVisible({ timeout: 10_000 })
  expect(chamadas).toBeGreaterThanOrEqual(3)
  await expect(cartaoMotoristas(page)).toHaveCount(0)
  await expect(page.getByText('Erro inesperado ao processar os dados do dashboard.')).toHaveCount(0)
  await page.screenshot({ path: info.outputPath('aviso-recarregar-390.png'), fullPage: true })
  const antes = chamadas
  await recarregar.click()
  await expect.poll(() => chamadas).toBeGreaterThan(antes)
})

for (const width of [390, 768, 1280]) {
  test(`dashboard do gestor consulta e navega em ${width}px`, async ({ page }, info) => {
    await page.setViewportSize({ width, height: 900 })
    await simularSessao(page, 'GESTOR_FROTA')
    await page.route('**/api/dashboard?*', route => {
      const semana = new URL(route.request().url()).searchParams.get('periodo') === '7d'
      return route.fulfill({ json: semana ? dashboard(1, 'SEM_MATRIZ_CNH', '7d') : dashboard(2, 'SEM_ESCALA_E_MATRIZ_CNH') })
    })
    await page.clock.install()
    await page.goto('/gestor/dashboard')
    await expect(page.getByRole('button', { name: 'Atualizar dados' })).toHaveCount(0)
    const card = cartaoMotoristas(page)
    await expect(card.locator('strong')).toHaveText('2')
    await expect(card.getByText('Candidatos provisórios', { exact: true })).toBeVisible()
    await expect(card).toContainText(escalaPendente)
    await expect(card).toContainText(matrizPendente)
    await expect(card).not.toContainText('Jornada indisponível')
    await expect(page.getByText('#TRP-1')).toBeVisible()
    const menu = page.locator('#menu-gestor')
    const alternarMenu = page.locator('button[aria-controls="menu-gestor"]')
    await expect(alternarMenu).toHaveAccessibleName(width > 900 ? 'Retrair menu' : 'Expandir menu')
    await expect(alternarMenu).toHaveAttribute('aria-expanded', width > 900 ? 'true' : 'false')
    await alternarMenu.click()
    await expect(alternarMenu).toHaveAttribute('aria-expanded', width > 900 ? 'false' : 'true')
    await expect(alternarMenu).toHaveAccessibleName(width > 900 ? 'Expandir menu' : 'Retrair menu')
    await expect(menu.getByRole('button', { name: 'Veículos' })).toBeVisible()
    if (width <= 900) await page.getByRole('button', { name: 'Fechar menu' }).click({ position: { x: width - 10, y: 200 } })
    else await alternarMenu.click()
    await expect(alternarMenu).toHaveAttribute('aria-expanded', width > 900 ? 'true' : 'false')
    await expect(alternarMenu).toHaveAccessibleName(width > 900 ? 'Retrair menu' : 'Expandir menu')
    await expect(page.getByRole('link', { name: 'Analisar chamados →' })).toHaveAttribute('href', '#gestor-fila')
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior)).toBe('smooth')
    await expect(page.getByRole('link', { name: 'Analisar', exact: true })).toHaveAttribute('href', '/gestor/solicitacoes/1')
    await page.getByRole('button', { name: '7 dias' }).click()
    await expect(page.getByRole('button', { name: '7 dias' })).toHaveAttribute('aria-pressed', 'true')
    await expect(card.locator('strong')).toHaveText('1')
    await expect(card.getByText('Candidato provisório', { exact: true })).toBeVisible()
    await expect(card).toContainText(matrizPendente)
    await expect(card).not.toContainText(escalaPendente)
    const refresh = page.waitForRequest(request => new URL(request.url()).pathname === '/api/dashboard')
    await page.clock.fastForward(31_000)
    await refresh
    await expect(page.getByText('#TRP-1')).toBeVisible()
    await page.getByRole('button', { name: 'Personalizado' }).click()
    await page.getByRole('button', { name: 'Aplicar período' }).click()
    await expect(page.getByRole('alert')).toContainText('intervalo válido')
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    await page.getByRole('button', { name: 'Hoje', exact: true }).click()
    await expect(page.getByRole('button', { name: 'Hoje', exact: true })).toBeFocused()
    await expect(card.locator('strong')).toHaveText('2')
    await page.screenshot({ path: info.outputPath(`dashboard-${width}.png`), fullPage: true })
    await abrirCadastro(page, '/gestor/motoristas')
  })

  test(`dashboard do ADM exibe zero candidatos e abre o cadastro em ${width}px`, async ({ page }, info) => {
    await page.setViewportSize({ width, height: 900 })
    await simularSessao(page, 'ADM')
    await page.route('**/api/dashboard?*', route => route.fulfill({ json: dashboard(0, 'SEM_ESCALA_E_MATRIZ_CNH') }))
    await page.goto('/admin/dashboard')
    const card = cartaoMotoristas(page)
    await expect(card.locator('strong')).toHaveText('0')
    await expect(card.getByText('Candidatos provisórios', { exact: true })).toBeVisible()
    await expect(card).toContainText(escalaPendente)
    await expect(card).toContainText(matrizPendente)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    await page.screenshot({ path: info.outputPath(`dashboard-adm-${width}.png`), fullPage: true })
    await abrirCadastro(page, '/admin/motoristas')
  })
}

test('dashboard ignora a resposta do período anterior e permite repetir uma resposta inválida', async ({ page }) => {
  await simularSessao(page, 'ADM')
  const atraso = Promise.withResolvers<void>()
  const respostaAtrasada = Promise.withResolvers<void>()
  let consultas = 0
  await page.route('**/api/dashboard?*', async route => {
    const periodo = new URL(route.request().url()).searchParams.get('periodo')
    if (periodo === 'hoje') {
      await atraso.promise
      try { await route.fulfill({ json: dashboard(9, 'SEM_MATRIZ_CNH') }) }
      finally { respostaAtrasada.resolve() }
    } else {
      consultas++
      await route.fulfill({ json: dashboard(consultas === 1 ? -1 : 3, 'SEM_MATRIZ_CNH', '30d') })
    }
  })

  const inicial = page.waitForRequest('**/api/dashboard?periodo=hoje')
  await page.goto('/admin/dashboard')
  await inicial
  await expect(page.getByText('Carregando indicadores…')).toHaveAttribute('role', 'status')
  await page.getByRole('button', { name: '30 dias' }).click()
  const alerta = page.getByRole('alert').filter({ hasText: 'Não foi possível carregar o painel agora.' })
  await expect(alerta).toBeVisible()
  const card = cartaoMotoristas(page)
  await expect(card).toHaveCount(0)
  await alerta.getByRole('button', { name: 'Recarregar' }).click()
  await expect(card.locator('strong')).toHaveText('3')
  atraso.resolve()
  await respostaAtrasada.promise
  await expect(card.locator('strong')).toHaveText('3')
})
