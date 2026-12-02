import { useCallback, useEffect, useRef, useState } from "react";
import type { DetalheOrdemSvo, OcupacaoSvo, RecursosDisponiveisSvo } from "../../shared/types/svo";
import { useRemoteData } from '../../shared/api/useRemoteData';
import { Icone } from '../../shared/components/Icone';
import { ApiError } from '../../shared/api/errors';
import { consultarOcupacaoSvo, consultarOrdemSvo, consultarSolicitacaoSvo } from '../../shared/services/svo.service';
import { dataCivilSvo, estadosOrdem, nomeStatusSvo } from './apresentacaoSvo';
import { Consulta, DadosOrdem } from './ConsultaOrdemSvo';
import { Painel } from './PreviewPainel';
import './PreviewSvo.css';
import "./PrepararDespachoModal.css";

type PrepararDespachoModalProps = {
  ordemId: string;
  ordemApiId: string;
  motoristas: RecursosDisponiveisSvo['motoristas'];
  veiculos: RecursosDisponiveisSvo['veiculos'];
  carregandoRecursos: boolean;
  erroRecursos: string;
  onAtualizarRecursos: () => void;
  onFechar: () => void;
  onConfirmar: (
    motoristaId: number,
    veiculoId: number,
  ) => void | Promise<void>;
};

/** Aguarda o despacho e mantém a seleção aberta quando a API informa conflito ou falha. */
export function PrepararDespachoModal({
  ordemId,
  ordemApiId,
  motoristas,
  veiculos,
  carregandoRecursos,
  erroRecursos,
  onAtualizarRecursos,
  onFechar,
  onConfirmar,
}: PrepararDespachoModalProps) {
  const [motoristaId, setMotoristaId] = useState("");
  const [veiculoId, setVeiculoId] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState("");
  const envio = useRef(false);
  const focoPrincipal = useRef(false);
  const ativa = useRef(false);
  const modal = useRef<HTMLDialogElement>(null);
  const titulo = useRef<HTMLHeadingElement>(null);
  const carregarOrdem = useCallback((signal:AbortSignal)=>consultarOrdemSvo(ordemApiId,signal),[ordemApiId]);
  const ordem = useRemoteData<DetalheOrdemSvo | null>(carregarOrdem,null);
  const solicitacaoId = !ordem.loading && !ordem.error ? ordem.data?.solicitacaoId : undefined;
  const carregarAtendimento = useCallback((signal: AbortSignal) => (
    solicitacaoId ? consultarSolicitacaoSvo(solicitacaoId, signal) : Promise.resolve(null)
  ), [solicitacaoId]);
  const atendimento = useRemoteData(carregarAtendimento, null);
  const carregarOcupacao = useCallback((signal:AbortSignal)=>veiculoId ? consultarOcupacaoSvo(veiculoId,signal) : Promise.resolve(null),[veiculoId]);
  const ocupacao = useRemoteData<OcupacaoSvo | null>(carregarOcupacao,null);
  const quantidade = ordem.data?.quantidadeCorpos;
  const ordemValida = !ordem.loading && !ordem.error && ordem.data?.status==='PENDENTE_ALOCACAO'
    && ordem.data.statusTriagem==='CONFIRMADA_SVO' && quantidade!=null && quantidade>=1 && quantidade<=4;
  const motorista = motoristas.find(m => m.id === motoristaId);
  const selecionado = veiculos.find(v => v.id === veiculoId);
  const atual = !ocupacao.loading && !ocupacao.error && ocupacao.data?.id===veiculoId ? ocupacao.data : null;
  const idsValidos = [ordemApiId,motoristaId,veiculoId].every(id=>Number.isSafeInteger(Number(id))&&Number(id)>0);
  const podeConfirmar = !carregandoRecursos && !erroRecursos && ordemValida && idsValidos
    && motorista && selecionado?.disponivel
    && selecionado.ocupacao + (quantidade ?? 0) <= selecionado.capacidade
    && atual?.disponivel && atual.ocupacao + (quantidade ?? 0) <= atual.capacidade;
  useEffect(()=>{
    ativa.current=true;
    const anterior=document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const elemento = modal.current;
    elemento?.showModal();
    titulo.current?.focus();
    return ()=>{
      ativa.current=false;
      elemento?.close();
      requestAnimationFrame(()=>{
        const foco = document.activeElement;
        if (foco && foco !== document.body && foco !== elemento && !elemento?.contains(foco)) return;
        if(!focoPrincipal.current && anterior?.isConnected && !anterior.matches(':disabled')) anterior.focus();
        else document.querySelector<HTMLElement>('main')?.focus();
      });
    };
  },[]);

  function atualizar() {
    onAtualizarRecursos();ocupacao.retry();ordem.retry();
  }

  async function handleConfirmar() {
    if (!podeConfirmar || envio.current) {
      return;
    }

    envio.current=true;
    focoPrincipal.current=true;
    // O controle acionado será desabilitado; preserve o foco dentro do diálogo nativo.
    titulo.current?.focus();
    setErro("");
    setEnviando(true);

    try {
      await onConfirmar(
        Number(motoristaId),
        Number(veiculoId),
      );
    } catch (error) {
      focoPrincipal.current=false;
      if(!ativa.current)return;
      if(error instanceof ApiError && [404,409].includes(error.status)) {
        ocupacao.retry();ordem.retry();
      }
      setErro(
        error instanceof Error
          ? `${error instanceof ApiError && error.status ? `Erro ${error.status}: ` : ''}${error.message}`
          : "Não foi possível realizar o despacho.",
      );
    } finally {
      envio.current=false;
      if(ativa.current)setEnviando(false);
    }
  }

  return (
    <dialog ref={modal} className="svo-modal__fundo" aria-labelledby="svo-modal-titulo"
      onCancel={event=>{event.preventDefault();if(!envio.current)onFechar();}}
      onKeyDown={event=>{
        if(event.key!=='Tab') return;
        if(envio.current){event.preventDefault();titulo.current?.focus();return;}
        const itens=Array.from(modal.current?.querySelectorAll<HTMLElement>('button:not(:disabled), a[href]') ?? [])
          .filter(item=>item.getClientRects().length>0);
        const primeiro=itens[0], ultimo=itens.at(-1);
        if(event.shiftKey && (document.activeElement===primeiro || document.activeElement===titulo.current)) {
          event.preventDefault();ultimo?.focus();
        } else if(!event.shiftKey && document.activeElement===ultimo) {
          event.preventDefault();primeiro?.focus();
        }
      }}>
      <div
        className="svo-modal"
      >
        <header className="svo-modal__cabecalho">
          <div>
            <div className="svo-modal__titulo">
              <h2 id="svo-modal-titulo" ref={titulo} tabIndex={-1}>
                Preparar despacho
              </h2>
              {!ordem.loading && !ordem.error && ordem.data?.status && (
                <span className="svo-modal__estado" data-estado={ordem.data.status}>
                  {nomeStatusSvo(ordem.data.status, estadosOrdem)}
                </span>
              )}
            </div>
            <p>Atribua um motorista e um veículo à ordem #{ordemId}.</p>
          </div>

          <button
            type="button"
            className="svo-modal__fechar"
            onClick={onFechar}
            disabled={enviando}
            aria-label="Fechar"
          >
            <Icone nome="fechar" tamanho={20} />
          </button>
        </header>

        <div className="svo-modal__conteudo">
          <div className="svo-modal__etapas">
            <Painel titulo="1. Resumo da ordem de coleta">
              {ordem.loading && <p role="status">Consultando ordem…</p>}
              {ordem.error && <p role="alert">{ordem.error}</p>}
              {!ordem.loading && !ordem.error && ordem.data && <>
                <div className="svo-modal__ordem-dados">
                  <DadosOrdem campos={{
                    Ordem: ordem.data.codigo,
                    Protocolo: ordem.data.solicitacaoCodigo,
                    'Quantidade de corpos': quantidade ?? null,
                    Endereço: ordem.data.enderecoRemocao,
                  }} />
                </div>
                <div className="svo-modal__atendimento">
                  <Consulta remoto={atendimento}>
                    {registro => registro.id === solicitacaoId && <DadosOrdem campos={{
                      Solicitante: [registro.solicitanteNome, registro.solicitanteTelefone].filter(Boolean).join(' · '),
                      Canal: registro.canalAtendimento === 'TELEFONE' ? 'Telefone' : registro.canalAtendimento,
                      Recebimento: dataCivilSvo(registro.criadoEm),
                      'Triagem registrada em': dataCivilSvo(registro.triadoEm),
                      'Observações da triagem': registro.triagemObservacoes,
                    }} />}
                  </Consulta>
                </div>
                {!ordemValida && <p role="alert">Esta ordem não permite despacho. Consulte a situação e a quantidade registradas.</p>}
              </>}
            </Painel>

            <Painel titulo="2. Selecionar motorista">
              {carregandoRecursos && <p role="status">Consultando recursos elegíveis…</p>}
              {erroRecursos && <p role="alert">{erroRecursos}</p>}
              {!carregandoRecursos && !erroRecursos && <>
                {motoristas.length ? <fieldset className="svo-modal__opcoes" aria-label="Motorista" disabled={enviando || !ordemValida}>
                  {motoristas.map(item => <label key={item.id}>
                    <input type="radio" name="svo-motorista" value={item.id}
                      checked={motoristaId === item.id} onChange={() => setMotoristaId(item.id)} />
                    <span className="svo-modal__recurso">
                      <Icone nome="motoristas" tamanho={16} />
                      <span>{item.nome}</span>
                    </span>
                  </label>)}
                </fieldset> : <p>Nenhum motorista elegível retornado pelo servidor.</p>}
              </>}
              <button className="svo-atalho" type="button" disabled={enviando || carregandoRecursos} onClick={atualizar}>
                Atualizar disponibilidade
              </button>
            </Painel>

            <Painel titulo="3. Selecionar veículo">
              {!carregandoRecursos && !erroRecursos && <>
                {veiculos.length ? <fieldset className="svo-modal__opcoes" aria-label="Veículo" disabled={enviando || !ordemValida}>
                  {veiculos.map(veiculo => {
                    const semVaga = veiculo.ocupacao + (quantidade ?? 0) > veiculo.capacidade;
                    return <label key={veiculo.id}>
                      <input type="radio" name="svo-veiculo" value={veiculo.id}
                        checked={veiculoId === veiculo.id}
                        disabled={!veiculo.disponivel || veiculo.ocupacao >= veiculo.capacidade || semVaga}
                        onChange={() => setVeiculoId(veiculo.id)} />
                      <span className="svo-modal__recurso">
                        <Icone nome="veiculos" tamanho={18} />
                        <span>{veiculo.modelo}<small>{veiculo.placa} · {veiculo.ocupacao}/{veiculo.capacidade}
                          {!veiculo.disponivel ? ' · Indisponível' : semVaga ? ' · Sem capacidade para esta ordem' : ''}
                        </small></span>
                      </span>
                    </label>;
                  })}
                </fieldset> : <p>Nenhuma S10 elegível retornada pelo servidor.</p>}
              </>}
              {veiculoId && ocupacao.loading && <p role="status">Consultando ocupação…</p>}
              {veiculoId && ocupacao.error && <p role="alert">{ocupacao.error}</p>}
              {atual && <div>
                <p>Ocupação atual: {atual.ocupacao}/{atual.capacidade}</p>
                {(!atual.disponivel || atual.ocupacao + (quantidade ?? 0) > atual.capacidade) &&
                  <p role="alert">Veículo indisponível ou sem capacidade para esta ordem.</p>}
              </div>}
            </Painel>
          </div>

          <div className="svo-modal__resumo">
            <Painel titulo="4. Confirmar despacho">
              <DadosOrdem campos={{
                Ordem: ordem.data?.codigo ?? '#' + ordemId,
                Protocolo: ordem.data?.solicitacaoCodigo ?? null,
                Endereço: ordem.data?.enderecoRemocao ?? null,
                Motorista: motorista?.nome ?? 'Não selecionado',
                Veículo: selecionado ? selecionado.modelo + ' · ' + selecionado.placa : 'Não selecionado',
              }} />
              {erro && <p className="svo-modal__erro" role="alert">{erro}</p>}
              {enviando && <p role="status">Confirmando despacho...</p>}
              <footer className="svo-modal__acoes">
                <button type="button" className="svo-modal__confirmar" onClick={handleConfirmar} disabled={enviando || !podeConfirmar}>
                  {enviando ? 'Confirmando...' : 'Confirmar despacho'}
                </button>
                <button type="button" className="svo-modal__cancelar" onClick={onFechar} disabled={enviando}>
                  Cancelar
                </button>
              </footer>
            </Painel>
          </div>
        </div>
      </div>
    </dialog>
  );
}
