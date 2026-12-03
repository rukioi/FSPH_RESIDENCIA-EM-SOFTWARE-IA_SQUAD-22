import { AsyncLocalStorage } from 'node:async_hooks';

export const contextoRequisicao = new AsyncLocalStorage<{ requestId: string }>();
type Evento = 'request_failed' | 'server_started' | 'server_stopped' | 'startup_failed';
const codigosSeguros = new Set(['23503', '23505', '23514', 'ECONNREFUSED', 'ECONNRESET', 'ETIMEDOUT']);
type TrabalhoAgendado = 'travel_reminders' | 'maintenance_alerts';
type ResultadoAgendado = 'completed' | 'partial' | 'disabled';
type MetricasAgendadas = { emitidas?: number; falhas?: number; adiadas?: number; restantes?: boolean };

/** Allowlist estrita: nunca serializa mensagem, detail, cause ou objetos recebidos. */
export function registrarFalha(_erro?: unknown): void {
  const code = typeof _erro === 'object' && _erro !== null && 'code' in _erro ? _erro.code : undefined;
  registrarEvento('request_failed', typeof code === 'string' && codigosSeguros.has(code) ? code : undefined);
}

/** Registra apenas evento fechado, UUID gerado no servidor e código técnico conhecido. */
export function registrarEvento(evento: Evento, codigo?: string): void {
  const requestId = contextoRequisicao.getStore()?.requestId;
  const registro = {
    event: ['request_failed', 'server_started', 'server_stopped', 'startup_failed'].includes(evento) ? evento : 'request_failed',
    ...(requestId && /^[a-f0-9-]{36}$/.test(requestId) ? { requestId } : {}),
    ...(codigo && codigosSeguros.has(codigo) ? { code: codigo } : {}),
  };
  console.error(JSON.stringify(registro));
}

/** Registra apenas contadores operacionais, sem dados de ocorrências ou destinatários. */
export function registrarExecucaoParcialManutencao(
  { emitidas, falhas, adiadas, restantes }: { emitidas: number; falhas: number; adiadas: number; restantes: boolean },
): void {
  console.error(JSON.stringify({ event: 'maintenance_alerts_partial', emitidas, falhas, adiadas, restantes }));
}

const horarioAgendadoMaceio = new Intl.DateTimeFormat('pt-BR', {
  timeZone: 'America/Maceio',
  day: '2-digit',
  month: '2-digit',
  year: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  timeZoneName: 'shortOffset',
});

/** Registra somente estado, horários e contadores agregados de uma função agendada. */
export function registrarExecucaoAgendada(
  job: TrabalhoAgendado,
  outcome: ResultadoAgendado,
  metricas: MetricasAgendadas = {},
): void {
  const agora = new Date();
  console.error(JSON.stringify({
    event: 'scheduled_job_execution',
    job,
    outcome,
    atUtc: agora.toISOString(),
    atAmericaMaceio: horarioAgendadoMaceio.format(agora),
    ...metricas,
  }));
}

/** Registra falha sem serializar a mensagem, SQL, stack ou dados do erro. */
export function registrarFalhaAgendada(job: TrabalhoAgendado, erro: unknown): void {
  registrarFalha(erro);
  const agora = new Date();
  console.error(JSON.stringify({
    event: 'scheduled_job_failed',
    job,
    atUtc: agora.toISOString(),
    atAmericaMaceio: horarioAgendadoMaceio.format(agora),
  }));
}
