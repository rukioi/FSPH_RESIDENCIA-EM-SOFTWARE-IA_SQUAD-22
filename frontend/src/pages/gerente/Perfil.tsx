import { useId, useRef, type ReactNode } from 'react'
import { Icone } from '../../shared/components/Icone'
import type { UsuarioSessao } from '../../shared/services/auth.service'
import './Perfil.css'
import '../../shared/styles/cartao-identidade.css'

/** Exibe a identidade atual confirmada pela API de sessão. */
function Perfil({ usuario, cargo, tituloId }: {
  usuario: Pick<UsuarioSessao, 'nome' | 'email'>
  cargo: string
  tituloId: string
}) {
  const nome = usuario.nome || 'Usuário'
  const iniciais = nome.trim().split(/\s+/).slice(0, 2).map(parte => parte[0]).join('').toUpperCase()
  return (
    <section className="perfil-gestor">
      <div className="perfil-gestor__titulo"><h2 id={tituloId}>Meu perfil</h2><p>Informações da sua conta</p></div>
      <div className="cartao-identidade">
        <div className="cartao-identidade__principal">
          <span className="cartao-identidade__avatar" aria-hidden="true">{iniciais}</span>
          <h3>{nome}</h3>
          <p className="perfil-gestor__cargo">{cargo}</p>
        </div>
        <div className="cartao-identidade__conteudo">
          <dl className="perfil-gestor__dados">
            <div><dt>Nome</dt><dd>{usuario.nome || 'Não informado'}</dd></div>
            <div><dt>E-mail</dt><dd>{usuario.email || 'Não informado'}</dd></div>
            <div><dt>Perfil de acesso</dt><dd>{cargo}</dd></div>
          </dl>
        </div>
      </div>
    </section>
  )
}

/** Abre o resumo da conta com os dados da sessão atual. */
export function AcessoPerfil({ usuario, cargo, className = 'cabecalho__usuario', children }: {
  usuario: Pick<UsuarioSessao, 'nome' | 'email'>
  cargo: string
  className?: string
  children?: ReactNode
}) {
  const modal = useRef<HTMLDialogElement>(null)
  const id = useId()
  const nome = usuario.nome ?? usuario.email ?? 'Usuário'
  const iniciais = nome.trim().split(/\s+/).slice(0, 2).map(parte => parte[0]).join('').toUpperCase()

  return (
    <>
      <button type="button" className={className} aria-label="Meu perfil"
        aria-haspopup="dialog" aria-controls={id} onClick={() => modal.current?.showModal()}>
        {children ?? <>
          <span className="avatar" aria-hidden="true">{iniciais}</span>
          <span className="cabecalho__usuario-texto"><strong>{nome}</strong><small>{cargo}</small></span>
        </>}
        <Icone nome="seta" tamanho={16} />
      </button>
      <dialog ref={modal} id={id} className="perfil-modal" aria-labelledby={id + '-titulo'}>
        <Perfil usuario={usuario} cargo={cargo} tituloId={id + '-titulo'} />
        <button type="button" className="perfil-modal__fechar" onClick={() => modal.current?.close()}>Fechar</button>
      </dialog>
    </>
  )
}
