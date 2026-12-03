import { UsuariosTabela } from '../../features/usuarios/UsuariosTabela'
import './Configuracoes.css'

export function Configuracoes() {
  return (
    <div className="configuracoes">
      <div className="pagina__topo">
        <div>
          <h1 className="pagina__titulo">Configurações</h1>
          <p className="pagina__descricao">Gerencie as contas de usuários do sistema.</p>
        </div>
      </div>
      <UsuariosTabela />
    </div>
  )
}
