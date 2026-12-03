import { afterAll, expect, test } from 'vitest';
import type { TransactionSql } from 'postgres';
import { verifiedSql } from '../../src/database/scripts/verify-test-db.js';

const sql = await verifiedSql();
afterAll(() => sql.end());

async function reconcile(tx: TransactionSql) {
  const [conflicts] = await tx`
    SELECT EXISTS (
      SELECT key FROM roster_vehicles GROUP BY key HAVING count(*) > 1
      UNION ALL
      SELECT key FROM roster_drivers GROUP BY key HAVING count(*) > 1
      UNION ALL
      SELECT s.key FROM roster_vehicles s JOIN public.veiculo v
        ON upper(regexp_replace(v.placa, '[^[:alnum:]]', '', 'g')) = s.key
      GROUP BY s.key HAVING count(*) > 1
      UNION ALL
      SELECT s.key FROM roster_drivers s JOIN public.motorista m
        ON regexp_replace(m.cnh, '[^0-9]', '', 'g') = s.key
      GROUP BY s.key HAVING count(*) > 1
    ) AS present
  `;
  if (conflicts.present) throw new Error('Chave cadastral normalizada ambígua.');
  const drivers = await tx`
    INSERT INTO public.motorista (id, nome, cnh, categoria_cnh, validade_cnh, grupo_operacional)
    SELECT s.id, s.nome, s.cnh, s.categoria, DATE '2030-01-01', s.grupo
    FROM roster_drivers s WHERE NOT EXISTS (
      SELECT FROM public.motorista m WHERE regexp_replace(m.cnh, '[^0-9]', '', 'g') = s.key
    )
  `;
  const vehicles = await tx`
    INSERT INTO public.veiculo (id, placa, modelo, tipo, ativo, capacidade_tanque, capacidade_passageiros)
    SELECT s.id, s.placa, s.modelo, s.tipo, s.ativo, s.tanque, s.passageiros
    FROM roster_vehicles s WHERE NOT EXISTS (
      SELECT FROM public.veiculo v WHERE upper(regexp_replace(v.placa, '[^[:alnum:]]', '', 'g')) = s.key
    )
  `;
  const updated = await tx`
    UPDATE public.veiculo v SET modelo = s.modelo, ativo = s.ativo,
      capacidade_tanque = s.tanque, capacidade_passageiros = s.passageiros,
      status = CASE WHEN NOT s.ativo AND (v.status IS NULL OR v.status = 'DISPONIVEL')
                    THEN 'INDISPONIVEL'::public.status_veiculo ELSE v.status END
    FROM roster_vehicles s
    WHERE upper(regexp_replace(v.placa, '[^[:alnum:]]', '', 'g')) = s.key
      AND (v.modelo, v.ativo, v.capacidade_tanque, v.capacidade_passageiros, v.status)
          IS DISTINCT FROM (s.modelo, s.ativo, s.tanque, s.passageiros,
            CASE WHEN NOT s.ativo AND (v.status IS NULL OR v.status = 'DISPONIVEL')
                 THEN 'INDISPONIVEL'::public.status_veiculo ELSE v.status END)
  `;
  return [drivers.count, vehicles.count, updated.count];
}

async function snapshot(tx: TransactionSql) {
  const [row] = await tx`
    SELECT
      (SELECT count(*)::int FROM public.motorista) AS drivers,
      (SELECT count(*)::int FROM public.veiculo) AS vehicles,
      (SELECT jsonb_agg(to_jsonb(m) ORDER BY m.id) FROM public.motorista m WHERE m.id BETWEEN -27809 AND -27801) AS roster_drivers,
      (SELECT jsonb_agg(to_jsonb(v) ORDER BY v.id) FROM public.veiculo v WHERE v.id BETWEEN -27809 AND -27801) AS roster_vehicles,
      (SELECT jsonb_agg(to_jsonb(t) ORDER BY t.id) FROM public.viagem t WHERE t.id = -27801) AS trips
  `;
  return row;
}

test('SCRUM-278 reconcilia duas vezes, preserva vínculos e reverte o lote com conflito', async () => {
  const rollback = new Error('Encerrar ensaio sem persistir fixtures.');
  await expect(sql.begin(async tx => {
    await tx`CREATE TEMP TABLE roster_drivers
      (id bigint, key text, nome text, cnh text, categoria text, grupo text) ON COMMIT DROP`;
    await tx`CREATE TEMP TABLE roster_vehicles
      (id bigint, key text, placa text, modelo text, tipo public.tipo_veiculo,
       ativo boolean, tanque numeric, passageiros integer) ON COMMIT DROP`;

    await tx`INSERT INTO public.motorista (id, nome, cnh, categoria_cnh, validade_cnh)
      VALUES (-27801, 'Fixture legada', '000.027.801-01', 'B', DATE '2030-01-01')`;
    await tx`INSERT INTO public.veiculo (id, placa, modelo, tipo, status) VALUES
      (-27801, 'T278-001', 'Fixture legada', 'VAN', 'EM_MANUTENCAO'),
      (-27802, 'T278-002', 'Fixture ausente da fonte', 'VAN', 'DISPONIVEL')`;
    await tx`INSERT INTO public.solicitacao_viagem (id, codigo, origem, destino, data_hora_saida, status)
      VALUES (-27801, 'T278-TRP', 'Origem fictícia', 'Destino fictício', TIMESTAMP '2030-01-01 09:00', 'AGENDADA')`;
    await tx`INSERT INTO public.viagem (id, solicitacao_id, motorista_id, veiculo_id)
      VALUES (-27801, -27801, -27801, -27801)`;
    await tx`INSERT INTO roster_drivers VALUES
      (-27803, '00002780101', 'Candidato já cadastrado', '00002780101', 'AB', 'AMBOS'),
      (-27804, '00002780401', 'Fixture nova', '00002780401', 'AD', 'SVO')`;
    await tx`INSERT INTO roster_vehicles VALUES
      (-27803, 'T278001', 'T278001', 'Fixture conciliada', 'PASSEIO', false, 50, 0),
      (-27804, 'T278004', 'T278004', 'Fixture nova', 'PASSEIO', true, 60, 4)`;

    const before = await snapshot(tx);
    expect(await reconcile(tx)).toEqual([1, 1, 1]);
    const first = await snapshot(tx);
    expect(first.drivers).toBe(before.drivers + 1);
    expect(first.vehicles).toBe(before.vehicles + 1);
    expect(first.trips).toEqual(before.trips);
    expect(first.roster_drivers.find((row: { id: number }) => row.id === -27801))
      .toEqual(before.roster_drivers[0]);
    expect(first.roster_vehicles.find((row: { id: number }) => row.id === -27802))
      .toEqual(before.roster_vehicles[0]);
    expect(first.roster_vehicles.find((row: { id: number }) => row.id === -27801))
      .toMatchObject({ placa: 'T278-001', tipo: 'VAN', ativo: false, status: 'EM_MANUTENCAO', capacidade_passageiros: 0 });
    expect(first.roster_vehicles.find((row: { id: number }) => row.id === -27804))
      .toMatchObject({ marca: null, ano: null });
    expect(await reconcile(tx)).toEqual([0, 0, 0]);
    expect(await snapshot(tx)).toEqual(first);

    await expect(tx.savepoint(async sp => {
      await sp`INSERT INTO roster_vehicles VALUES (-27806, 'T278001', 'T278-001', 'Duplicado', 'VAN', true, 50, 3)`;
      await reconcile(sp);
    })).rejects.toThrow('Chave cadastral normalizada ambígua.');

    await expect(tx.savepoint(async sp => {
      await sp`INSERT INTO public.veiculo (id, placa, modelo, tipo)
        VALUES (-27806, 'T278001', 'Segundo cadastro para a mesma chave', 'VAN')`;
      await reconcile(sp);
    })).rejects.toThrow('Chave cadastral normalizada ambígua.');

    await expect(tx.savepoint(async sp => {
      await sp`INSERT INTO roster_drivers VALUES
        (-27807, '00002780701', 'Fixture para rollback', '00002780701', 'AB', 'AMBOS')`;
      await sp`INSERT INTO roster_vehicles VALUES
        (-27807, 'T278007', 'T278007', 'Tanque inválido', 'PASSEIO', true, 0, 4)`;
      await reconcile(sp);
    })).rejects.toMatchObject({ code: '23514', constraint_name: 'veiculo_capacidade_tanque_check' });
    expect(await snapshot(tx)).toEqual(first);
    throw rollback;
  })).rejects.toBe(rollback);

  const [remaining] = await sql`
    SELECT NOT EXISTS (SELECT FROM public.motorista WHERE id BETWEEN -27809 AND -27801)
      AND NOT EXISTS (SELECT FROM public.veiculo WHERE id BETWEEN -27809 AND -27801)
      AND NOT EXISTS (SELECT FROM public.viagem WHERE id = -27801)
      AND NOT EXISTS (SELECT FROM public.solicitacao_viagem WHERE id = -27801) AS clean
  `;
  expect(remaining.clean).toBe(true);
});
