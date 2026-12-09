import { useSidebar } from '../../shared/components/useSidebar'
import { MarcaInstitucional } from '../../shared/components/MarcaInstitucional'
import { Sininho } from '../../features/notificacoes/Sininho'
import { Suspense, useEffect, useRef, useState } from 'react'
import type { PointerEvent, ReactNode } from 'react'
import { Icone } from '../../shared/components/Icone'
import type { NomeIcone } from '../../shared/components/Icone'
import { Link, navegar, useCaminho } from '../../app/routes/router'
import { ROTAS } from '../../app/routes/rotas'
import { sair as encerrarSessao } from '../../shared/services/auth.service'
import type { UsuarioSessao } from '../../shared/services/auth.service'
import './AdminLayout.css'
import { AcessoPerfil } from '../../pages/gerente/Perfil'

export type ItemMenuLayout = { nome: string; icone: NomeIcone; rota?: string; complemento?: ReactNode }
export type OpcoesNavegacao = {
  itens: ItemMenuLayout[]
  grupo?: string
  mostrarConfiguracoes?: boolean
  mostrarNotificacoes?: boolean
  mostrarSair?: boolean
  mostrarPerfil?: boolean
  cargo?: string
  caminhoAtivo?: string
  tituloRota?: (caminho: string, ativo?: string) => string
}

// Itens sem `rota` ainda não têm página nesta etapa.
const itensMenu: ItemMenuLayout[] = [
  { nome: 'Dashboard', icone: 'dashboard', rota: ROTAS.dashboard },
  { nome: 'Solicitações', icone: 'solicitacoes', rota: ROTAS.solicitacoesGestor },
  { nome: 'SVO', icone: 'svo', rota: ROTAS.svoAdmin },
  { nome: 'Calendário', icone: 'calendario', rota: ROTAS.calendarioGestor },
  { nome: 'Veículos', icone: 'veiculos', rota: ROTAS.veiculosGestor },
  { nome: 'Motoristas', icone: 'motoristas', rota: ROTAS.motoristasGestor },
  { nome: 'Documentos', icone: 'documentos', rota: ROTAS.documentosAdm },
  { nome: 'Abastecimentos', icone: 'abastecimentos', rota: ROTAS.abastecimentosGestor },
  { nome: 'Manutenções', icone: 'manutencao', rota: ROTAS.manutencoesAdm },
  { nome: 'Fornecedores', icone: 'fornecedores', rota: ROTAS.fornecedoresGestor },
  { nome: 'Relatórios', icone: 'relatorios', rota: ROTAS.relatoriosGestor },
  { nome: 'Auditoria', icone: 'auditoria', rota: ROTAS.auditoria },
  { nome: 'Notificações', icone: 'notificacoes', rota: ROTAS.notificacoes },
]
const itemConfiguracoes: ItemMenuLayout = {
  nome: 'Configurações',
  icone: 'configuracoes',
  rota: ROTAS.configuracoes,
}

const LIMITE_ARRASTE = 70

function iniciais(nome: string): string {
  return nome.split(' ').map((parte) => parte[0]).slice(0, 2).join('').toUpperCase()
}

function ItemDoMenu({ item, ativo, aoNavegar }: { item: ItemMenuLayout; ativo: boolean; aoNavegar: () => void }) {
  if (!item.rota) {
    return (
      <span className="menu__item menu__item--inativo" aria-disabled="true">
        <Icone nome={item.icone} />
        {item.nome}
      </span>
    )
  }
  return (
    <span onClick={aoNavegar}>
      <Link
        para={item.rota}
        className={ativo ? 'menu__item menu__item--ativo' : 'menu__item'}
        ariaCurrent={ativo}
        title={item.nome}
        ariaLabel={item.nome}
      >
        <Icone nome={item.icone} />
        <span className="menu__rotulo">{item.nome}</span>
        {item.complemento}
      </Link>
    </span>
  )
}

export function AdminLayout({ children, usuario: sessao, navegacao }: { children: ReactNode; usuario: UsuarioSessao; navegacao?: OpcoesNavegacao }) {
  const caminho = useCaminho()
  const nome = sessao.nome ?? sessao.email ?? 'Usuário'
  const usuario = {
    nome,
    cargo: navegacao?.cargo ?? (sessao.perfil === 'ADM' ? 'Administrador' : 'Gestor da Frota'),
    iniciais: iniciais(nome),
  }
  const { menuAberto, setMenuAberto, menuMovel } = useSidebar()
  const [deslocamento, setDeslocamento] = useState(0)
  const inicioArraste = useRef<number | null>(null)

  const menu = navegacao?.itens ?? itensMenu
  const configuracoes = navegacao?.mostrarConfiguracoes === false ? [] : [itemConfiguracoes]
  const todos = [...menu, ...configuracoes]
  // A rota mais específica mantém o item correto ativo em detalhes, edição e relatórios.
  const caminhoMenu = navegacao?.caminhoAtivo ?? caminho
  const itemAtivo = [...todos]
    .sort((a, b) => (b.rota?.length ?? 0) - (a.rota?.length ?? 0))
    .find((item) => item.rota && (caminhoMenu === item.rota || caminhoMenu.startsWith(item.rota + '/')))
    ?.nome

  // Esc fecha a gaveta no celular
  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && window.innerWidth <= 900) setMenuAberto(false)
    }
    window.addEventListener('keydown', tecla)
    return () => window.removeEventListener('keydown', tecla)
  }, [])

  function fecharNoCelular() {
    if (window.innerWidth <= 900) setMenuAberto(false)
  }

  // Arrastar o menu para a esquerda o esconde
  function iniciar(e: PointerEvent<HTMLElement>) {
    if (e.pointerType === 'mouse' && (e.target as HTMLElement).closest('a')) return
    inicioArraste.current = e.clientX
  }
  function mover(e: PointerEvent<HTMLElement>) {
    if (inicioArraste.current === null) return
    setDeslocamento(Math.min(0, e.clientX - inicioArraste.current))
  }
  function soltar() {
    if (inicioArraste.current === null) return
    if (deslocamento < -LIMITE_ARRASTE) setMenuAberto(false)
    inicioArraste.current = null
    setDeslocamento(0)
  }

  function sair() {
    encerrarSessao()
    navegar(ROTAS.login, true)
  }

  return (
    <div className={menuAberto ? 'shell shell--aberto' : 'shell'}>
      <aside
        id="menu-lateral"
        className={deslocamento ? 'menu menu--arrastando' : 'menu'}
        style={deslocamento ? { transform: `translateX(${deslocamento}px)` } : undefined}
        aria-label="Menu principal"
        inert={menuMovel && !menuAberto}
        onPointerDown={iniciar}
        onPointerMove={mover}
        onPointerUp={soltar}
        onPointerCancel={soltar}
        onPointerLeave={soltar}
      >
        <div className="menu__marca">
          <MarcaInstitucional />
          <div>
            <strong>Gestão de Frotas</strong>
            <small>Central de Transporte</small>
          </div>
        </div>

        <nav className="menu__nav">
          <p className="menu__grupo">{navegacao?.grupo ?? 'Administração'}</p>
          {menu.map((item) => (
            <ItemDoMenu key={item.nome} item={item} ativo={item.nome === itemAtivo} aoNavegar={fecharNoCelular} />
          ))}
        </nav>

        {configuracoes.length > 0 && <div className="menu__rodape">
          <ItemDoMenu
            item={itemConfiguracoes}
            ativo={itemAtivo === itemConfiguracoes.nome}
            aoNavegar={fecharNoCelular}
          />
        </div>}

        <div className="menu__usuario">
          <span className="avatar">{usuario.iniciais}</span>
          <div>
            <strong>{usuario.nome}</strong>
            <small>{usuario.cargo}</small>
          </div>
        </div>
      </aside>

      <button type="button" className="shell__fundo" aria-label="Fechar menu" tabIndex={-1} onClick={() => setMenuAberto(false)} />

      <div className="shell__principal">
        <header className="cabecalho">
          <button
            type="button"
            className="botao-icone"
            aria-label={menuAberto ? 'Recolher menu' : 'Expandir menu'}
            aria-expanded={menuAberto}
            aria-controls="menu-lateral"
            onClick={() => setMenuAberto(!menuAberto)}
          >
            <Icone nome="menu" />
          </button>

          <p className="cabecalho__caminho">
            Gestão de Frotas / <strong>{navegacao?.tituloRota?.(caminho, itemAtivo) ?? itemAtivo ?? 'Página não encontrada'}</strong>
          </p>

          <div className="cabecalho__direita">
            {navegacao?.mostrarNotificacoes !== false && <Sininho />}

            {navegacao?.mostrarPerfil !== false ? <AcessoPerfil usuario={sessao} cargo={usuario.cargo} /> : <div className="cabecalho__usuario">
              <span className="avatar">{usuario.iniciais}</span>
              <span className="cabecalho__usuario-texto">
                <strong>{usuario.nome}</strong>
                <small>{usuario.cargo}</small>
              </span>
            </div>}
            {navegacao?.mostrarSair !== false && <button type="button" className="botao-icone" aria-label="Sair" title="Sair" onClick={sair}>
              <Icone nome="sair" />
            </button>}
          </div>
        </header>

        <div className="faixa" />

        <main className="conteudo">
          <Suspense fallback={<p role="status">Carregando página…</p>}>
            {children}
          </Suspense>
        </main>
      </div>
    </div>
  )
}
