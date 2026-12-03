import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterAll, expect, test } from 'vitest';
import { root, verifiedSql } from '../../src/database/scripts/verify-test-db.js';

const sql = await verifiedSql();
const admin = await verifiedSql(true);
afterAll(async () => { await Promise.all([sql.end(), admin.end()]); });

function sqlDaRevisao(diretorio: 'migrations' | 'rollbacks') {
  const arquivo = resolve(root, 'backend/src/database/supabase', diretorio,
    '20261203170004_db_s11_02_a_fornecedores_locacao.sql');
  const fonte = readFileSync(arquivo, 'utf8');
  const sqlInterno = fonte.match(/^BEGIN;\s*([\s\S]*?)\s*COMMIT;\s*$/)?.[1];
  if (!sqlInterno) throw new Error('Esperado SQL com transação explícita.');
  return sqlInterno;
}

test('preserva veículo legado e restringe vínculo novo a fornecedor existente e veículo locado', async () => {
  const voltar = new Error('reverter fixtures');
  await expect(sql.begin(async tx => {
    await tx`INSERT INTO public.veiculo (id, placa, modelo, tipo, vinculo, fornecedor_locacao)
      VALUES (-28901, 'T289001', 'Fixture locado', 'PASSEIO', 'LOCADO', 'Locadora legada')`;
    await tx`INSERT INTO public.fornecedor_locacao (id, razao_social, nome_fantasia, cnpj, telefone, email, endereco)
      VALUES (-28901, 'Fixture Locadora Ltda', 'Fixture Locadora', '12ABC34501DE35',
        '00000000000', 'fixture@example.invalid', 'Endereço fictício')`;
    const [legado] = await tx`SELECT fornecedor_locacao, fornecedor_locacao_id FROM public.veiculo WHERE id = -28901`;
    expect(legado).toEqual({ fornecedor_locacao: 'Locadora legada', fornecedor_locacao_id: null });

    await expect(tx.savepoint(sp => sp`UPDATE public.veiculo SET fornecedor_locacao_id = -28902 WHERE id = -28901`))
      .rejects.toMatchObject({ code: '23503', constraint_name: 'veiculo_fornecedor_locacao_fk' });
    await tx`UPDATE public.veiculo SET fornecedor_locacao_id = -28901 WHERE id = -28901`;
    await expect(tx.savepoint(sp => sp`UPDATE public.veiculo SET vinculo = 'PROPRIO' WHERE id = -28901`))
      .rejects.toMatchObject({ code: '23514', constraint_name: 'veiculo_fornecedor_locacao_vinculo_check' });

    await expect(tx.savepoint(sp => sp`INSERT INTO public.fornecedor_locacao
      (id, razao_social, nome_fantasia, cnpj, telefone, email, endereco)
      SELECT -28902, razao_social, nome_fantasia, cnpj, telefone, email, endereco
      FROM public.fornecedor_locacao WHERE id = -28901`))
      .rejects.toMatchObject({ code: '23505', constraint_name: 'fornecedor_locacao_cnpj_key' });
    await expect(tx.savepoint(sp => sp`UPDATE public.fornecedor_locacao SET cnpj = '12abc34501de35' WHERE id = -28901`))
      .rejects.toMatchObject({ code: '23514', constraint_name: 'fornecedor_locacao_cnpj_formato_check' });

    await tx`UPDATE public.fornecedor_locacao SET ativo = false WHERE id = -28901`;
    const [inativo] = await tx`SELECT f.ativo, v.fornecedor_locacao_id::text AS vinculo
      FROM public.veiculo v JOIN public.fornecedor_locacao f ON f.id = v.fornecedor_locacao_id
      WHERE v.id = -28901`;
    expect(inativo).toEqual({ ativo: false, vinculo: '-28901' });
    await tx`UPDATE public.veiculo SET vinculo = 'PROPRIO', fornecedor_locacao = null, fornecedor_locacao_id = null
      WHERE id = -28901`;
    throw voltar;
  })).rejects.toBe(voltar);
});

test('restringe acesso direto à nova tabela aos privilégios do runtime', async () => {
  const [acesso] = await admin`SELECT
    (SELECT relrowsecurity FROM pg_class WHERE oid = 'public.fornecedor_locacao'::regclass) AS rls,
    has_table_privilege('anon', 'public.fornecedor_locacao', 'SELECT') AS anon_le,
    has_table_privilege('authenticated', 'public.fornecedor_locacao', 'INSERT') AS cliente_escreve,
    has_table_privilege('postgres', 'public.fornecedor_locacao', 'UPDATE') AS runtime_edita,
    has_table_privilege('postgres', 'public.fornecedor_locacao', 'DELETE') AS runtime_exclui`;
  expect(acesso).toEqual({ rls: true, anon_le: false, cliente_escreve: false, runtime_edita: true, runtime_exclui: false });
});

test('rollback recusa tabela com dados e permite reaplicar esquema vazio sem alterar a frota', async () => {
  const voltar = new Error('reverter ensaio de DDL');
  await expect(admin.begin(async tx => {
    const rollback = sqlDaRevisao('rollbacks');
    const [antes] = await tx`SELECT count(*)::int AS total FROM public.veiculo`;
    await tx`INSERT INTO public.fornecedor_locacao (id, razao_social, nome_fantasia, cnpj, telefone, email, endereco)
      VALUES (-28901, 'Fixture', 'Fixture', '12345678000195', '00000000000', 'fixture@example.invalid', 'Endereço fictício')`;
    await expect(tx.savepoint(sp => sp.unsafe(rollback))).rejects.toThrow('Retorno recusado');
    await tx`DELETE FROM public.fornecedor_locacao WHERE id = -28901`;
    await tx.unsafe(rollback);
    const [removida] = await tx`SELECT to_regclass('public.fornecedor_locacao') AS tabela`;
    expect(removida.tabela).toBeNull();
    await tx.unsafe(sqlDaRevisao('migrations'));
    const [depois] = await tx`SELECT count(*)::int AS total FROM public.veiculo`;
    expect(depois).toEqual(antes);
    throw voltar;
  })).rejects.toBe(voltar);
});
