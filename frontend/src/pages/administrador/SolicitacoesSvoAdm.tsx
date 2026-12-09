import { useCallback, useState } from 'react'
import { Icone } from '../../shared/components/Icone'
import type { NomeIcone } from '../../shared/components/Icone'
import { useRemoteData } from '../../shared/api/useRemoteData'
import { consultarDashboardSvo, consultarSolicitacoesSvoAdm } from '../../shared/services/svo.service'
import type { FiltrosSolicitacoesSvoAdm, ListaSolicitacoesSvoAdm, PeriodoDashboardSvo } from '../../shared/types/svo'
import { dataCivilSvo, estadosTriagem, nomeStatusSvo } from '../../features/svo/apresentacaoSvo'
import '../../features/dashboard/KpiCards.css'
import '../../features/solicitacoes/solicitacoes.css'
import '../gerente/DashboardGestor.css'
import './SolicitacoesSvoAdm.css'

const periodos: Array<[PeriodoDashboardSvo, string]> = [['hoje', 'Hoje'], ['7d', '7 dias'], ['30d', '30 dias']]
const paginaInicial = () => {
  const valor = Number(new URLSearchParams(window.location.search).get('page') || '1')
  return Number.isSafeInteger(valor) && valor > 0 ? valor : 1
}
const filtrosDaUrl = (): FiltrosSolicitacoesSvoAdm => {
  const query = new URLSearchParams(window.location.search)
  const status = query.get('status')
  return {
    page: paginaInicial(),
    status: status && Object.hasOwn(estadosTriagem, status) ? status as FiltrosSolicitacoesSvoAdm['status'] : undefined,
    inicio: query.get('inicio') || undefined,
    fim: query.get('fim') || undefined,
    busca: query.get('busca') || undefined,
  }
}
function atualizarUrl(filtros: FiltrosSolicitacoesSvoAdm) {
  const query = new URLSearchParams()
  for (const [nome, valor] of Object.entries(filtros)) if (valor) query.set(nome, String(valor))
  const consulta = query.toString()
  window.history.replaceState(null, '', window.location.pathname + (consulta ? `?${consulta}` : ''))
}
function totalSolicitacoes(visao: NonNullable<Awaited<ReturnType<typeof consultarDashboardSvo>>>['visaoGeral']) {
  return visao.aguardandoTriagem + visao.confirmadasSvo + visao.encaminhadasIml + visao.semClassificacao
}
function badgeStatus(status: string | null) {
  if (status === 'AGUARDANDO_TRIAGEM') return 'badge badge--amarelo'
  if (status === 'CONFIRMADA_SVO') return 'badge badge--verde'
  if (status === 'ENCAMINHADA_IML') return 'badge badge--azul'
  return 'badge badge--cinza'
}

/** Consulta administrativa SVO: indicadores agregados e solicitações, sem ações de triagem. */
export function SolicitacoesSvoAdm() {
  const [periodo, setPeriodo] = useState<PeriodoDashboardSvo>('hoje')
  const [filtros, setFiltros] = useState(filtrosDaUrl)
  const [busca, setBusca] = useState(filtros.busca ?? '')
  const [inicio, setInicio] = useState(filtros.inicio ?? '')
  const [fim, setFim] = useState(filtros.fim ?? '')
  const [selecionada, setSelecionada] = useState<ListaSolicitacoesSvoAdm['data'][number] | null>(null)

  const carregarDashboard = useCallback((signal: AbortSignal) => consultarDashboardSvo(periodo, signal), [periodo])
  const dashboard = useRemoteData<Awaited<ReturnType<typeof consultarDashboardSvo>> | null>(carregarDashboard, null)
  const carregarLista = useCallback((signal: AbortSignal) => consultarSolicitacoesSvoAdm(filtros, signal), [filtros])
  const lista = useRemoteData<ListaSolicitacoesSvoAdm | null>(carregarLista, null)
  const dadosDashboard = dashboard.data?.periodo === periodo ? dashboard.data : null

  function aplicar(proximo: FiltrosSolicitacoesSvoAdm) {
    setFiltros(proximo)
    atualizarUrl(proximo)
  }

  const cards = dadosDashboard ? [
    { titulo: 'Solicitações registradas', valor: totalSolicitacoes(dadosDashboard.visaoGeral), nota: `No período · ${dadosDashboard.inicio} a ${dadosDashboard.fim}` },
    { titulo: 'Confirmadas como SVO', valor: dadosDashboard.indicadores.confirmadasSvo, nota: 'Após triagem no período' },
    { titulo: 'Encaminhadas para IML', valor: dadosDashboard.indicadores.encaminhadasIml, nota: 'Após triagem no período' },
    { titulo: 'Ordens de coleta', valor: dadosDashboard.indicadores.ordensColeta, nota: `${dadosDashboard.indicadores.aguardandoTriagem} aguardando triagem` },
  ] : []

  return <div className="svo-adm gestor-dashboard">
    <header className="pagina__topo">
      <div><h1 className="pagina__titulo">Solicitações SVO</h1><p className="pagina__descricao">Acompanhe os atendimentos registrados pelo SVO.</p></div>
      <div className="periodo" role="group" aria-label="Período dos indicadores">
        {periodos.map(([valor, rotulo]) => <button key={valor} type="button"
          className={periodo === valor ? 'periodo__botao periodo__botao--ativo' : 'periodo__botao'}
          aria-pressed={periodo === valor} onClick={() => setPeriodo(valor)}>{rotulo}</button>)}
      </div>
    </header>

    {dashboard.loading && !dadosDashboard && <p role="status">Carregando indicadores SVO…</p>}
    {dashboard.error && <div className="svo-adm__aviso" role="alert"><span>Não foi possível carregar os indicadores. {dashboard.error}</span><button type="button" onClick={dashboard.retry}>Tentar novamente</button></div>}
    {dadosDashboard && <section className="cards-kpis" aria-label="Indicadores SVO">
      {cards.map((card, index) => {
        const icones: NomeIcone[] = ['solicitacoes','calendario','documentos','auditoria']
        return <article className="card-kpi" key={card.titulo}>
        <div className="card-kpi__topo"><span>{card.titulo}</span><span className={`card-kpi__icone card-kpi__icone--${['amarelo','azul','verde','roxo'][index]}`} aria-hidden="true"><Icone nome={icones[index]} /></span></div>
        <strong>{card.valor}</strong><small>{card.nota}</small>
      </article>})}
    </section>}

    <section className="cartao svo-adm__painel">
      <div className="sol-cartao__topo"><h2>Solicitações registradas</h2></div>
      <form className="sol-filtros" onSubmit={event => {
        event.preventDefault()
        aplicar({ ...filtros, page: 1, busca: busca.trim().replace(/^#\s*/, '') || undefined, inicio: inicio || undefined, fim: fim || undefined })
      }}>
        <div className="campo sol-busca"><label htmlFor="svo-busca">Buscar</label><Icone nome="busca" tamanho={18}/><input id="svo-busca" value={busca} onChange={event => setBusca(event.target.value)} placeholder="Protocolo, solicitante ou local" /></div>
        <div className="campo"><label htmlFor="svo-data-inicio">Data inicial</label><input id="svo-data-inicio" type="date" value={inicio} onChange={event => setInicio(event.target.value)} /></div>
        <div className="campo"><label htmlFor="svo-data-fim">Data final</label><input id="svo-data-fim" type="date" value={fim} onChange={event => setFim(event.target.value)} /></div>
        <div className="campo"><label htmlFor="svo-status">Status</label><select id="svo-status" value={filtros.status ?? ''} onChange={event => aplicar({ ...filtros, page: 1, status: (event.target.value || undefined) as FiltrosSolicitacoesSvoAdm['status'] })}>
          <option value="">Todos os status</option>{Object.entries(estadosTriagem).map(([valor, rotulo]) => <option key={valor} value={valor}>{rotulo}</option>)}
        </select></div>
        <div className="svo-adm__acoes"><button className="btn btn--primario" type="submit">Aplicar filtros</button><button className="btn btn--secundario" type="button" onClick={() => { setBusca(''); setInicio(''); setFim(''); aplicar({ page: 1 }) }}>Limpar</button></div>
      </form>

      {lista.loading && !lista.data && <div className="sol-carregando" aria-busy="true" aria-label="Carregando solicitações"><span/><span/><span/></div>}
      {lista.error && <div className="vazio" role="alert"><strong>Não foi possível carregar as solicitações</strong><p>{lista.error}</p><button className="btn btn--secundario" type="button" onClick={lista.retry}>Tentar novamente</button></div>}
      {lista.data && <>
        <p className="sol-total">{lista.data.meta.total} solicitação(ões) registradas pelo SVO</p>
        <div className="sol-tabela-wrap" role="region" aria-label="Tabela de solicitações SVO" tabIndex={0}>
          <table className="sol-tabela"><caption className="sr-only">Solicitações registradas pelo SVO</caption>
            <thead><tr><th>Protocolo</th><th>Data/hora</th><th>Solicitante</th><th>Local da ocorrência</th><th>Status</th><th>Atendente</th><th>Ações</th></tr></thead>
            <tbody>{lista.data.data.map(item => <tr key={item.id}>
              <td className="sol-tabela__ticket">{item.protocolo}</td><td>{dataCivilSvo(item.criadoEm)}</td><td>{item.solicitanteNome}</td><td>{item.localFalecimento}</td>
              <td><span className={badgeStatus(item.statusTriagem)}>{nomeStatusSvo(item.statusTriagem, estadosTriagem)}</span></td>
              <td>{item.atendenteNome ?? 'Não informado'}</td><td><button className="sol-link" type="button" onClick={() => setSelecionada(item)}>Visualizar</button></td>
            </tr>)}
              {!lista.data.data.length && <tr><td colSpan={7}>Nenhuma solicitação encontrada com esses filtros.</td></tr>}
            </tbody>
          </table>
        </div>
        <nav className="paginacao" aria-label="Paginação das solicitações"><span>Página {lista.data.meta.page} · {lista.data.meta.total} solicitação(ões)</span>
          <div className="paginacao__botoes"><button className="btn btn--secundario" type="button" disabled={lista.data.meta.page <= 1} onClick={() => aplicar({ ...filtros, page: filtros.page - 1 })}>Anterior</button>
          <button className="btn btn--secundario" type="button" disabled={lista.data.meta.page * lista.data.meta.limit >= lista.data.meta.total} onClick={() => aplicar({ ...filtros, page: filtros.page + 1 })}>Próxima</button></div>
        </nav>
      </>}
    </section>

    {selecionada && <div className="svo-adm__overlay" onMouseDown={event => { if (event.target === event.currentTarget) setSelecionada(null) }}>
      <section className="svo-adm__detalhe" role="dialog" aria-modal="true" aria-labelledby="svo-adm-detalhe-titulo">
        <header><div><h2 id="svo-adm-detalhe-titulo">Solicitação {selecionada.protocolo}</h2><p>Consulta administrativa somente leitura</p></div><button className="btn btn--secundario" type="button" aria-label="Fechar" onClick={() => setSelecionada(null)}>×</button></header>
        <dl><div><dt>Data/hora</dt><dd>{dataCivilSvo(selecionada.criadoEm)}</dd></div><div><dt>Solicitante</dt><dd>{selecionada.solicitanteNome}</dd></div>
          <div><dt>Local da ocorrência</dt><dd>{selecionada.localFalecimento}</dd></div><div><dt>Atendente</dt><dd>{selecionada.atendenteNome ?? 'Não informado'}</dd></div>
          <div><dt>Status da triagem</dt><dd>{nomeStatusSvo(selecionada.statusTriagem, estadosTriagem)}</dd></div><div><dt>Status da ordem</dt><dd>{selecionada.statusOrdem?.replaceAll('_', ' ') ?? 'Sem ordem de coleta'}</dd></div></dl>
      </section>
    </div>}
  </div>
}
