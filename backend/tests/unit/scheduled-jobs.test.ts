import { afterEach, beforeEach, expect, test, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  lembretes: vi.fn(),
  manutencao: vi.fn(),
  execucao: vi.fn(),
  falha: vi.fn(),
}));

vi.mock('../../src/modules/notificacoes/lembretes.service.js', () => ({
  processarLoteLembretes: mocks.lembretes,
}));
vi.mock('../../src/modules/manutencoes/manutencoes.alertas.js', () => ({
  processarAlertasManutencao: mocks.manutencao,
}));
vi.mock('../../src/shared/logging/logger.js', () => ({
  registrarExecucaoAgendada: mocks.execucao,
  registrarFalhaAgendada: mocks.falha,
}));

import {
  executarAlertasManutencaoAgendados,
  executarLoteLembretesAgendado,
} from '../../src/modules/notificacoes/scheduled-jobs.service.js';

beforeEach(() => vi.clearAllMocks());
afterEach(() => vi.unstubAllEnvs());

test('lembretes registra contadores agregados e deixa lote cheio para o próximo disparo', async () => {
  const resultado = { emitidas: 100, restantes: true };
  mocks.lembretes.mockResolvedValue(resultado);

  await expect(executarLoteLembretesAgendado()).resolves.toEqual(resultado);
  expect(mocks.execucao).toHaveBeenCalledWith('travel_reminders', 'partial', resultado);
});

test('lembretes falha com mensagem sanitizada e registra erro sem detalhes', async () => {
  const erro = new Error('sentinela privada');
  mocks.lembretes.mockRejectedValue(erro);

  await expect(executarLoteLembretesAgendado()).rejects.toMatchObject({
    message: 'Scheduled travel reminder execution failed.',
    cause: 'TRAVEL_REMINDER_JOB_FAILED',
  });
  expect(mocks.falha).toHaveBeenCalledWith('travel_reminders', erro);
});

test('manutenção desabilitada fica registrada e não importa o emissor', async () => {
  vi.stubEnv('MANUTENCAO_ALERTAS_ATIVOS', undefined);

  await expect(executarAlertasManutencaoAgendados()).resolves.toBeUndefined();
  expect(mocks.manutencao).not.toHaveBeenCalled();
  expect(mocks.execucao).toHaveBeenCalledWith('maintenance_alerts', 'disabled');
});

test('manutenção habilitada usa orçamento inferior ao limite de 30 segundos do Netlify', async () => {
  vi.stubEnv('MANUTENCAO_ALERTAS_ATIVOS', 'true');
  const resultado = { emitidas: 3, falhas: 0, adiadas: 0, restantes: false };
  mocks.manutencao.mockResolvedValue(resultado);

  await expect(executarAlertasManutencaoAgendados()).resolves.toBeUndefined();
  expect(mocks.manutencao).toHaveBeenCalledWith(15_000);
  expect(mocks.execucao).toHaveBeenCalledWith('maintenance_alerts', 'completed', resultado);
});

test('execução parcial de manutenção fica registrada e sinalizada como falha', async () => {
  vi.stubEnv('MANUTENCAO_ALERTAS_ATIVOS', 'true');
  const resultado = { emitidas: 3, falhas: 1, adiadas: 0, restantes: false };
  mocks.manutencao.mockResolvedValue(resultado);

  await expect(executarAlertasManutencaoAgendados()).rejects.toThrow(
    'Scheduled maintenance alert execution was partial.',
  );
  expect(mocks.execucao).toHaveBeenCalledWith('maintenance_alerts', 'partial', resultado);
});


test('manutenção preserva a mensagem pública e encadeia somente a causa sanitizada', async () => {
  vi.stubEnv('MANUTENCAO_ALERTAS_ATIVOS', 'true');
  const erro = new Error('sentinela privada');
  mocks.manutencao.mockRejectedValue(erro);
  await expect(executarAlertasManutencaoAgendados()).rejects.toMatchObject({
    message: 'Scheduled maintenance alert execution failed.',
    cause: 'MAINTENANCE_ALERT_JOB_FAILED',
  });
  expect(mocks.falha).toHaveBeenCalledWith('maintenance_alerts', erro);
});
