import { afterAll, beforeAll, expect, test } from 'vitest';
import bcrypt from 'bcrypt';
import { prepare } from '../../src/database/scripts/apply-test-migrations.js';
import { verifiedSql } from '../../src/database/scripts/verify-test-db.js';
import { metadataQuery, type Metadata } from '../../src/database/scripts/generate-db-docs.js';

let sql: Awaited<ReturnType<typeof verifiedSql>>;
beforeAll(async () => { sql = await verifiedSql(); });
afterAll(async () => { await sql?.end(); });

// Tabelas protegidas sem fixtures no seed: seus dados só nascem nos testes (rollback/limpeza).
// A reversão de DB-S8-01 exige evidência/correção vazias, então não recebem fixture.
// SCRUM-219: o rollback também exige escala, ausência, matriz e transição vazias.
const semFixtures = ['abastecimento_comprovante', 'notificacao', 'viagem_correcao', 'viagem_evidencia',
  'anexo', 'documento_historico', 'anotacao', 'escala_motorista', 'indisponibilidade_motorista',
  'habilitacao_categoria_veiculo', 'motorista_transicao_profissional'];
const tabelasSemSeed = ['manutencao_veiculo', 'manutencao_veiculo_historico', 'manutencao_alerta_revisao', 'fornecedor_locacao', 'multa_recebida'];

test('duas preparações não duplicam nem modificam fixtures, sequências ou migrations', async () => {
  async function snapshot() {
    const [row] = await sql.unsafe(metadataQuery);
    const metadata = row.metadata as Metadata;
    expect(metadata.tables.map(t => t.name)).toEqual(expect.arrayContaining(semFixtures));
    const records: Record<string, unknown> = {};
    expect(metadata.constraints.find(c => c.table === 'abastecimento_comprovante' && c.type === 'p')?.columns)
      .toEqual(['abastecimento_id']);
    for (const table of metadata.tables) {
      const [pk] = metadata.constraints.find(c => c.table === table.name && c.type === 'p')!.columns;
      records[table.name] = await sql`select to_jsonb(t) as row from ${sql(table.name)} t order by to_jsonb(t)::text`;
      const fixtures = await sql`select ${sql(pk)} from ${sql(table.name)} where ${sql(pk)} between -27099 and -27001`;
      if (tabelasSemSeed.includes(table.name)) expect(records[table.name], table.name).toEqual([]);
      else if (!semFixtures.includes(table.name)) expect(fixtures.length, table.name).toBeGreaterThan(0);
    }
    records.migrations = await sql`select * from fsph_test_harness.migrations order by name`;
    // A inspeção de sequência exige SELECT, fora dos grants mínimos da manutenção.
    const admin = await verifiedSql(true);
    try {
      for (const sequence of metadata.sequences) {
        records[sequence.name] = await admin`select last_value::text, is_called from ${admin(sequence.name)}`;
      }
    } finally { await admin.end(); }
    return JSON.parse(JSON.stringify(records));
  }
  await prepare();
  const first = await snapshot();
  await prepare();
  expect(await snapshot()).toEqual(first);
});

test('seed cobre todos os perfis e estados reais, com hash artificial válido', async () => {
  const [row] = await sql.unsafe(metadataQuery);
  const metadata = row.metadata as Metadata;
  for (const [name, table, column] of [
    ['perfil_usuario', 'usuario', 'perfil'], ['status_motorista', 'motorista', 'status'],
    ['status_veiculo', 'veiculo', 'status'], ['tipo_veiculo', 'veiculo', 'tipo'],
    ['status_solicitacao', 'solicitacao_viagem', 'status'],
    ['status_viagem', 'viagem', 'status'], ['status_ordem_coleta', 'ordem_coleta', 'status'],
    ['status_triagem_svo', 'solicitacao_obito', 'status_triagem'],
  ]) {
    const rows = await sql`select distinct ${sql(column)}::text as value from ${sql(table)}
      where id between -27099 and -27001`;
    expect(rows.map(r => r.value).sort()).toEqual([...metadata.enums.find(e => e.name === name)!.values].sort());
  }
  const [user] = await sql`select senha_hash from public.usuario where id = -27001`;
  expect(await bcrypt.compare('T1-fixture-2026!', user.senha_hash)).toBe(true);
});

test('fixture APROVADA existe após commit da migration e não recebe alocação artificial', async () => {
  const [row] = await sql`select status::text, motorista_id, veiculo_id from public.solicitacao_viagem where id=-27007`;
  expect(row).toEqual({status:'APROVADA',motorista_id:null,veiculo_id:null});
});

test('prepare recusa alteração de migration já aplicada sem reaplicar seed ou DDL', async () => {
  const admin = await verifiedSql(true);
  const [applied] = await admin`select name, sha256 from fsph_test_harness.migrations order by name limit 1`;
  try {
    await admin`update fsph_test_harness.migrations set sha256 = 'fixture-divergente'
      where name = ${applied.name}`;
    await expect(prepare()).rejects.toThrow('Migration já aplicada foi alterada');
  } finally {
    await admin`update fsph_test_harness.migrations set sha256 = ${applied.sha256}
      where name = ${applied.name}`;
    await admin.end();
  }
});
