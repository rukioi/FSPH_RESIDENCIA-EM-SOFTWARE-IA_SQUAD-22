import { useCallback, useState, type ReactNode } from 'react'
import { Link } from '../../app/routes/router'
import { ROTAS, rotaTriagemSvo } from '../../app/routes/rotas'
import { useRemoteData } from '../../shared/api/useRemoteData'
import { consultarAtividadesSvo, consultarDashboardSvo } from '../../shared/services/svo.service'
import { Icone } from '../../shared/components/Icone'
import type { AtividadesRecentesSvo, DashboardOperacionalSvo, FilasOperacionaisSvo, PeriodoDashboardSvo } from '../../shared/types/svo'
import { GraficoAtendimentos } from './GraficoAtendimentos'
import { AtividadeRecente } from './AtividadeRecente'
import { dataCivilSvo } from './apresentacaoSvo'

const periodos: Record<PeriodoDashboardSvo,string>={hoje:'Hoje','7d':'7 dias','30d':'30 dias'}
const cards=[
  {chave:'aguardandoTriagem',icone:'calendario',nome:'Aguardando triagem',nota:'Fila atual, todas as datas',url:ROTAS.svoSolicitacoes+'?status=AGUARDANDO_TRIAGEM'},
  {chave:'confirmadasSvo',icone:'auditoria',nome:'Confirmadas SVO',nota:'Decisões no período',url:ROTAS.svoSolicitacoes+'?status=CONFIRMADA_SVO'},
  {chave:'encaminhadasIml',icone:'documentos',nome:'Encaminhadas ao IML',nota:'Decisões no período',url:ROTAS.svoSolicitacoes+'?status=ENCAMINHADA_IML'},
  {chave:'ordensColeta',icone:'solicitacoes',nome:'Ordens de coleta',nota:'Geradas por confirmação no período',url:ROTAS.svoOrdens},
] as const

/** Apresenta os indicadores operacionais e a fila de triagem atual. */
export function ResumoDashboardSvo({ revisao, atualizar, novaSolicitacao, filaTriagem, children }: {
  filaTriagem: FilasOperacionaisSvo['aguardandoTriagem'] | null;
  revisao: number; atualizar: () => void; novaSolicitacao: () => void; children: ReactNode;
}) {
  const [periodo,setPeriodo]=useState<PeriodoDashboardSvo>(()=>{
    const valor=typeof window==='undefined' ? null : new URLSearchParams(window.location.search).get('periodo')
    return valor && Object.hasOwn(periodos,valor) ? valor as PeriodoDashboardSvo : 'hoje'
  })
  const carregarIndicadores=useCallback((signal:AbortSignal)=>consultarDashboardSvo(periodo,signal),[periodo,revisao])
  const carregarAtividades=useCallback((signal:AbortSignal)=>consultarAtividadesSvo(signal),[revisao])
  const indicadores=useRemoteData<DashboardOperacionalSvo|null>(carregarIndicadores,null)
  const atividades=useRemoteData<AtividadesRecentesSvo|null>(carregarAtividades,null)
  const dados=!indicadores.loading && !indicadores.error && indicadores.data?.periodo===periodo ? indicadores.data : null
  function selecionar(valor:PeriodoDashboardSvo) {
    setPeriodo(valor)
    const query=new URLSearchParams(window.location.search);query.set('periodo',valor)
    window.history.replaceState(null,'',window.location.pathname+'?'+query)
  }
  return <>
    <header className="svo-dashboard__cabecalho">
      <div>
        <h1>Dashboard SVO</h1>
        <p>Visão geral dos atendimentos</p>
      </div>
      <div className="svo-dashboard__comandos">
        <div className="svo-dashboard__periodos" role="group" aria-label="Período dos indicadores">
          {Object.entries(periodos).map(([valor, nome]) =>
            <button type="button" key={valor} aria-pressed={periodo === valor} onClick={() => selecionar(valor as PeriodoDashboardSvo)}>{nome}</button>
          )}
        </div>
        <button type="button" className="svo-dashboard__nova-solicitacao" onClick={novaSolicitacao}><span>+</span> Nova Solicitação</button>
      </div>
    </header>
    {indicadores.loading && <p role="status">Carregando indicadores…</p>}
    {indicadores.error && <div className="svo-acoes"><p role="alert">Indicadores indisponíveis. {indicadores.error}</p><button onClick={indicadores.retry}>Tentar indicadores novamente</button></div>}
    <div className="svo-dashboard__kpis">{cards.map(card => (
      <Link className="svo-dashboard__card" key={card.chave} para={card.url}>
        <span className={'svo-dashboard__card-icone svo-dashboard__card-icone--' + card.chave}><Icone nome={card.icone} /></span>
        <div className="svo-dashboard__card-dados">
          <span>{card.nome}</span>
          <strong aria-hidden={!dados || undefined}>{dados ? dados.indicadores[card.chave] : '—'}</strong>
          <small title={dados ? card.nota : undefined}>{dados ? card.nota : indicadores.loading ? 'Carregando indicador' : 'Indicador indisponível'}</small>
        </div>
      </Link>
    ))}</div>
    <div className="svo-dashboard__resumo">
      <GraficoAtendimentos dados={dados?.visaoGeral ?? null} periodo={periodos[periodo]} carregando={indicadores.loading}/>
      <AtividadeRecente dados={!atividades.loading && !atividades.error ? atividades.data : null} carregando={atividades.loading} erro={atividades.error} tentar={atividades.retry}/>
    </div>
    {children}
    <section className="svo-dashboard__filas" aria-labelledby="svo-filas-titulo">
      <h2 id="svo-filas-titulo">Filas atuais</h2>
      {filaTriagem && <div>
        <h3>Aguardando triagem: {filaTriagem.total}</h3>
          {!filaTriagem.itens.length ? <p>Nenhuma solicitação aguardando triagem.</p> : <ul>{filaTriagem.itens.map(item=><li key={item.id}>
            <Link className="svo-atalho" para={rotaTriagemSvo(item.id)}>{item.codigo}</Link> <span>{dataCivilSvo(item.criadoEm)}</span>
          </li>)}</ul>}
          <Link className="svo-atalho" para={ROTAS.svoSolicitacoes+'?status=AGUARDANDO_TRIAGEM'}>Consultar fila de triagem</Link>
      </div>}
      <p className="svo-dashboard__periodo-descricao">{dados ? 'Período: ' + dataCivilSvo(dados.inicio) + ' a ' + dataCivilSvo(dados.fim) + '.' : 'Aguardando indicadores do servidor.'} As filas atuais não são limitadas pelo período.</p>
      <p>São exibidos até 10 itens por fila. Os totais vêm do servidor.</p>
      <button type="button" className="svo-dashboard__tentar-novamente" onClick={atualizar}>Atualizar dashboard</button>
    </section>
  </>
}
