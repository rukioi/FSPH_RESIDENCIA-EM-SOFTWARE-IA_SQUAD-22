import { useState } from 'react'
import { PREVIEW_SVO } from './preview'
import { Link } from '../../app/routes/router'
import '../dashboard/KpiCards.css'
import '../dashboard/Widgets.css'
import '../../pages/gerente/DashboardGestor.css'
import './DashboardSvo.css'

const indicadores = [
  { nome: 'Aguardando triagem', destino: PREVIEW_SVO.solicitacoes, icone: 'M5 3h14 M5 21h14 M7 3v4l5 5-5 5v4 M17 3v4l-5 5 5 5v4' },
  { nome: 'Confirmadas SVO', destino: PREVIEW_SVO.solicitacoes, icone: 'M12 2l8 3v6c0 5-4 9-8 11-4-2-8-6-8-11V5z M8 12l3 3 5-6' },
  { nome: 'Encaminhadas ao IML', destino: PREVIEW_SVO.solicitacoes, icone: 'M4 12h16 M14 6l6 6-6 6' },
  { nome: 'Aguardando despacho', destino: PREVIEW_SVO.ordens, icone: 'M5 3h14 M5 21h14 M7 3v4l5 5-5 5v4 M17 3v4l-5 5 5 5v4' },
  { nome: 'Ordens de coleta', destino: PREVIEW_SVO.ordens, icone: 'M8 4H5v17h14V4h-3 M9 3h6v3H9z M8 11h8 M8 15h8' },
  { nome: 'Prontas para iniciar', destino: PREVIEW_SVO.ordens, icone: 'M2 5h12v12H2z M14 9h4l4 5v3h-8 M5 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4 M18 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4' },
]

/** Mostra os períodos e destinos do painel sem gerar indicadores locais. */
export function DashboardPreview() {
  const [periodo, setPeriodo] = useState('Hoje')
  return <div className="gestor-dashboard svo-dashboard">
    <header className="cabecalho-pagina">
    <div><h1>Dashboard SVO</h1><p>Visão geral dos atendimentos</p></div>
    <div className="svo-dashboard__comandos">
      <div className="periodo" role="group" aria-label="Período">
        {['Hoje', '7 dias', '30 dias'].map(valor => <button type="button" key={valor}
          className={periodo === valor ? 'periodo__botao periodo__botao--ativo' : 'periodo__botao'}
          aria-pressed={periodo === valor} onClick={() => setPeriodo(valor)}>{valor}</button>)}
      </div>
      <Link para={PREVIEW_SVO.nova} className="btn btn--primario">+ Nova solicitação</Link>
    </div>
    </header>
    <p className="svo-aviso">Indicadores indisponíveis. A consulta por período depende da integração com o backend; selecionar um período nesta prévia não consulta dados.</p>
    <div className="cards-kpis svo-dashboard__kpis-previa">{indicadores.map(({ nome, destino, icone }) =>
      <article key={nome} className="card-kpi">
        <div className="card-kpi__topo"><span>{nome}</span>
          <span className="card-kpi__icone card-kpi__icone--azul"><svg width="20" height="20" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d={icone}/></svg></span>
        </div>
        <strong aria-hidden="true">—</strong><small>Dados indisponíveis no momento</small>
          <small>{nome === 'Aguardando triagem' ? 'Fila atual · independente do período'
            : nome === 'Aguardando despacho' || nome === 'Prontas para iniciar' ? 'Fila atual' : `Período: ${periodo}`}</small>
        {nome === 'Aguardando despacho' ? <a href="#svo-fila-despacho">Ver fila de despacho →</a>
          : nome === 'Ordens de coleta' ? <a href="#svo-ordens-recentes">Ver ordens →</a>
          : <Link para={destino}>{nome === 'Aguardando triagem' ? 'Ver fila' : destino === PREVIEW_SVO.ordens ? 'Ver ordens' : 'Ver solicitações'} →</Link>}
      </article>)}</div>
    <div className="dashboard-modulos svo-dashboard__grade">
      <section className="painel-operacional gestor-painel"><h2>Visão geral dos atendimentos</h2><small>{periodo}</small>
        <div className="gestor-distribuicao"><div className="gestor-donut svo-dashboard__donut-previa" aria-hidden="true"><div><strong>—</strong></div></div>
          <div><p>Dados indisponíveis no momento</p><small>Aguardando triagem · Confirmadas SVO · Encaminhadas ao IML</small></div></div>
        <Link para={PREVIEW_SVO.solicitacoes}>Ver solicitações →</Link>
      </section>
      <section className="painel-operacional gestor-painel"><h2>Atividade recente</h2><p>Histórico de atividades indisponível no momento.</p></section>
      <section id="svo-fila-despacho" tabIndex={-1} className="painel-operacional gestor-painel"><h2>Aguardando despacho</h2><p>Consulta de ordens indisponível.</p><Link para={PREVIEW_SVO.ordens}>Ver ordens de coleta</Link></section>
      <section id="svo-ordens-recentes" tabIndex={-1} className="painel-operacional gestor-painel"><h2>Ordens de coleta recentes</h2><p>Dados indisponíveis no momento.</p><Link para={PREVIEW_SVO.ordens}>Ver todas</Link></section>
    </div>
  </div>
}
