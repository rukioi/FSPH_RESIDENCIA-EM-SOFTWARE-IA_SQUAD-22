import { afterEach, expect, test, vi } from 'vitest';
import { spawn, type ChildProcess } from 'node:child_process';
import { EventEmitter } from 'node:events';
import { PassThrough } from 'node:stream';
import { verifiedSql, testUrl, testProfile } from '../../src/database/scripts/verify-test-db.js';

const servidor = vi.hoisted(() => ({ listen: vi.fn(), close: vi.fn() }));
vi.mock('node:child_process', () => ({ spawn: vi.fn() }));
vi.mock('vite', () => ({ createServer: vi.fn(async () => servidor) }));
vi.mock('../../src/database/scripts/verify-test-db.js', async () => {
  const { readdirSync, readFileSync } = await import('node:fs');
  const { createHash } = await import('node:crypto');
  const diretorio = 'backend/src/database/supabase/migrations';
  const ledger = readdirSync(diretorio).filter(nome => nome.endsWith('.sql')).map(name => ({
    name, sha256: createHash('sha256').update(readFileSync(diretorio + '/' + name, 'utf8').replaceAll('\r\n', '\n')).digest('hex'),
  }));
  const sql = Object.assign(vi.fn((partes: TemplateStringsArray) =>
    partes.join('').includes('fsph_test_harness.migrations') ? ledger : [{ total: 5 }]), { end: vi.fn() });
  return {
    root: process.cwd(),
    testUrl: 'postgresql://fixture:fixture@127.0.0.1:1/fixture',
    testProfile: 's10-integracao-clean',
    verifiedSql: vi.fn(async () => sql),
    verifyContainer: vi.fn(() => ({ nonce: 'synthetic-nonce' })),
  };
});

const originalEnv = process.env;
const signals = ['SIGINT', 'SIGTERM'] as const;
const originalListeners = signals.map(signal => process.listeners(signal));

afterEach(() => {
  process.env = originalEnv;
  for (const [index, signal] of signals.entries()) {
    for (const listener of process.listeners(signal)) {
      if (!originalListeners[index]?.includes(listener)) process.off(signal, listener);
    }
  }
  vi.unstubAllGlobals();
  vi.clearAllMocks();
  vi.resetModules();
});

test.each([
  { input: undefined, expected: 'false' },
  { input: 'false', expected: 'false' },
  { input: 'true', expected: 'true' },
])('passes $expected to the backend when the flag is $input', async ({ input, expected }) => {
  process.env = { FSPH_UNLISTED_TEST_VAR: 'synthetic' };
  if (input !== undefined) process.env.MANUTENCAO_ALERTAS_ATIVOS = input;

  const backend = Object.assign(new EventEmitter(), { stderr: new PassThrough(), kill: vi.fn() });
  vi.mocked(spawn).mockReturnValueOnce(backend as unknown as ChildProcess);
  const sonda = vi.fn(async () => Response.json({ error: { code: 'NAO_AUTENTICADO' } }, { status: 401 }));
  vi.stubGlobal('fetch', sonda);

  const bootstrap = import('../../../tests/e2e/fixtures/test-environment.js');
  await vi.waitFor(() => expect(spawn).toHaveBeenCalledOnce());
  expect(servidor.listen).not.toHaveBeenCalled();
  expect(sonda).not.toHaveBeenCalled();
  backend.stderr.end('{"event":"server_started"}\n');
  await bootstrap;
  expect(servidor.listen).toHaveBeenCalledBefore(sonda);
  expect(sonda).toHaveBeenCalledExactlyOnceWith('http://127.0.0.1:5173/api/auth/sessao');

  expect(verifiedSql).toHaveBeenCalledOnce();
  expect(verifiedSql).toHaveBeenCalledBefore(vi.mocked(spawn));
  expect(spawn).toHaveBeenCalledOnce();
  const forwarded = vi.mocked(spawn).mock.calls[0]?.[2]?.env;
  expect(forwarded).toMatchObject({
    MANUTENCAO_ALERTAS_ATIVOS: expected,
    DATABASE_URL: testUrl,
    FSPH_TEST_PROFILE: testProfile,
    FSPH_TEST_NONCE: 'synthetic-nonce',
  });
  expect(forwarded).not.toHaveProperty('FSPH_UNLISTED_TEST_VAR');
});
