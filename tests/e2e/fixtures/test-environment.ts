import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readdir, readFile } from 'node:fs/promises';
import { createInterface } from 'node:readline';
import { resolve } from 'node:path';
import { root, testUrl, verifiedSql, verifyContainer, testProfile } from '../../../backend/src/database/scripts/verify-test-db.js';

const sql = await verifiedSql(true);
try {
  const diretorio = resolve(root, 'backend/src/database/supabase/migrations');
  const arquivos = (await readdir(diretorio)).filter(nome => /^\d+_[a-z0-9_-]+\.sql$/.test(nome));
  const aplicadas = new Map((await sql<{ name: string; sha256: string }[]>`
    SELECT name, sha256 FROM fsph_test_harness.migrations`).map(({ name, sha256 }) => [name, sha256]));
  for (const nome of arquivos) {
    const conteudo = (await readFile(resolve(diretorio, nome), 'utf8')).replaceAll('\r\n', '\n');
    if (aplicadas.get(nome) !== createHash('sha256').update(conteudo).digest('hex')) {
      throw new Error('Migration ausente ou divergente no banco E2E: ' + nome);
    }
  }
  const [fixtures] = await sql<{ total: number }[]>`SELECT count(*)::int AS total
    FROM public.usuario WHERE id BETWEEN -27005 AND -27001 AND ativo`;
  if (fixtures.total !== 5) throw new Error('Fixtures de autenticação ausentes. Execute db:test:prepare no perfil isolado.');
} finally {
  await sql.end();
}
const env: NodeJS.ProcessEnv = {};
for (const key of ['PATH', 'Path', 'SystemRoot', 'SYSTEMROOT', 'TEMP', 'TMP', 'USERPROFILE', 'LOCALAPPDATA']) {
  if (process.env[key]) env[key] = process.env[key];
}
Object.assign(env, {
  NODE_ENV: 'test', DATABASE_URL: testUrl, FSPH_TEST_PROFILE: testProfile,
  FSPH_TEST_NONCE: verifyContainer().nonce,
  JWT_SECRET: 'fixture-t1-jwt-2026-32-bytes-minimum',
  LOGIN_RATE_LIMIT: '100',
  MANUTENCAO_ALERTAS_ATIVOS: process.env.MANUTENCAO_ALERTAS_ATIVOS ?? 'false',
});
process.env = env;
const { createServer } = await import('vite');
const frontend = await createServer({
  root: resolve(root, 'frontend'),
  configFile: resolve(root, 'frontend/vite.config.ts'),
  envDir: false,
  mode: 'test',
  server: { host: '127.0.0.1', port: 5173, strictPort: true },
});
const backend = spawn(process.execPath, [resolve(root, 'node_modules/tsx/dist/cli.mjs'), 'src/server.ts'],
  { cwd: resolve(root, 'backend'), env, stdio: ['ignore', 'inherit', 'pipe'] });
const linhas = createInterface({ input: backend.stderr });
let pronto = false;
const inicio = new Promise<void>((confirmar, rejeitar) => {
  linhas.on('line', linha => {
    console.error(linha);
    if (linha === '{"event":"server_started"}') confirmar();
    if (linha === '{"event":"startup_failed"}') rejeitar(new Error('Falha ao iniciar o backend E2E.'));
  });
  backend.once('error', rejeitar);
  backend.once('exit', (codigo, sinal) => {
    rejeitar(new Error('Backend E2E encerrou antes de ficar pronto.'));
    void frontend.close();
    process.exitCode = codigo ?? (sinal && pronto ? 0 : 1);
  });
});
for (const sinal of ['SIGINT', 'SIGTERM'] as const) process.once(sinal, () => {
  backend.kill(sinal);
  void frontend.close();
});

try {
  await inicio;
  await frontend.listen();
  // A sessão sem token comprova o HTTP real através do proxy sem autenticar ou gravar.
  const resposta = await fetch('http://127.0.0.1:5173/api/auth/sessao');
  if (resposta.status !== 401 || (await resposta.json()).error?.code !== 'NAO_AUTENTICADO') {
    throw new Error('O proxy E2E não alcançou a API de sessão.');
  }
  pronto = true;
  console.log('E2E_HTTP_PRONTO');
} catch (erro) {
  backend.kill();
  await frontend.close();
  throw erro;
}
