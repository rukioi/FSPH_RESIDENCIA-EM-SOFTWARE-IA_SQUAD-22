import { randomUUID } from 'node:crypto';
import type postgres from 'postgres';
import type { EventoAtividade } from '../auditoria/auditoria.service.js';
import { inserirNotificacao, inserirAtribuicaoViagem } from './notificacoes.repository.js';

const avisosSolicitacaoSvo = {
  solicitacao_registrada: { titulo: 'Nova solicitação SVO aguardando triagem', categoria: 'atencao' },
  solicitacao_confirmada: { titulo: 'Solicitação SVO confirmada', categoria: 'sucesso' },
  triagem_confirmada_svo: { titulo: 'Triagem confirmada · ordem de coleta gerada', categoria: 'sucesso' },
  triagem_encaminhada_iml: { titulo: 'Triagem encaminhada ao IML', categoria: 'informacao' },
} as const;

const avisosOrdemSvo = {
  ordem_despachada: { titulo: 'Ordem de coleta despachada', categoria: 'informacao' },
  ordem_iniciada: { titulo: 'Execução da ordem de coleta iniciada', categoria: 'informacao' },
  ordem_transporte: { titulo: 'Ordem de coleta em transporte', categoria: 'informacao' },
  ordem_concluida: { titulo: 'Ordem de coleta concluída', categoria: 'sucesso' },
  ordem_cancelada: { titulo: 'Ordem de coleta cancelada', categoria: 'atencao' },
} as const;

async function notificarAtendentesSvo(tx: postgres.TransactionSql, evento: EventoAtividade) {
  const { operacao, recursoId } = evento;
  const solicitacao = Object.hasOwn(avisosSolicitacaoSvo, operacao)
    ? avisosSolicitacaoSvo[operacao as keyof typeof avisosSolicitacaoSvo]
    : null;
  const ordem = Object.hasOwn(avisosOrdemSvo, operacao)
    ? avisosOrdemSvo[operacao as keyof typeof avisosOrdemSvo]
    : null;
  const aviso = solicitacao ?? ordem;
  if (!aviso) return;

  const idSolicitacao = solicitacao ? tx`${recursoId}::bigint` : tx`(
    SELECT solicitacao_obito_id FROM public.ordem_coleta WHERE id = ${recursoId}
  )`;

  const atendentes = await tx<{ id: string }[]>`
    SELECT u.id::text AS id
    FROM public.solicitacao_obito s
    JOIN public.usuario u ON u.id IN (s.atendente_id, s.triado_por_id)
    WHERE s.id = ${idSolicitacao} AND u.ativo = true AND u.perfil = 'ATENDENTE_SVO'`;

  await inserirNotificacao(
    tx, atendentes.map(atendente => atendente.id), `svo:${operacao}:${recursoId}`,
    aviso.titulo, solicitacao ? `Solicitação #SVO-${recursoId}` : `Ordem de coleta #OC-${recursoId}`,
    aviso.categoria,
  );
}

/** Notifica destinatários dos eventos reais na mesma transação, sem dados sensíveis do SVO. */
export async function notificarAtividades(tx: postgres.TransactionSql, eventos: EventoAtividade[]) {
  for (const evento of eventos) {
    if (evento.operacao.startsWith('solicitacao_viagem_')) {
      const [pedido] = await tx`SELECT s.codigo,s.solicitante_id::text,m.usuario_id::text AS motorista,v.id::text AS viagem
        FROM public.solicitacao_viagem s LEFT JOIN public.motorista m ON m.id=s.motorista_id
        LEFT JOIN public.viagem v ON v.solicitacao_id=s.id WHERE s.id=${evento.recursoId}`;
      if (!pedido) continue;
      const gestao = await tx`SELECT id::text FROM public.usuario WHERE ativo=true AND perfil IN ('ADM','GESTOR_FROTA')`;
      const titulos: Record<string,string> = {
        solicitacao_viagem_criada:'Nova solicitação aguardando análise', solicitacao_viagem_editada:'Solicitação atualizada para análise',
        solicitacao_viagem_aprovada:'Solicitação aprovada', solicitacao_viagem_reprovada:'Solicitação recusada',
        solicitacao_viagem_agendada:'Viagem agendada', solicitacao_viagem_reagendada:'Viagem reagendada',
      };
      const titulo = titulos[evento.operacao];
      if (!titulo) continue;
      const atribuicao = ['solicitacao_viagem_agendada','solicitacao_viagem_reagendada'].includes(evento.operacao);
      const usuarios = new Set(gestao.map(u=>String(u.id)));
      if (pedido.solicitante_id) usuarios.add(pedido.solicitante_id);
      let novaAtribuicao=false;
      if (atribuicao && pedido.viagem && pedido.motorista) novaAtribuicao=await inserirAtribuicaoViagem(tx,pedido.viagem);
      if (atribuicao && pedido.motorista && !pedido.viagem) usuarios.add(pedido.motorista);
      // Preserva o aviso de mudança de reserva quando já existe atribuição;
      // repetições idênticas não geram uma nova mudança.
      if (evento.operacao==='solicitacao_viagem_reagendada' && evento.houveAlteracao!==false && pedido.motorista && pedido.viagem && !novaAtribuicao && !usuarios.has(pedido.motorista)) {
        await inserirNotificacao(tx,[pedido.motorista],randomUUID(),titulo,`Solicitação #${pedido.codigo}`,'sucesso');
      }
      await inserirNotificacao(tx,[...usuarios],randomUUID(),titulo,`Solicitação #${pedido.codigo}`,
        evento.operacao === 'solicitacao_viagem_reprovada' ? 'atencao' : atribuicao || evento.operacao === 'solicitacao_viagem_aprovada' ? 'sucesso' : 'informacao');
    }
    if (['ordem_despachada','ordem_cancelada'].includes(evento.operacao)) {
      const [ordem] = await tx`SELECT m.usuario_id::text FROM public.ordem_coleta o JOIN public.motorista m ON m.id=o.motorista_id WHERE o.id=${evento.recursoId}`;
      if (ordem?.usuario_id) await inserirNotificacao(tx,[ordem.usuario_id],randomUUID(),
        evento.operacao === 'ordem_despachada' ? 'Nova demanda atribuída a você' : 'Demanda cancelada',
        `Ordem de coleta #OC-${evento.recursoId}`, 'informacao');
    }
    await notificarAtendentesSvo(tx, evento);
  }
}
