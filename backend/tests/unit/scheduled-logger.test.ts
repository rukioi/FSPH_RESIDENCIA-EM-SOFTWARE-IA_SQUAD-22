import { afterEach, expect, test, vi } from 'vitest';
import { registrarExecucaoAgendada, registrarFalhaAgendada } from '../../src/shared/logging/logger.js';

afterEach(() => vi.restoreAllMocks());

test('registra execução com UTC, horário de Maceió e somente contadores agregados', () => {
  const log = vi.spyOn(console, 'error').mockImplementation(() => {});

  registrarExecucaoAgendada('travel_reminders', 'completed', { emitidas: 2 });

  const registro = JSON.parse(log.mock.calls[0][0] as string);
  expect(registro).toMatchObject({
    event: 'scheduled_job_execution',
    job: 'travel_reminders',
    outcome: 'completed',
    emitidas: 2,
  });
  expect(registro.atUtc).toMatch(/Z$/);
  expect(registro.atAmericaMaceio).toContain('GMT-3');
  expect(log.mock.calls[0][0]).not.toContain('usuario');
});

test('erro agendado não expõe mensagem, stack ou credenciais no log', () => {
  const log = vi.spyOn(console, 'error').mockImplementation(() => {});

  registrarFalhaAgendada(
    'maintenance_alerts',
    new Error('DATABASE_URL=sentinela; dados pessoais'),
  );

  const saida = log.mock.calls.map(([linha]) => linha).join('\n');
  expect(saida).not.toContain('sentinela');
  expect(saida).not.toContain('dados pessoais');
  expect(saida).toContain('"event":"scheduled_job_failed"');
  expect(saida).toContain('"atUtc"');
  expect(saida).toContain('"atAmericaMaceio"');
});
