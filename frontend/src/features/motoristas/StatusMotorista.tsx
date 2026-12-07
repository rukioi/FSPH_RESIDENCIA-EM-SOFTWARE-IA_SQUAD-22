

import { useCallback, useEffect, useRef } from 'react';
import type { MotoristaDto } from '../../shared/services/motoristas.service';
import {
  buscarEscalasMotorista, buscarImpedimentosMotorista, buscarTransicoesMotorista, editarMotorista,
} from '../../shared/services/motoristas.service';
import { useConsultaMotorista } from './useConsultaMotorista';

type Periodo = { inicio: string; fim: string | null; estado?: string; tipo?: string; situacao?: string };

/** Status possíveis, todos vindos da tela "Escalas e situação profissional". */
export type StatusEscala = 'INATIVO' | 'FOLGA' | 'AFASTADO' | 'FORA_DE_ESCALA' | 'DISPONIVEL';

/** Registro vigente (não cancelado) que cobre o instante informado. */
function cobre(p: Periodo, agora: number) {
  return p.estado !== 'CANCELADA'
    && new Date(p.inicio).getTime() <= agora
    && (p.fim === null || new Date(p.fim).getTime() > agora);
}

/** Ausência vigente que cobre o instante informado (registros cancelados não contam). */
export function ausenciaVigente(itens: readonly Periodo[], agora = Date.now()): Periodo | undefined {
  return itens.find(p => cobre(p, agora));
}

/**
 * Status do motorista agora, calculado SOMENTE com os registros da tela de escala:
 * inativação profissional > ausência (Folga/Afastado) vigente > escala "Fora de escala" vigente > Disponível.
 * O campo status do cadastro (motorista.status) não participa.
 */
export async function buscarStatusEscala(motoristaId: string, signal?: AbortSignal, instante = new Date()): Promise<StatusEscala> {
  const agora = instante.getTime();
  const periodo = { page: 1, limit: 20, inicio: instante.toISOString(), fim: new Date(agora + 60_000).toISOString() };
  const [transicoes, ausencias, escalas] = await Promise.all([
    buscarTransicoesMotorista(motoristaId, { page: 1, limit: 1 }, signal),
    buscarImpedimentosMotorista(motoristaId, periodo, signal),
    buscarEscalasMotorista(motoristaId, periodo, signal),
  ]);
  if (transicoes.situacao.inativo) return 'INATIVO';
  const ausencia = ausenciaVigente(ausencias.data as unknown as Periodo[], agora);
  if (ausencia?.tipo === 'FOLGA' || ausencia?.tipo === 'AFASTADO') return ausencia.tipo;
  const fora = (escalas.data as unknown as Periodo[]).find(e => e.situacao === 'FORA_DE_ESCALA' && cobre(e, agora));
  if (fora) return 'FORA_DE_ESCALA';
  return 'DISPONIVEL';
}

/**
 * O backend ainda bloqueia a alocação quando motorista.status é diferente de DISPONIVEL.
 * Como esse campo não é mais editado na tela e não representa nada da escala, ele é mantido
 * neutro (DISPONIVEL) para que só escala, ausência e inativação decidam a disponibilidade.
 * Retorna quantos cadastros foram ajustados.
 */
export async function neutralizarStatusCadastro(motoristas: readonly Pick<MotoristaDto, 'id' | 'status'>[]): Promise<number> {
  const pendentes = motoristas.filter(m => m.status != null && m.status !== 'DISPONIVEL');
  const resultados = await Promise.allSettled(pendentes.map(m => editarMotorista(String(m.id), { status: 'DISPONIVEL' })));
  return resultados.filter(r => r.status === 'fulfilled').length;
}

/** Status da escala de vários motoristas de uma vez (usado na listagem, filtro e contadores). */
export function useStatusEscalaMotoristas(motoristas: readonly Pick<MotoristaDto, 'id' | 'status'>[]) {
  const chave = motoristas.map(m => String(m.id)).sort().join(',');
  const carregar = useCallback(async (signal: AbortSignal) => {
    const ids = chave ? chave.split(',') : [];
    const instante = new Date();
    const resultados = await Promise.allSettled(ids.map(id => buscarStatusEscala(id, signal, instante)));
    const mapa = new Map<string, StatusEscala>();
    resultados.forEach((r, i) => { if (r.status === 'fulfilled') mapa.set(ids[i], r.value); });
    return mapa;
  }, [chave]);
  const consulta = useConsultaMotorista(carregar);

  // Cadastros antigos com Folga/Afastado/Em viagem salvos no campo status são neutralizados uma vez.
  // Cada motorista é ajustado no máximo uma vez por montagem da tela.
  const tentados = useRef(new Set<string>());
  useEffect(() => {
    const pendentes = motoristas.filter(m => m.status != null && m.status !== 'DISPONIVEL' && !tentados.current.has(String(m.id)));
    if (!pendentes.length) return;
    pendentes.forEach(m => tentados.current.add(String(m.id)));
    void neutralizarStatusCadastro(pendentes);
  }, [motoristas]);

  return { mapa: consulta.data ?? new Map<string, StatusEscala>(), carregando: consulta.carregando && consulta.data === null, erro: consulta.erro, atualizar: consulta.atualizar };
}

/** Etiqueta pronta para um status já conhecido. */
export function EtiquetaStatusMotorista({ codigo, legivel, classe }: {
  codigo?: StatusEscala | null; legivel: (s?: string | null) => string; classe: (s?: string | null) => string;
}) {
  if (!codigo) return <span className="motorista-status" role="status">Consultando…</span>;
  const texto = codigo === 'INATIVO' ? 'Inativo' : legivel(codigo);
  return <span className={`motorista-status motorista-status--${classe(codigo)}`}>{texto}</span>;
}

/** Busca e exibe o status de um motorista a partir da tela de escala. */
export function StatusMotorista({ motoristaId, legivel, classe }: {
  motoristaId: string; legivel: (s?: string | null) => string; classe: (s?: string | null) => string;
}) {
  const carregar = useCallback((signal: AbortSignal) => buscarStatusEscala(motoristaId, signal), [motoristaId]);
  const consulta = useConsultaMotorista(carregar);
  if (consulta.carregando && consulta.data === null) return <span className="motorista-status" role="status">Consultando…</span>;
  if (consulta.erro) return <span className="motorista-status" role="alert">Status indisponível{' '}
    <button type="button" className="btn" onClick={evento => { evento.stopPropagation(); consulta.atualizar(); }}>Tentar novamente</button></span>;
  return <EtiquetaStatusMotorista codigo={consulta.data} legivel={legivel} classe={classe} />;
}

