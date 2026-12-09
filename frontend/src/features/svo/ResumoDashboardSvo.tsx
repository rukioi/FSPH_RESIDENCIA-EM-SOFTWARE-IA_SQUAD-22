import { useCallback, useState, type ReactNode } from 'react'
import { Link } from '../../app/routes/router'
import { ROTAS } from '../../app/routes/rotas'
import { useRemoteData } from '../../shared/api/useRemoteData'
import { consultarAtividadesSvo, consultarDashboardSvo } from '../../shared/services/svo.service'
import { Icone } from '../../shared/components/Icone'
import type {
  AtividadesRecentesSvo,
  DashboardOperacionalSvo,
  PeriodoDashboardSvo,
} from '../../shared/types/svo'
import { GraficoAtendimentos } from './GraficoAtendimentos'
import { AtividadeRecente } from './AtividadeRecente'
import '../dashboard/KpiCards.css'

const periodos: Record<PeriodoDashboardSvo, string> = {
  hoje: 'Hoje',
  '7d': '7 dias',
  '30d': '30 dias',
}

const cards = [
  {
    chave: 'aguardandoTriagem',
    icone: 'calendario',
    nome: 'Aguardando triagem',
    acao: 'Ver fila',
    nota: 'Fila atual, todas as datas',
    url: ROTAS.svoSolicitacoes + '?status=AGUARDANDO_TRIAGEM',
  },
  {
    chave: 'confirmadasSvo',
    icone: 'auditoria',
    nome: 'Confirmadas SVO',
    acao: 'Ver confirmadas',
    nota: 'Decisões no período',
    url: ROTAS.svoSolicitacoes + '?status=CONFIRMADA_SVO',
  },
  {
    chave: 'encaminhadasIml',
    icone: 'documentos',
    nome: 'Encaminhadas ao IML',
    acao: 'Ver encaminhadas',
    nota: 'Decisões no período',
    url: ROTAS.svoSolicitacoes + '?status=ENCAMINHADA_IML',
  },
  {
    chave: 'ordensColeta',
    icone: 'solicitacoes',
    nome: 'Ordens de coleta',
    acao: 'Ver ordens',
    nota: 'Geradas por confirmação no período',
    ancora: '#svo-ordens-recentes',
  },
] as const

/** Apresenta os indicadores operacionais e as atividades recentes do SVO. */
export function ResumoDashboardSvo({
  novaSolicitacao,
  children,
}: {
  novaSolicitacao: () => void
  children: ReactNode
}) {
  const [periodo, setPeriodo] = useState<PeriodoDashboardSvo>(() => {
    const valor = typeof window === 'undefined'
      ? null
      : new URLSearchParams(window.location.search).get('periodo')

    return valor && Object.hasOwn(periodos, valor)
      ? valor as PeriodoDashboardSvo
      : 'hoje'
  })

  const carregarIndicadores = useCallback(
    (signal: AbortSignal) => consultarDashboardSvo(periodo, signal),
    [periodo],
  )

  const carregarAtividades = useCallback(
    (signal: AbortSignal) => consultarAtividadesSvo(signal),
    [],
  )

  const indicadores = useRemoteData<DashboardOperacionalSvo | null>(
    carregarIndicadores,
    null,
  )
  const atividades = useRemoteData<AtividadesRecentesSvo | null>(
    carregarAtividades,
    null,
  )

  const dados = !indicadores.loading
    && !indicadores.error
    && indicadores.data?.periodo === periodo
    ? indicadores.data
    : null

  function selecionar(valor: PeriodoDashboardSvo) {
    setPeriodo(valor)

    const query = new URLSearchParams(window.location.search)
    query.set('periodo', valor)
    window.history.replaceState(null, '', window.location.pathname + '?' + query)
  }

  return (
    <>
      <header className="cabecalho-pagina">
        <div>
          <h1>Dashboard SVO</h1>
          <p>Visão geral dos atendimentos</p>
        </div>

        <div className="svo-dashboard__comandos">
          <div
            className="periodo"
            role="group"
            aria-label="Período dos indicadores"
          >
            {Object.entries(periodos).map(([valor, nome]) => (
              <button
                type="button"
                key={valor}
                aria-pressed={periodo === valor}
                className={periodo === valor ? 'periodo__botao periodo__botao--ativo' : 'periodo__botao'}
                onClick={() => selecionar(valor as PeriodoDashboardSvo)}
              >
                {nome}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="btn btn--primario"
            onClick={novaSolicitacao}
          >
            <span>+</span> Nova Solicitação
          </button>
        </div>
      </header>

      {indicadores.loading && (
        <p className="gestor-carregando" role="status">Carregando indicadores…</p>
      )}

      {indicadores.error && (
        <div className="gestor-aviso">
          <p role="alert">
            Indicadores indisponíveis. {indicadores.error}
          </p>
          <button type="button" onClick={indicadores.retry}>
            Tentar indicadores novamente
          </button>
        </div>
      )}

      <div className="cards-kpis">
        {cards.map(card => (
          <article className="card-kpi" key={card.chave}>
            <div className="card-kpi__topo">
              <span>{card.nome}</span>
              <span className={`card-kpi__icone card-kpi__icone--${card.chave === 'aguardandoTriagem' ? 'amarelo' : card.chave === 'confirmadasSvo' ? 'verde' : 'azul'}`} aria-hidden="true">
                <Icone nome={card.icone} />
              </span>
            </div>
            <strong aria-hidden={!dados || undefined}>
              {dados ? dados.indicadores[card.chave] : '—'}
            </strong>
            <small title={dados ? card.nota : undefined}>
              {dados
                ? card.nota
                : indicadores.loading
                  ? 'Carregando indicador'
                  : 'Indicador indisponível'}
            </small>
            {'ancora' in card
              ? <a href={card.ancora}>{card.acao} →</a>
              : <Link para={card.url}>{card.acao} →</Link>}
          </article>
        ))}
      </div>

      <div className="dashboard-modulos svo-dashboard__grade">
        <GraficoAtendimentos
          dados={dados?.visaoGeral ?? null}
          periodo={periodos[periodo]}
          carregando={indicadores.loading}
        />
        <AtividadeRecente
          dados={!atividades.loading && !atividades.error ? atividades.data : null}
          carregando={atividades.loading}
          erro={atividades.error}
          tentar={atividades.retry}
        />
      </div>

      {children}
    </>
  )
}
