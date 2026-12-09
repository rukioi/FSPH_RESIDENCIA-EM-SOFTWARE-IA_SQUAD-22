import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import { useCaminho } from '../../app/routes/router'
import { ROTAS, lerDetalheSvo } from '../../app/routes/rotas'
import { AdminLayout, type ItemMenuLayout } from '../administrador/AdminLayout'
import type { UsuarioSessao } from '../../shared/services/auth.service'
import { PREVIEW_SVO, telaPreviewSvo } from '../../features/svo/preview'
import { useNotificacoes } from '../../features/notificacoes/NotificacoesContext'
import './SvoLayout.css'

type SvoLayoutProps = { children: ReactNode; usuario?: UsuarioSessao }

function ContadorNotificacoesSvo() {
  const { data, error } = useNotificacoes()
  const total = data.meta.naoLidas
  if (error || total === 0) return null
  return <span className="selo" aria-hidden="true">{total > 99 ? '99+' : total}</span>
}

function tituloDaPagina(caminho: string): string {
  const preview = telaPreviewSvo(caminho)
  if (preview) {
    return {
      dashboard: 'Dashboard SVO',
      solicitacoes: 'Solicitações',
      nova: 'Nova Solicitação',
      triagem: 'Triagem',
      ordens: 'Ordens de Coleta',
      detalhe: 'Detalhe da ordem',
      despacho: 'Preparar despacho',
      equipe: 'Minhas Ordens',
      execucao: 'Execução da ordem',
    }[preview]
  }
  if (caminho === ROTAS.notificacoes) return 'Notificações'
  if (caminho === ROTAS.svoRelatorios) return 'Relatórios SVO'
  const detalhe = lerDetalheSvo(caminho)
  if (detalhe) {
    return {
      triagem: 'Triagem',
      solicitacao: 'Detalhe da solicitação',
      ordem: 'Detalhe da ordem',
      despacho: 'Preparar despacho',
      execucao: 'Execução da ordem',
    }[detalhe.tela]
  }
  if (caminho === ROTAS.svoNovaSolicitacao) return 'Nova Solicitação'
  if (caminho === ROTAS.svoSolicitacoes) return 'Solicitações'
  if (caminho === ROTAS.svoOrdens) return 'Ordens de Coleta'
  if (caminho === ROTAS.svoMinhasOrdens) return 'Minhas Ordens'
  return 'Dashboard SVO'
}

/** Mantém conteúdo e permissões SVO no shell compartilhado com ADM. */
export function SvoLayout({ children, usuario }: SvoLayoutProps) {
  const caminho = useCaminho()
  const conteudo = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (usuario) conteudo.current?.focus({ preventScroll: true })
  }, [caminho, usuario])
  const preview = telaPreviewSvo(caminho)
  const detalhe = lerDetalheSvo(caminho)
  const caminhoAtivo = preview === 'execucao' ? PREVIEW_SVO.equipe
    : detalhe?.tela === 'execucao' ? ROTAS.svoMinhasOrdens
      : caminho === ROTAS.svoRaiz ? ROTAS.svoDashboard : caminho
  const equipe = usuario?.perfil === 'MOTORISTA' || preview === 'equipe' || preview === 'execucao'
  const notificacoes = usuario?.perfil === 'ATENDENTE_SVO'

  const previewItems: ItemMenuLayout[] = [
    { nome: 'Dashboard SVO', icone: 'dashboard', rota: PREVIEW_SVO.dashboard },
    { nome: 'Solicitações', icone: 'solicitacoes', rota: PREVIEW_SVO.solicitacoes },
    { nome: 'Nova Solicitação', icone: 'documentos', rota: PREVIEW_SVO.nova },
    { nome: 'Ordens de Coleta', icone: 'solicitacoes', rota: PREVIEW_SVO.ordens },
    { nome: 'Notificações', icone: 'notificacoes' },
    { nome: 'Minhas Ordens', icone: 'solicitacoes', rota: PREVIEW_SVO.equipe },
  ]
  const itemsAtendente: ItemMenuLayout[] = [
    { nome: 'Dashboard SVO', icone: 'dashboard', rota: ROTAS.svoDashboard },
    { nome: 'Solicitações', icone: 'solicitacoes', rota: ROTAS.svoSolicitacoes },
    { nome: 'Nova Solicitação', icone: 'documentos', rota: ROTAS.svoNovaSolicitacao },
    { nome: 'Ordens de Coleta', icone: 'solicitacoes', rota: ROTAS.svoOrdens },
    { nome: 'Relatórios SVO', icone: 'relatorios', rota: ROTAS.svoRelatorios },
    { nome: 'Notificações', icone: 'notificacoes', rota: ROTAS.notificacoes, complemento: usuario ? <ContadorNotificacoesSvo /> : undefined },
  ]
  const itemsEquipe: ItemMenuLayout[] = [
    { nome: 'Minhas Ordens', icone: 'solicitacoes', rota: ROTAS.svoMinhasOrdens },
  ]
  const sessao = usuario ?? { id: '0', perfil: 'ATENDENTE_SVO', nome: 'Prévia de desenvolvimento' }

  return (
    <AdminLayout
      usuario={sessao}
      navegacao={{
        itens: preview ? previewItems : equipe ? itemsEquipe : itemsAtendente,
        grupo: equipe ? 'Equipe' : 'Atendimento SVO',
        mostrarConfiguracoes: false,
        mostrarNotificacoes: notificacoes,
        mostrarSair: Boolean(usuario),
        mostrarPerfil: Boolean(usuario),
        cargo: usuario ? equipe ? 'Motorista' : 'Atendente SVO' : 'Prévia de desenvolvimento',
        caminhoAtivo,
        tituloRota: rota => tituloDaPagina(rota),
      }}
    >
      <div ref={conteudo} tabIndex={-1} className="svo-content">{children}</div>
    </AdminLayout>
  )
}
