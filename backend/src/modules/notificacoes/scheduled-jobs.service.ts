import {
  registrarExecucaoAgendada,
  registrarFalhaAgendada,
} from '../../shared/logging/logger.js';

const orcamentoNetlifyManutencaoMs = 15_000;

/** Executa um lote de lembretes; o próximo disparo continua qualquer lote cheio. */
export async function executarLoteLembretesAgendado() {
  try {
    const { processarLoteLembretes } = await import('./lembretes.service.js');
    const resultado = await processarLoteLembretes();
    registrarExecucaoAgendada(
      'travel_reminders',
      resultado.restantes ? 'partial' : 'completed',
      resultado,
    );
    return resultado;
  } catch (erro) {
    registrarFalhaAgendada('travel_reminders', erro);
    throw new Error('Scheduled travel reminder execution failed.');
  }
}

/** Executa alertas de manutenção somente após habilitação explícita no Netlify. */
export async function executarAlertasManutencaoAgendados() {
  if (process.env.MANUTENCAO_ALERTAS_ATIVOS !== 'true') {
    registrarExecucaoAgendada('maintenance_alerts', 'disabled');
    return;
  }

  let resultado: { emitidas: number; falhas: number; adiadas: number; restantes: boolean };
  try {
    const { processarAlertasManutencao } = await import('../manutencoes/manutencoes.alertas.js');
    resultado = await processarAlertasManutencao(orcamentoNetlifyManutencaoMs);
  } catch (erro) {
    registrarFalhaAgendada('maintenance_alerts', erro);
    throw new Error('Scheduled maintenance alert execution failed.');
  }

  const parcial = resultado.falhas > 0 || resultado.adiadas > 0 || resultado.restantes;
  registrarExecucaoAgendada('maintenance_alerts', parcial ? 'partial' : 'completed', resultado);
  if (parcial) throw new Error('Scheduled maintenance alert execution was partial.');
}
