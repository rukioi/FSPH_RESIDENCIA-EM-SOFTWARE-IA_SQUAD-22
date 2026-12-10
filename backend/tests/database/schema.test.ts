import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterAll, beforeAll, expect, test } from 'vitest';
import { root, verifiedSql } from '../../src/database/scripts/verify-test-db.js';
import { canonical, metadataQuery, generate, type Metadata } from '../../src/database/scripts/generate-db-docs.js';

let sql: Awaited<ReturnType<typeof verifiedSql>>;
beforeAll(async () => { sql = await verifiedSql(); });
afterAll(async () => { await sql?.end(); });

test('reconstrói o snapshot completo auditado, incluindo ACL/RLS e tipos exatos', async () => {
  const expected = JSON.parse(readFileSync(resolve(root, 'docs/database/schema-metadata.json'), 'utf8')) as Metadata;
  const [row] = await sql.unsafe(metadataQuery);
  const metadata = canonical(row.metadata as Metadata);
  expect(metadata).toEqual(expected);
  expect(metadata.tables).toHaveLength(expected.tables.length);
  expect(metadata.columns).toHaveLength(expected.columns.length);
  expect(metadata.enums).toHaveLength(10);
  expect(metadata.indexes).toHaveLength(expected.indexes.length);
  expect(metadata.constraints).toHaveLength(expected.constraints.length);
  expect(metadata.triggers).toEqual([]);
  expect(metadata.policies).toEqual([]);
  // Tabelas novas acessadas só pelo backend: RLS ligada sem policies (20261109*, DB-S8-01, S9 e S10-03).
  const protegidas = ['abastecimento_comprovante','notificacao','viagem_correcao','viagem_evidencia',
    'anexo', 'documento_historico', 'anotacao',
    // SCRUM-219: escala, indisponibilidade, matriz e transição profissional.
    'escala_motorista', 'indisponibilidade_motorista', 'habilitacao_categoria_veiculo', 'motorista_transicao_profissional', 'manutencao_veiculo', 'manutencao_veiculo_historico', 'manutencao_alerta_revisao',
    'fornecedor_locacao', 'multa_recebida'];
  expect(metadata.tables.filter(t=>!protegidas.includes(t.name)).every(t => !t.rls && !t.forceRls)).toBe(true);
  for (const nome of protegidas) expect(metadata.tables.find(t=>t.name===nome)).toMatchObject({rls:true,forceRls:false});
  expect(metadata.constraints.find(c => c.name === 'veiculo_vinculo_check')?.validated).toBe(true);
  expect(metadata.constraints.filter(c => c.table === 'log_atividade' && c.type === 'f').map(c => c.onDelete).sort())
    .toEqual(expected.constraints.filter(c => c.table === 'log_atividade' && c.type === 'f').map(c => c.onDelete).sort());
  expect(metadata.columns.find(c => c.name === 'litragem')?.type).toBe('numeric(10,2)');
});

test('CHECK de anexo de multa aceita ausência ou assinatura válida e recusa conteúdo incompatível', async () => {
  const reverter = new Error('Reverter fixture local de Multas');
  await expect(sql.begin(async tx => {
    await tx`INSERT INTO public.multa_recebida
      (id, veiculo_id, autor_id, auto_infracao, data_infracao, data_recebimento, descricao, valor,
       arquivo_nome, arquivo_tipo, arquivo_dados)
      VALUES (-12601, -27001, -27001, 'FIXTURE-S12-S/ANEXO', '2026-12-01', '2026-12-02', 'Sintética', 100, NULL, NULL, NULL),
             (-12602, -27001, -27001, 'FIXTURE-S12-PDF', '2026-12-01', '2026-12-02', 'Sintética', 100,
              'fixture.pdf', 'application/pdf', decode('255044462d', 'hex'))`;
    await expect(tx.savepoint(async sp => {
      await sp`INSERT INTO public.multa_recebida
        (id, veiculo_id, autor_id, auto_infracao, data_infracao, data_recebimento, descricao, valor,
         arquivo_nome, arquivo_tipo, arquivo_dados)
        VALUES (-12603, -27001, -27001, 'FIXTURE-S12-INV', '2026-12-01', '2026-12-02', 'Sintética', 100,
                'fixture.png', 'image/png', decode('255044462d', 'hex'))`;
    })).rejects.toMatchObject({ code: '23514', constraint_name: 'multa_recebida_arquivo_check' });
    throw reverter;
  })).rejects.toBe(reverter);
  expect(await sql`SELECT id FROM public.multa_recebida WHERE id IN (-12601, -12602, -12603)`).toEqual([]);
});

test('as quatro migrations incrementais estão presentes no catálogo, com tipos, CHECK, FK e índice corretos', async () => {
  const [row] = await sql.unsafe(metadataQuery);
  const metadata = canonical(row.metadata as Metadata);
  for (const [table,name,type] of [
    ['solicitacao_viagem','finalidade','text'],
    ['solicitacao_viagem','data_hora_retorno_previsto','timestamp without time zone'],
    ['log_atividade','solicitacao_viagem_id','bigint'],
    ['log_atividade','tipo_evento','text'],
  ]) {
    expect(metadata.columns.find(c => c.table === table && c.name === name)).toMatchObject({type,nullable:true,default:null});
  }
  expect(metadata.enums.find(e => e.name === 'status_solicitacao')?.values).toEqual([
    'PENDENTE','APROVADA','AGENDADA','PRONTA_PARA_INICIAR','EM_ANDAMENTO','CONCLUIDA','REPROVADA',
  ]);
  const check = metadata.constraints.find(c => c.table === 'solicitacao_viagem' && c.name === 'solicitacao_viagem_retorno_previsto_check');
  expect(check).toMatchObject({type:'c',validated:true});
  expect(check?.definition.replace(/[()]/g,'').replace(/\s+/g,' ')).toBe('CHECK data_hora_retorno_previsto IS NULL OR data_hora_retorno_previsto > data_hora_saida');
  const logFks = metadata.constraints.filter(c => c.table === 'log_atividade' && c.type === 'f');
  expect(logFks.find(c => c.name === 'fk_log_atividade_usuario')).toMatchObject({columns:['usuario_id'],references:'usuario',onDelete:'n',validated:true});
  expect(logFks.find(c => c.name === 'log_atividade_usuario_id_fkey')).toMatchObject({columns:['usuario_id'],references:'usuario',onDelete:'a',validated:true});
  expect(logFks.filter(c => c.columns.includes('solicitacao_viagem_id'))).toHaveLength(1);
  expect(logFks.find(c => c.columns.includes('solicitacao_viagem_id'))).toMatchObject({
    references:'solicitacao_viagem',referencedColumns:['id'],onDelete:'a',onUpdate:'a',validated:true,
  });
  expect(metadata.indexes.find(i => i.table === 'log_atividade' && i.name === 'idx_log_atividade_solicitacao_viagem_id')?.definition)
    .toBe('CREATE INDEX idx_log_atividade_solicitacao_viagem_id ON public.log_atividade USING btree (solicitacao_viagem_id)');
});

test('a geração detecta drift de privilégio e volta a passar após restauração', async () => {
  await generate(true);
  try {
    await sql`revoke select on public.usuario from anon`;
    await expect(generate(true)).rejects.toThrow('Drift estrutural');
  } finally {
    await sql`grant select on public.usuario to anon`;
  }
  await generate(true);
});

test('grants locais reproduzem exposição auditada sem consultar dados reais', async () => {
  const [access] = await sql`select has_table_privilege('anon', 'public.usuario', 'SELECT') as read,
    has_table_privilege('authenticated', 'public.usuario', 'UPDATE') as write`;
  expect(access).toEqual({ read: true, write: true });
});
