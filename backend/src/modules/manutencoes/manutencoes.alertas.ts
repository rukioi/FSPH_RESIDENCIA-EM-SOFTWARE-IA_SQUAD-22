import { performance } from 'node:perf_hooks';
import { setTimeout as esperar } from 'node:timers/promises';
import type { TransactionSql } from 'postgres';
import { sql } from '../../database/connection.js';
import { registrarFalha } from '../../shared/logging/logger.js';
import { inserirNotificacao } from '../notificacoes/notificacoes.repository.js';
import {
  alertasManutencao, elegibilidadeManutencao, hojeManutencao, type AlertaManutencao,
} from './manutencoes.alertas-criterios.js';
import type { DadosManutencao } from './manutencoes.repository.js';

type Elegibilidade = Record<AlertaManutencao, boolean>;
type EstadoAlerta = Pick<DadosManutencao, 'status' | 'tipo' | 'entrada' | 'conclusaoPrevista'>;
const tamanhoLote = 25;
const maximoPorExecucao = 100;
const orcamentoMs = 35_000;
const maximoRetentativas = 10;
const esperaRetentativaMs = 250;

function chaveAlerta(id: string, alerta: AlertaManutencao, revisao: string) {
  return `manutencao:${id}:${alerta}:${revisao}`;
}

/** Compara estados no mesmo dia civil após os locks da mutação. */
export async function atualizarRevisoesManutencao(tx: TransactionSql, id: string, anterior: EstadoAlerta,
  posterior: EstadoAlerta, operacao: string) {
  let incrementar: readonly AlertaManutencao[] = alertasManutencao;
  if (operacao !== 'REABRIR' && operacao !== 'REATIVAR') {
    if ((operacao !== 'EDITAR' && operacao !== 'INICIAR') ||
        (anterior.status === posterior.status && anterior.tipo === posterior.tipo &&
          anterior.entrada === posterior.entrada && anterior.conclusaoPrevista === posterior.conclusaoPrevista)) return;
    const criterios = elegibilidadeManutencao(tx, hojeManutencao(tx));
    const estado = (ordem: number, d: EstadoAlerta) => tx`(${ordem}::integer, ${d.status}::text, ${d.tipo}::text,
      ${d.entrada}::date::timestamp AT TIME ZONE 'America/Maceio',
      ${d.conclusaoPrevista}::date::timestamp AT TIME ZONE 'America/Maceio')`;
    const [antes,depois] = await tx<Elegibilidade[]>`
      SELECT ${criterios.ATRASO} AS "ATRASO", ${criterios.PREVENTIVA_PROXIMA} AS "PREVENTIVA_PROXIMA"
      FROM (VALUES ${estado(0, anterior)}, ${estado(1, posterior)}) m(ordem, status, tipo, entrada_em, conclusao_prevista_em)
      ORDER BY m.ordem`;
    incrementar = alertasManutencao.filter(alerta => antes[alerta] && !depois[alerta]);
  }
  for (const alerta of incrementar) await tx`INSERT INTO public.manutencao_alerta_revisao (manutencao_id, alerta, revisao)
    VALUES (${id}, ${alerta}, 2) ON CONFLICT (manutencao_id, alerta)
    DO UPDATE SET revisao = manutencao_alerta_revisao.revisao + 1`;
}

type Candidata = { id: string; prioridade: number };

async function candidatas(apos: Candidata | null, limite: number) {
  return sql.begin('read only', async tx => {
    await tx`SET LOCAL statement_timeout = '4s'`;
    const criterios = elegibilidadeManutencao(tx, hojeManutencao(tx));
    return tx<Candidata[]>`
    SELECT m.id::text, p.prioridade FROM public.manutencao_veiculo m
    CROSS JOIN LATERAL (SELECT CASE WHEN m.tipo = 'PREVENTIVA'
      AND (m.entrada_em AT TIME ZONE 'America/Maceio')::date = ${hojeManutencao(tx)}
      THEN 0 ELSE 1 END AS prioridade) p
    WHERE (${apos === null} OR (p.prioridade, m.id) > (${apos?.prioridade ?? 0}::integer, ${apos?.id ?? 0}::bigint))
      AND m.status IN ('AGENDADA','EM_ANDAMENTO') AND EXISTS (
      SELECT 1
      FROM (VALUES ('ATRASO', ${criterios.ATRASO}), ('PREVENTIVA_PROXIMA', ${criterios.PREVENTIVA_PROXIMA})) a(alerta, elegivel)
      LEFT JOIN public.manutencao_alerta_revisao r ON r.manutencao_id = m.id AND r.alerta = a.alerta
      WHERE a.elegivel AND EXISTS (
        SELECT 1 FROM public.usuario u
        WHERE u.ativo AND u.perfil IN ('ADM','GESTOR_FROTA') AND NOT EXISTS (
          SELECT 1 FROM public.notificacao n WHERE n.usuario_id = u.id
            AND n.chave = 'manutencao:' || m.id || ':' || a.alerta || ':' || COALESCE(r.revisao,1)
        )
      )
    )
    ORDER BY p.prioridade, m.id LIMIT ${limite}`;
  });
}

async function emitirDaOcorrencia(id: string) {
  return sql.begin('isolation level read committed', async tx => {
    await tx`SET LOCAL lock_timeout = '2s'`;
    await tx`SET LOCAL statement_timeout = '4s'`;
    const [travada] = await tx`SELECT id FROM public.manutencao_veiculo WHERE id=${id} FOR UPDATE SKIP LOCKED`;
    if (!travada) return null;
    const criterios = elegibilidadeManutencao(tx, hojeManutencao(tx));
    const [atual] = await tx<(Elegibilidade & {placa:string})[]>`
      SELECT v.placa, ${criterios.ATRASO} AS "ATRASO", ${criterios.PREVENTIVA_PROXIMA} AS "PREVENTIVA_PROXIMA"
      FROM public.manutencao_veiculo m JOIN public.veiculo v ON v.id=m.veiculo_id WHERE m.id=${id}`;
    let emitidos = 0;
    for (const alerta of alertasManutencao) {
      if (!atual[alerta]) continue;
      await tx`INSERT INTO public.manutencao_alerta_revisao (manutencao_id, alerta)
        VALUES (${id},${alerta}) ON CONFLICT (manutencao_id, alerta) DO NOTHING`;
      const [r] = await tx<{revisao:string}[]>`SELECT revisao::text FROM public.manutencao_alerta_revisao
        WHERE manutencao_id=${id} AND alerta=${alerta}`;
      const chave = chaveAlerta(id, alerta, r.revisao);
      const destinatarios = await tx<{id:string}[]>`SELECT u.id::text FROM public.usuario u
        WHERE u.ativo AND u.perfil IN ('ADM','GESTOR_FROTA')
          AND NOT EXISTS (SELECT 1 FROM public.notificacao n WHERE n.usuario_id=u.id AND n.chave=${chave})
        ORDER BY u.id FOR SHARE OF u`;
      if (!destinatarios.length) continue;
      const atraso = alerta === 'ATRASO';
      await inserirNotificacao(tx, destinatarios.map(u => u.id), chave,
        atraso ? 'Manutenção atrasada' : 'Manutenção preventiva próxima',
        'Manutenção #' + id + ' · Veículo ' + atual.placa, atraso ? 'urgente' : 'atencao');
      emitidos += destinatarios.length;
    }
    return emitidos;
  });
}

/** Processa lotes limitados, com uma passagem de recuperação curta para locks concorrentes. */
export async function processarAlertasManutencao() {
  const prazo = performance.now() + orcamentoMs;
  const resultado = { emitidas: 0, falhas: 0, adiadas: 0, restantes: false };
  const retentar: string[] = [];
  let cursor: Candidata | null = null;
  let tentativas = 0;

  async function emitir(id: string) {
    try {
      const emitidas = await emitirDaOcorrencia(id);
      if (emitidas === null) return 'bloqueada';
      resultado.emitidas += emitidas;
    } catch (erro) {
      resultado.falhas++;
      registrarFalha(erro);
      return 'falha';
    }
    return 'processada';
  }

  while (tentativas < maximoPorExecucao && performance.now() < prazo) {
    const lote = await candidatas(cursor, Math.min(tamanhoLote, maximoPorExecucao - tentativas));
    if (!lote.length) break;
    for (const candidata of lote) {
      if (performance.now() >= prazo) return { ...resultado, restantes: true };
      cursor = candidata;
      const { id } = candidata;
      tentativas++;
      if (await emitir(id) !== 'bloqueada') continue;
      resultado.adiadas++;
      if (retentar.length < maximoRetentativas) retentar.push(id);
    }
  }
  if (retentar.length && performance.now() + esperaRetentativaMs < prazo) {
    await esperar(esperaRetentativaMs);
    for (const id of retentar) {
      if (performance.now() >= prazo) break;
      if (await emitir(id) === 'processada') resultado.adiadas--;
    }
  }
  resultado.restantes = performance.now() >= prazo ||
    (tentativas === maximoPorExecucao && (await candidatas(cursor, 1)).length > 0);
  return resultado;
}
