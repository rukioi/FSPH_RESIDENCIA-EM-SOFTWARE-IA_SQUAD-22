import { useCallback, useState } from 'react';
import { Link } from '../../app/routes/router';
import { ROTAS, rotaOrdemSvo, rotaSolicitacaoSvo, rotaTriagemSvo } from '../../app/routes/rotas';
import { useRemoteData } from '../../shared/api/useRemoteData';
import { Icone } from '../../shared/components/Icone';
import { ApiError } from '../../shared/api/errors';
import { historicoSvo } from '../../shared/services/svo-ordens.service';
import {
  consultarOrdemSvo,
  consultarSolicitacaoSvo,
  consultarRecursosDisponiveisSvo,
  despacharOrdemSvo,
} from '../../shared/services/svo.service';
import { ComandoColeta, Consulta, DadosOrdem } from './ConsultaOrdemSvo';
import { PrepararDespachoModal } from './PrepararDespachoModal';
import { Painel } from './PreviewPainel';
import './PreviewSvo.css';
import './DetalhesSvo.css';
import { dataCivilSvo, nomeStatusSvo, estadosOrdem, estadosTriagem } from './apresentacaoSvo';

function Historico({ id, tipo }: { id: string; tipo: 'ordem' | 'solicitacao' }) {
  const [pagina, setPagina] = useState(1);
  const load = useCallback(
    (signal: AbortSignal) => historicoSvo(tipo, id, pagina, signal),
    [tipo, id, pagina],
  );
  const remoto = useRemoteData(load, null);
  const meta = remoto.data?.meta;
  const totalPaginas = meta ? Math.ceil(meta.total / meta.limit) : 1;
  const podePaginar = !remoto.loading && !remoto.error && meta?.page === pagina;
  function mudarPagina(destino: number) {
    if (podePaginar && destino >= 1 && destino <= totalPaginas) setPagina(destino);
  }

  return (
    <Painel titulo="Histórico">
      <Consulta remoto={remoto}>
        {({ data }) => data.length ? (
          <ol className="svo-historico">
            {data.map((evento) => (
              <li key={evento.id}>
                <strong>{evento.descricao}</strong>
                <p>
                  <time dateTime={evento.dataHora ?? undefined}>{dataCivilSvo(evento.dataHora)}</time> ·{' '}
                  {evento.usuarioNome ??
                    (evento.usuarioId ? '#' + evento.usuarioId : 'Responsável não informado')}
                </p>
              </li>
            ))}
          </ol>
        ) : (
          <p>Nenhum evento registrado.</p>
        )}
      </Consulta>
      {meta && totalPaginas > 1 && (
        <nav aria-label="Paginação do histórico" className="svo-acoes svo-historico__paginacao">
          <button type="button" aria-disabled={!podePaginar || pagina === 1} onClick={() => mudarPagina(pagina - 1)}>
            Página anterior
          </button>
          <span aria-live="polite">Página {meta.page} de {totalPaginas}</span>
          <button type="button" aria-disabled={!podePaginar || pagina >= totalPaginas} onClick={() => mudarPagina(pagina + 1)}>
            Próxima página
          </button>
        </nav>
      )}
    </Painel>
  );
}

/** Histórico completo da ocorrência, incluindo IML e ocorrências ainda sem ordem. */
export function DetalheSolicitacao({ id }: { id: string }) {
  const load = useCallback((signal: AbortSignal) => consultarSolicitacaoSvo(id, signal), [id]);
  const remoto = useRemoteData(load, null);
  const solicitacao = !remoto.loading && !remoto.error ? remoto.data : null;
  return (
    <div className="svo-pagina svo-detalhe-pagina">
      <header className="svo-titulo">
        <div>
          <div className="svo-detalhe__titulo">
            <h1>{solicitacao?.codigo ?? 'Detalhe da solicitação'}</h1>
            {solicitacao && <span className="svo-detalhe__status" data-estado={solicitacao.statusTriagem}>
              {nomeStatusSvo(solicitacao.statusTriagem, estadosTriagem)}
            </span>}
          </div>
          {solicitacao && <p>Detalhes da solicitação</p>}
        </div>
        <div className="svo-acoes">
          <Link className="svo-atalho" para={ROTAS.svoSolicitacoes}>
            <span className="svo-detalhe__voltar"><Icone nome="seta" tamanho={16} /></span>
            Voltar às solicitações
          </Link>
          {solicitacao?.ordemColeta && solicitacao.statusTriagem === 'CONFIRMADA_SVO' && (
            <Link className="svo-atalho" para={rotaOrdemSvo(solicitacao.ordemColeta.id)}>
              Abrir ordem {solicitacao.ordemColeta.codigo}
            </Link>
          )}
        </div>
      </header>
      <Consulta remoto={remoto}>
        {(s) => (
          <div className="svo-detalhe">
            <div className="svo-detalhe__paineis svo-detalhe__paineis--solicitacao">
              <Painel titulo="Dados do atendimento">
                <DadosOrdem
                  campos={{
                    Canal: s.canalAtendimento,
                    Recebimento: dataCivilSvo(s.criadoEm),
                    Contato: [s.solicitanteNome, s.solicitanteTelefone].filter(Boolean).join(' · '),
                  }}
                />
              </Painel>
              <Painel titulo="Local da ocorrência">
                <DadosOrdem campos={{
                  'Local do falecimento': s.localFalecimento,
                  'Endereço de remoção': s.enderecoRemocao,
                  Referência: s.pontoReferencia,
                }} />
              </Painel>
              <Painel titulo="Informações registradas">
                <DadosOrdem campos={{
                  'Informações da ligação': s.observacoesMedicas,
                  'Observações da triagem': s.triagemObservacoes,
                  'Data da decisão': dataCivilSvo(s.triadoEm),
                }} />
                <div className="svo-acoes">
                  <Link className="svo-atalho" para={rotaTriagemSvo(id)}>
                    {s.statusTriagem === 'AGUARDANDO_TRIAGEM' ? 'Realizar triagem' : 'Consultar triagem'}
                  </Link>
                </div>
                {!s.ordemColeta && (
                  <p>
                    {s.statusTriagem === 'ENCAMINHADA_IML'
                      ? 'Encaminhada ao IML, sem ordem de coleta SVO.'
                      : 'Sem ordem vinculada.'}
                  </p>
                )}
              </Painel>
            </div>
            <Historico key={id} tipo="solicitacao" id={id} />
          </div>
        )}
      </Consulta>
    </div>
  );
}

function DespachoDoDetalhe({
  id,
  codigo,
  fechar,
  confirmado,
  reconsultarOrdem,
}: {
  id: string;
  codigo: string;
  fechar: () => void;
  confirmado: (mensagem: string) => void;
  reconsultarOrdem: () => void;
}) {
  const recursos = useRemoteData(consultarRecursosDisponiveisSvo, null);
  async function despachar(motorista: number, veiculo: number) {
    try {
      await despacharOrdemSvo(id, motorista, veiculo);
    } catch (erro) {
      if (erro instanceof ApiError && [404, 409].includes(erro.status)) {
        recursos.retry();
        reconsultarOrdem();
      }
      throw erro;
    }
    let mensagem = 'Despacho confirmado pelo servidor.';
    try {
      await consultarRecursosDisponiveisSvo();
    } catch {
      mensagem += ' A atualização dos recursos falhou. Consulte a disponibilidade novamente.';
    }
    confirmado(mensagem);
  }
  return (
    <PrepararDespachoModal
      ordemApiId={id}
      ordemId={codigo.replace(/^#/, '')}
      motoristas={recursos.data?.motoristas ?? []}
      veiculos={recursos.data?.veiculos ?? []}
      erroRecursos={recursos.error}
      carregandoRecursos={recursos.loading}
      onAtualizarRecursos={recursos.retry}
      onConfirmar={despachar}
      onFechar={fechar}
    />
  );
}

/** Detalhe do atendente. O fluxo exclusivo do motorista usa a consulta vinculada à sessão. */
export function DetalheOrdem({ id }: { id: string }) {
  const load = useCallback((signal: AbortSignal) => consultarOrdemSvo(id, signal), [id]);
  const remoto = useRemoteData(load, null);
  const ordem = !remoto.loading && !remoto.error ? remoto.data : null;
  const podePreparar = ordem?.status === 'PENDENTE_ALOCACAO' && ordem.statusTriagem === 'CONFIRMADA_SVO'
    && ordem.quantidadeCorpos !== null && ordem.quantidadeCorpos >= 1 && ordem.quantidadeCorpos <= 4;
  const [despacho, setDespacho] = useState(false);
  const [aviso, setAviso] = useState({ mensagem: '', erro: false });
  function atualizar(mensagem: string, erro: boolean) {
    setAviso({ mensagem, erro });
    setDespacho(false);
    remoto.retry();
  }
  return (
    <div className="svo-pagina svo-detalhe-pagina">
      <header className="svo-titulo">
        <div>
          <div className="svo-detalhe__titulo">
            <h1>{ordem ? 'Ordem de coleta ' + ordem.codigo : 'Detalhe da ordem'}</h1>
            {ordem && <span className="svo-detalhe__status" data-estado={ordem.status}>
              {nomeStatusSvo(ordem.status, estadosOrdem)}
            </span>}
          </div>
          {ordem && <p>Dados da ordem e histórico registrado.</p>}
        </div>
        <div className="svo-acoes">
          <Link className="svo-atalho" para={ROTAS.svoOrdens}>
            <span className="svo-detalhe__voltar"><Icone nome="seta" tamanho={16} /></span>
            Voltar às ordens
          </Link>
          {podePreparar && (
            <button type="button" className="svo-detalhe__preparar" onClick={() => setDespacho(true)}>
              Preparar despacho
            </button>
          )}
        </div>
      </header>
      {aviso.mensagem && <p role={aviso.erro ? 'alert' : 'status'}>{aviso.mensagem}</p>}
      {ordem && (
        <div className="svo-detalhe__vinculo">
          <span className="svo-detalhe__protocolo">
            <Icone nome="solicitacoes" tamanho={16} />
            <span>Solicitação vinculada: <strong>{ordem.solicitacaoCodigo}</strong></span>
          </span>
          <Link className="svo-atalho" para={rotaSolicitacaoSvo(ordem.solicitacaoId)}
            ariaLabel={'Abrir solicitação ' + ordem.solicitacaoCodigo}>
            Abrir solicitação
          </Link>
        </div>
      )}
      <Consulta remoto={remoto}>
        {(o) => (
          <div className="svo-detalhe">
            <div className="svo-detalhe__paineis">
              <Painel titulo="Dados da ordem">
                <DadosOrdem
                  campos={{
                    'Endereço de remoção': o.enderecoRemocao,
                    'Quantidade de corpos': o.quantidadeCorpos,
                    Início: dataCivilSvo(o.dataInicio),
                    Término: dataCivilSvo(o.dataFim),
                    'Km inicial': o.kmInicial,
                    'Km final': o.kmFinal,
                  }}
                />
              </Painel>
              <Painel titulo="Informações do atendimento">
                <DadosOrdem campos={{ Triagem: nomeStatusSvo(o.statusTriagem, estadosTriagem) }} />
              </Painel>
              <Painel titulo="Despacho">
                <DadosOrdem campos={{
                  Motorista: o.motoristaId && '#' + o.motoristaId,
                  Veículo: o.veiculoId && '#' + o.veiculoId,
                }} />
                <div className="svo-acoes">
                  {o.status && ['PENDENTE_ALOCACAO', 'EM_DESLOCAMENTO', 'EM_TRANSPORTE'].includes(o.status) && (
                    <ComandoColeta id={id} tipo="cancelar" aoTerminar={atualizar} />
                  )}
                </div>
              </Painel>
            </div>
            <Historico key={id} tipo="ordem" id={id} />
          </div>
        )}
      </Consulta>
      {despacho && remoto.data && (
        <DespachoDoDetalhe
          id={id}
          codigo={remoto.data.codigo}
          fechar={() => setDespacho(false)}
          confirmado={(mensagem) => atualizar(mensagem, false)}
          reconsultarOrdem={remoto.retry}
        />
      )}
    </div>
  );
}
