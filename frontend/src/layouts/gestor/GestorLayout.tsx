import { useSidebar } from '../../shared/components/useSidebar'
import { MarcaInstitucional } from '../../shared/components/MarcaInstitucional'
import { Sininho } from '../../features/notificacoes/Sininho'
import { Suspense, useRef } from 'react'
import type { ReactNode } from 'react'
import { navegar, useCaminho } from '../../app/routes/router'
import { ROTAS } from '../../app/routes/rotas'
import { sair } from '../../shared/services/auth.service'
import type { UsuarioSessao } from '../../shared/services/auth.service'
import { Perfil } from '../../pages/gerente/Perfil'
import './GestorLayout.css'
import { IconeGestor as Icone, type NomeIcone } from '../../shared/components/IconeGestor'


// rota: tela já desenvolvida (os demais itens ainda não navegam)
const itensMenu: { nome: string; icone: NomeIcone; rota?: string }[] = [
  { nome: 'Dashboard', icone: 'dashboard', rota: ROTAS.dashboardGestor },
  { nome: 'Solicitações', icone: 'solicitacoes', rota: ROTAS.solicitacoesGestor },
  { nome: 'Calendário', icone: 'calendario', rota: ROTAS.calendarioGestor },
  { nome: 'Veículos', icone: 'veiculos', rota: ROTAS.veiculosGestor },
  { nome: 'Motoristas', icone: 'motoristas', rota: ROTAS.motoristasGestor },
  { nome: 'Documentos', icone: 'documentos', rota: ROTAS.documentosGestor },
  { nome: 'Abastecimentos', icone: 'abastecimentos', rota: ROTAS.abastecimentosGestor },
  { nome: 'Manutenções', icone: 'manutencao', rota: ROTAS.manutencoesGestor },
  { nome: 'Fornecedores', icone: 'fornecedores', rota: ROTAS.fornecedoresGestor },
  { nome: 'Relatórios', icone: 'relatorios', rota: ROTAS.relatoriosGestor },
  { nome: 'Notificações', icone: 'notificacoes', rota: ROTAS.notificacoes },
]



function iniciais(nome: string): string {
  return nome.split(' ').map((parte) => parte[0]).slice(0, 2).join('').toUpperCase()
}

/* ---------- Layout ---------- */
export function GestorLayout({ children, usuario: sessao }: { children: ReactNode; usuario: UsuarioSessao }) {
  const perfilRef = useRef<HTMLDialogElement>(null)
  const nome = sessao.nome ?? sessao.email ?? 'Usuário'
  const usuario = {
    nome,
    cargo: sessao.perfil === 'ADM' ? 'Administrador' : sessao.perfil === 'MOTORISTA' ? 'Motorista' : sessao.perfil === 'ATENDENTE_SVO' ? 'Atendente SVO' : 'Gestor de Frota',
    iniciais: iniciais(nome),
  }
  // Menu aberto por padrão no computador e fechado no celular
  const { menuAberto, setMenuAberto, menuMovel } = useSidebar()

  // Item ativo segue somente a URL, inclusive em detalhes, edição e relatórios.
  const caminho = useCaminho()
  const itemAtivo =
    caminho === '/svo' ? 'SVO' :
    [...itensMenu]
      .sort((a, b) => (b.rota?.length ?? 0) - (a.rota?.length ?? 0))
      .find((item) => item.rota && (caminho === item.rota || caminho.startsWith(item.rota + '/')))
      ?.nome ?? 'Página não encontrada'

  return (
    <div className={`${menuAberto ? 'shell shell--gestor shell--aberto' : 'shell shell--gestor'}${itemAtivo === 'Motoristas' ? ' shell--motoristas' : ''}`}>
      {/* ===== Menu lateral ===== */}
      <aside id="menu-gestor" className="menu" inert={menuMovel && !menuAberto}>
        <div className="menu__marca">
          <MarcaInstitucional />
          <div>
            <strong>Gestão de Frotas</strong>
            <small>Central de Transporte</small>
          </div>
        </div>

        <nav className="menu__nav">
  <p className="menu__grupo">Operação</p>

  {sessao.perfil === 'ATENDENTE_SVO' && <button type="button"
    className={caminho === '/svo' ? 'menu__item menu__item--ativo' : 'menu__item'}
    onClick={()=>navegar('/svo')}><Icone nome="svo" /> SVO</button>}

  {itensMenu.filter(item => sessao.perfil === 'MOTORISTA' || sessao.perfil === 'ATENDENTE_SVO' ? item.rota === ROTAS.notificacoes : true).map((item) => (
    <button
      key={item.nome}
      title={item.nome}
      aria-label={item.nome}
      aria-current={item.nome === itemAtivo ? 'page' : undefined}
      disabled={!item.rota}
      type="button"
      className={
        item.nome === itemAtivo
          ? 'menu__item menu__item--ativo'
          : 'menu__item'
      }
      onClick={() => {
        if (item.rota) {
          navegar(item.rota)
          if (menuMovel) setMenuAberto(false)
        }
      }}
    >
      <Icone nome={item.icone} />
      <span className="menu__rotulo">{item.nome}</span>
    </button>
  ))}
</nav>


        <div className="menu__usuario">
          <span className="avatar">{usuario.iniciais}</span>
          <div>
            <strong>{usuario.nome}</strong>
            <small>{usuario.cargo}</small>
          </div>
        </div>
      </aside>

      <button type="button" className="shell__fundo" aria-label="Fechar menu" tabIndex={-1} onClick={() => setMenuAberto(false)} />

      {/* ===== Cabeçalho + conteúdo ===== */}
      <div className="shell__principal">
        <header className="cabecalho">
          <button
            type="button"
            className="botao-icone"
            aria-label={menuAberto ? 'Retrair menu' : 'Expandir menu'}
            aria-expanded={menuAberto}
            aria-controls="menu-gestor"
            onClick={() => setMenuAberto(!menuAberto)}
          >
            <Icone nome="menu" />
          </button>

          <p className="cabecalho__caminho">
            Gestão de Frotas / <strong>{itemAtivo}</strong>
          </p>

          <div className="cabecalho__direita">
            <Sininho />

            <button type="button" className="cabecalho__usuario" aria-label="Meu perfil" onClick={() => perfilRef.current?.showModal()} disabled={!['ADM', 'GESTOR_FROTA'].includes(sessao.perfil)}>
              <span className="avatar">{usuario.iniciais}</span>
              <span className="cabecalho__usuario-texto">
                <strong>{usuario.nome}</strong>
                <small>{usuario.cargo}</small>
              </span>
              <Icone nome="seta" tamanho={16} />
            </button>
            <button
              type="button"
              className="botao-icone"
              aria-label="Sair"
              title="Sair"
              onClick={() => {
                sair()
                navegar(ROTAS.login, true)
              }}
            >
              <Icone nome="sair" />
            </button>
          </div>
        </header>

        <div className="faixa" />

        <main className="conteudo">
          <Suspense fallback={<p role="status">Carregando página…</p>}>
            {children}
          </Suspense>
        </main>
      </div>
      <dialog ref={perfilRef} className="perfil-modal" aria-labelledby="perfil-titulo">
        <Perfil usuario={sessao} />
        <button type="button" className="perfil-modal__fechar" onClick={() => perfilRef.current?.close()}>Fechar</button>
      </dialog>
    </div>
  )
}
