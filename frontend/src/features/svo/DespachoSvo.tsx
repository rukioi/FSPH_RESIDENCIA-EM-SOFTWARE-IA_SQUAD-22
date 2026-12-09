

import { useCallback, useMemo, useRef, useState } from 'react';
import { Link, navegar } from '../../app/routes/router';
import { ROTAS, rotaOrdemSvo } from '../../app/routes/rotas';
import { ApiError } from '../../shared/api/errors';
import { useRemoteData } from '../../shared/api/useRemoteData';
import { Icone } from '../../shared/components/Icone';
import { Paginacao, usePaginacao } from '../../shared/components/Paginacao';
import { buscarMotoristas, type MotoristaDto } from '../../shared/services/motoristas.service';
import {
  consultarOcupacaoSvo,
  consultarOrdemSvo,
  consultarRecursosDisponiveisSvo,
  consultarSolicitacaoSvo,
  despacharOrdemSvo,
} from '../../shared/services/svo.service';
import type { DetalheOrdemSvo, OcupacaoSvo } from '../../shared/types/svo';
import { dataCivilSvo, estadosOrdem, nomeStatusSvo } from './apresentacaoSvo';
import { Consulta, DadosOrdem } from './ConsultaOrdemSvo';
import { Painel } from './PreviewPainel';
import './PreviewSvo.css';
import './DetalhesSvo.css';
import './DespachoSvo.css';

type SituacaoRecurso = 'disponivel' | 'alerta' | 'perigo' | 'neutro';

type OpcaoMotorista = {
  id: string;
  nome: string;
  cnh: string | null;
  elegivel: boolean;
  situacao: SituacaoRecurso;
  rotulo: string;
};

/** Data civil de hoje no fuso usado pelo backend para validar CNH. */
function hojeMaceio(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Maceio',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

/** O contrato serializa DATE como ISO; apenas a parte civil é considerada. */
function dataCivil(valor: string | null | undefined): string | null {
  const partes = valor ? /^(\d{4}-\d{2}-\d{2})/.exec(valor) : null;
  return partes ? partes[1] : null;
}

function textoCnh(motorista: MotoristaDto): string {
  const validade = dataCivil(motorista.validade_cnh);
  const categoria = motorista.categoria_cnh ? `CNH ${motorista.categoria_cnh}` : 'CNH';
  return validade ? `${categoria} · válida até ${dataCivilSvo(validade)}` : `${categoria} · validade não informada`;
}

/**
 * Combina a frota consultada com os candidatos elegíveis do backend.
 * Só o endpoint de recursos decide quem pode ser selecionado.
 */
function montarMotoristas(
  elegiveis: { id: string; nome: string }[],
  frota: MotoristaDto[] | null,
): OpcaoMotorista[] {
  const idsElegiveis = new Set(elegiveis.map(item => item.id));
  const hoje = hojeMaceio();
  const opcoes: OpcaoMotorista[] = [];
  const vistos = new Set<string>();

  for (const motorista of frota ?? []) {
    const id = String(motorista.id);
    vistos.add(id);
    const elegivel = idsElegiveis.has(id);
    const validade = dataCivil(motorista.validade_cnh);
    const vencida = !elegivel && validade !== null && validade < hoje;
    opcoes.push({
      id,
      nome: motorista.nome,
      cnh: textoCnh(motorista),
      elegivel,
      situacao: elegivel ? 'disponivel' : vencida ? 'perigo' : 'neutro',
      rotulo: elegivel ? 'Disponível' : vencida ? 'CNH vencida' : 'Indisponível para despacho',
    });
  }

  for (const item of elegiveis) {
    if (vistos.has(item.id)) continue;
    opcoes.push({ id: item.id, nome: item.nome, cnh: null, elegivel: true, situacao: 'disponivel', rotulo: 'Disponível' });
  }

  return opcoes.sort((a, b) => Number(b.elegivel) - Number(a.elegivel) || a.nome.localeCompare(b.nome, 'pt-BR'));
}

function nomeCanal(canal: string | null): string | null {
  return canal === 'TELEFONE' ? 'Telefone' : canal;
}

/** Página "Preparar despacho": a API decide elegibilidade, capacidade e confirmação. */
export function DespachoSvo({ id }: { id: string }) {
  const [motoristaId, setMotoristaId] = useState('');
  const [veiculoId, setVeiculoId] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState('');
  const [confirmado, setConfirmado] = useState(false);
  const envio = useRef(false);
  const avisoSucesso = useRef<HTMLHeadingElement>(null);

  const carregarOrdem = useCallback((signal: AbortSignal) => consultarOrdemSvo(id, signal), [id]);
  const ordem = useRemoteData<DetalheOrdemSvo | null>(carregarOrdem, null);
  const ordemAtual = !ordem.loading && !ordem.error ? ordem.data : null;

  const solicitacaoId = ordemAtual?.solicitacaoId;
  const carregarAtendimento = useCallback(
    (signal: AbortSignal) => (solicitacaoId ? consultarSolicitacaoSvo(solicitacaoId, signal) : Promise.resolve(null)),
    [solicitacaoId],
  );
  const atendimento = useRemoteData(carregarAtendimento, null);

  const recursos = useRemoteData(consultarRecursosDisponiveisSvo, null);
  const frota = useRemoteData<MotoristaDto[] | null>(buscarMotoristas, null);

  const carregarOcupacao = useCallback(
    (signal: AbortSignal) => (veiculoId ? consultarOcupacaoSvo(veiculoId, signal) : Promise.resolve(null)),
    [veiculoId],
  );
  const ocupacao = useRemoteData<OcupacaoSvo | null>(carregarOcupacao, null);

  const recursosAtuais = !recursos.loading && !recursos.error ? recursos.data : null;
  const frotaAtual = !frota.loading && !frota.error ? frota.data : null;
  const motoristas = useMemo(
    () => (recursosAtuais ? montarMotoristas(recursosAtuais.motoristas, frotaAtual) : []),
    [recursosAtuais, frotaAtual],
  );
  const paginaMotoristas = usePaginacao(motoristas, 4);
  const veiculos = recursosAtuais?.veiculos ?? [];

  const quantidade = ordemAtual?.quantidadeCorpos ?? null;
  const ordemValida = ordemAtual?.status === 'PENDENTE_ALOCACAO'
    && ordemAtual.statusTriagem === 'CONFIRMADA_SVO'
    && quantidade !== null && quantidade >= 1 && quantidade <= 4;

  const motorista = motoristas.find(item => item.id === motoristaId && item.elegivel);
  const veiculo = veiculos.find(item => item.id === veiculoId);
  const atual = !ocupacao.loading && !ocupacao.error && ocupacao.data?.id === veiculoId ? ocupacao.data : null;
  const idsValidos = [id, motoristaId, veiculoId].every(valor => Number.isSafeInteger(Number(valor)) && Number(valor) > 0);
  const cabeNaOrdem = (ocupado: number, capacidade: number) => ocupado + (quantidade ?? 0) <= capacidade;
  const podeConfirmar = !confirmado && !!recursosAtuais && ordemValida && idsValidos
    && !!motorista && !!veiculo?.disponivel && cabeNaOrdem(veiculo.ocupacao, veiculo.capacidade)
    && !!atual?.disponivel && cabeNaOrdem(atual.ocupacao, atual.capacidade);

  function atualizarDisponibilidade() {
    recursos.retry();
    frota.retry();
    ocupacao.retry();
    ordem.retry();
  }

  async function confirmar() {
    if (!podeConfirmar || envio.current) return;
    envio.current = true;
    setErro('');
    setEnviando(true);
    try {
      await despacharOrdemSvo(id, Number(motoristaId), Number(veiculoId));
      setConfirmado(true);
      ordem.retry();
      recursos.retry();
      requestAnimationFrame(() => avisoSucesso.current?.focus());
    } catch (error) {
      if (error instanceof ApiError && [404, 409].includes(error.status)) {
        recursos.retry();
        ocupacao.retry();
        ordem.retry();
      }
      setErro(
        error instanceof Error
          ? `${error instanceof ApiError && error.status ? `Erro ${error.status}: ` : ''}${error.message}`
          : 'Não foi possível realizar o despacho.',
      );
    } finally {
      envio.current = false;
      setEnviando(false);
    }
  }

  const bloqueado = enviando || confirmado || !ordemValida;

  return (
    <div className="svo-pagina svo-detalhe-pagina svo-despachar">
      <header className="svo-titulo">
        <div>
          <div className="svo-detalhe__titulo">
            <h1>Preparar despacho — SVO</h1>
            {ordemAtual?.status && (
              <span className="svo-detalhe__status" data-estado={ordemAtual.status}>
                {nomeStatusSvo(ordemAtual.status, estadosOrdem)}
              </span>
            )}
          </div>
          <p>Atribua um motorista e um veículo da frota à ordem de coleta.</p>
        </div>
        <div className="svo-acoes">
          <Link className="svo-atalho" para={rotaOrdemSvo(id)}>
            <span className="svo-detalhe__voltar"><Icone nome="seta" tamanho={16} /></span>
            Voltar à ordem
          </Link>
        </div>
      </header>

      {confirmado && (
        <section className="svo-despachar__sucesso" aria-labelledby="svo-despachar-sucesso">
          <h2 id="svo-despachar-sucesso" ref={avisoSucesso} tabIndex={-1}>Despacho confirmado</h2>
          <p role="status">
            O servidor confirmou o despacho de {ordemAtual?.codigo ?? 'esta ordem'} para {motorista?.nome ?? 'o motorista selecionado'}
            {veiculo ? ` com ${veiculo.modelo} · ${veiculo.placa}` : ''}.
          </p>
          <div className="svo-acoes">
            <Link className="svo-atalho svo-atalho--primario" para={rotaOrdemSvo(id)}>Abrir ordem</Link>
            <Link className="svo-atalho" para={ROTAS.svoDashboard}>Voltar ao dashboard</Link>
          </div>
        </section>
      )}

      <div className="svo-despachar__grade">
        <div className="svo-despachar__etapas">
          <Painel titulo="1. Resumo da ordem de coleta">
            <Consulta remoto={ordem}>
              {o => (
                <>
                  <DadosOrdem className="svo-despachar__resumo" campos={{
                    Ordem: o.codigo,
                    Protocolo: o.solicitacaoCodigo,
                    'Quantidade de corpos': o.quantidadeCorpos,
                    Status: nomeStatusSvo(o.status, estadosOrdem),
                    'Local da ocorrência': o.enderecoRemocao,
                  }} />
                  <div className="svo-despachar__atendimento">
                    <Consulta remoto={atendimento}>
                      {registro => registro.id === o.solicitacaoId && (
                        <DadosOrdem campos={{
                          Solicitante: [registro.solicitanteNome, registro.solicitanteTelefone].filter(Boolean).join(' · ') || null,
                          Canal: nomeCanal(registro.canalAtendimento),
                          'Data/hora': dataCivilSvo(registro.criadoEm),
                          'Informações da validação': registro.triagemObservacoes,
                        }} />
                      )}
                    </Consulta>
                  </div>
                  {!ordemValida && !confirmado && (
                    <p role="alert">Esta ordem não permite despacho. Consulte a situação e a quantidade registradas.</p>
                  )}
                </>
              )}
            </Consulta>
          </Painel>

          <section className="svo-painel" aria-labelledby="svo-despachar-motorista">
            <div className="svo-despachar__cabecalho-painel">
              <h2 id="svo-despachar-motorista">2. Selecionar motorista</h2>
              <p>Motoristas da frota. Somente os liberados pelo servidor para despacho podem ser selecionados.</p>
            </div>
            <div className="svo-painel__corpo">
              {recursos.loading && <p role="status">Consultando motoristas elegíveis…</p>}
              {recursos.error && (
                <div className="svo-acoes">
                  <p role="alert">{recursos.error}</p>
                  <button type="button" onClick={recursos.retry}>Tentar novamente</button>
                </div>
              )}
              {recursosAtuais && frota.error && (
                <p className="svo-aviso" role="status">
                  Não foi possível consultar a frota completa. Exibindo apenas os motoristas elegíveis.
                </p>
              )}
              {recursosAtuais && (motoristas.length ? (
                <>
                  <fieldset className="svo-despachar__opcoes" disabled={bloqueado}>
                    <legend className="svo-despachar__oculto">Motorista</legend>
                    {paginaMotoristas.visiveis.map(item => (
                      <label key={item.id} className="svo-despachar__opcao" data-situacao={item.situacao}>
                        <input
                          type="radio"
                          name="svo-despachar-motorista"
                          value={item.id}
                          checked={motoristaId === item.id}
                          disabled={!item.elegivel}
                          onChange={() => setMotoristaId(item.id)}
                        />
                        <span className="svo-despachar__nome">
                          <Icone nome="motoristas" tamanho={16} />
                          {item.nome}
                        </span>
                        {item.cnh && <small>{item.cnh}</small>}
                        <span className="svo-despachar__etiqueta" data-situacao={item.situacao}>{item.rotulo}</span>
                      </label>
                    ))}
                  </fieldset>
                  {paginaMotoristas.totalPaginas > 1 && (
                    <Paginacao
                      pagina={paginaMotoristas.pagina}
                      totalPaginas={paginaMotoristas.totalPaginas}
                      de={paginaMotoristas.de}
                      ate={paginaMotoristas.ate}
                      total={paginaMotoristas.total}
                      rotulo="motoristas"
                      aoMudar={paginaMotoristas.setPagina}
                    />
                  )}
                </>
              ) : <p>Nenhum motorista retornado pelo servidor.</p>)}
            </div>
          </section>

          <section className="svo-painel" aria-labelledby="svo-despachar-veiculo">
            <div className="svo-despachar__cabecalho-painel">
              <h2 id="svo-despachar-veiculo">3. Selecionar veículo</h2>
              <p>Veículos autorizados para SVO. Indisponíveis ou sem capacidade para esta ordem não podem ser selecionados.</p>
            </div>
            <div className="svo-painel__corpo">
              {recursos.loading && <p role="status">Consultando veículos…</p>}
              {recursosAtuais && (veiculos.length ? (
                <fieldset className="svo-despachar__opcoes" disabled={bloqueado}>
                  <legend className="svo-despachar__oculto">Veículo</legend>
                  {veiculos.map(item => {
                    const semVaga = !cabeNaOrdem(item.ocupacao, item.capacidade);
                    const situacao: SituacaoRecurso = !item.disponivel ? 'neutro' : semVaga ? 'alerta' : 'disponivel';
                    const rotulo = !item.disponivel ? 'Indisponível para despacho'
                      : semVaga ? 'Sem capacidade para esta ordem' : 'Disponível';
                    return (
                      <label key={item.id} className="svo-despachar__opcao" data-situacao={situacao}>
                        <input
                          type="radio"
                          name="svo-despachar-veiculo"
                          value={item.id}
                          checked={veiculoId === item.id}
                          disabled={situacao !== 'disponivel'}
                          onChange={() => setVeiculoId(item.id)}
                        />
                        <span className="svo-despachar__nome">
                          <Icone nome="veiculos" tamanho={16} />
                          {item.modelo}
                        </span>
                        <small>{item.placa} · Ocupação {item.ocupacao}/{item.capacidade}</small>
                        <span className="svo-despachar__etiqueta" data-situacao={situacao}>{rotulo}</span>
                      </label>
                    );
                  })}
                </fieldset>
              ) : <p>Nenhum veículo SVO retornado pelo servidor.</p>)}
              {veiculoId && ocupacao.loading && <p role="status">Consultando ocupação…</p>}
              {veiculoId && ocupacao.error && <p role="alert">{ocupacao.error}</p>}
              {atual && (!atual.disponivel || !cabeNaOrdem(atual.ocupacao, atual.capacidade)) && (
                <p role="alert">Veículo indisponível ou sem capacidade para esta ordem.</p>
              )}
            </div>
          </section>
        </div>

        <aside className="svo-despachar__lateral">
          <Painel titulo="4. Confirmar despacho">
            <DadosOrdem campos={{
              Ordem: ordemAtual?.codigo ?? null,
              Protocolo: ordemAtual?.solicitacaoCodigo ?? null,
              Endereço: ordemAtual?.enderecoRemocao ?? null,
              Motorista: motorista?.nome ?? 'Não selecionado',
              Veículo: veiculo ? `${veiculo.modelo} · ${veiculo.placa}` : 'Não selecionado',
              'Ocupação atual': atual ? `${atual.ocupacao}/${atual.capacidade}` : null,
            }} />
            {erro && <p className="svo-despachar__erro" role="alert">{erro}</p>}
            {enviando && <p role="status">Confirmando despacho…</p>}
            <div className="svo-despachar__acoes">
              <button type="button" className="svo-despachar__confirmar" onClick={confirmar} disabled={enviando || !podeConfirmar}>
                {enviando ? 'Confirmando…' : 'Confirmar despacho'}
              </button>
              <button type="button" className="svo-despachar__cancelar" onClick={() => navegar(rotaOrdemSvo(id))} disabled={enviando}>
                Cancelar
              </button>
              <button type="button" className="svo-despachar__atualizar" onClick={atualizarDisponibilidade} disabled={enviando || recursos.loading}>
                Atualizar disponibilidade
              </button>
            </div>
          </Painel>
        </aside>
      </div>
    </div>
  );
}

