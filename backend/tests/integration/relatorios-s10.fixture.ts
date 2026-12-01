import { verifiedSql } from '../../src/database/scripts/verify-test-db.js';

export const relatorioS10 = { veiculo: 7250001, motorista: 7250001, inicio: '2097-05-01', fim: '2097-05-03', quantidade: 60 };

/** Dados sintéticos exclusivos; o harness verifica container/checkout antes de qualquer escrita. */
export async function prepararRelatoriosS10(cenario: 'padrao' | 'resiliencia' = 'padrao') {
  const resiliencia = cenario === 'resiliencia';
  const deslocamento = resiliencia ? 10000 : 0;
  const motorista = relatorioS10.motorista + deslocamento;
  const veiculo = relatorioS10.veiculo + deslocamento;
  const placa = resiliencia ? 'REL5A11' : 'REL5A10';
  const prefixo = resiliencia ? 'S10-REL-R-' : 'S10-REL-';
  const dia = resiliencia ? '2097-06-02' : '2097-05-02';
  const sql = await verifiedSql();
  try {
    // verifiedSql usa uma única conexão: a trava serializa somente esta fixture entre workers.
    // sql.end libera a trava também quando setup ou limpeza falham.
    await sql`SELECT pg_advisory_lock(225, ${250 + deslocamento})`;
    await sql.begin(async tx => {
      await tx`INSERT INTO public.motorista(id,nome,cnh,categoria_cnh,validade_cnh) VALUES (${motorista},'Relatórios S10 — motorista sintético',${prefixo + motorista},'D','2099-12-31')`;
      await tx`INSERT INTO public.veiculo(id,placa,marca,modelo,ano,tipo) VALUES (${veiculo},${placa},'Fixture','Relatório S10',2026,'PASSEIO')`;
      await tx`INSERT INTO public.solicitacao_viagem(id,codigo,origem,destino,data_hora_saida,status,veiculo_id,motorista_id)
        SELECT ${7251000 + deslocamento}::integer+n,${prefixo}::text||n,'=1+1','São José; "Destino"',${dia + ' 08:00'}::timestamp,'CONCLUIDA',${veiculo},${motorista} FROM generate_series(1,60) n`;
      await tx`INSERT INTO public.viagem(id,solicitacao_id,veiculo_id,motorista_id,status,km_inicial,km_final,data_inicio,data_fim)
        SELECT ${7252000 + deslocamento}::integer+n,${7251000 + deslocamento}::integer+n,${veiculo},${motorista},CASE WHEN n=1 THEN 'AGENDADA'::public.status_viagem ELSE 'CONCLUIDA'::public.status_viagem END,CASE WHEN n=1 THEN NULL ELSE 100 END,
          CASE WHEN n=1 THEN NULL WHEN n=2 THEN 100 ELSE 110 END,${dia + ' 08:00'}::timestamp,${dia + ' 09:00'}::timestamp FROM generate_series(1,60) n`;
      await tx`INSERT INTO public.abastecimento(id,veiculo_id,motorista_id,litragem,valor_total,quilometragem,data_abastecimento,posto)
        VALUES (${7253001 + deslocamento},${veiculo},${motorista},10.25,60.99,110,${dia}::date,'Posto sintético — S10')`;
      await tx`INSERT INTO public.viagem_correcao(id,viagem_id,versao,km_inicial,km_final,justificativa,autor_id,criado_em)
        VALUES (${7254001 + deslocamento},${7252002 + deslocamento},1,100,100,'Correção sintética — relatório',-27001,${dia + 'T12:00:00-03:00'}::timestamptz)`;
      await tx`INSERT INTO public.solicitacao_obito(id,codigo,atendente_id,local_falecimento,endereco_remocao,solicitante_nome,criado_em,status_triagem,triado_por_id,triado_em)
        VALUES (${7255001 + deslocamento},${prefixo + 'SVO'},-27005,'Fixture','Fixture','Fixture',${dia + ' 08:00'}::timestamp,'CONFIRMADA_SVO',-27005,${dia + ' 09:00'}::timestamp)`;
      await tx`INSERT INTO public.ordem_coleta(id,solicitacao_obito_id,veiculo_id,motorista_id,status,km_inicial,km_final,data_inicio,data_fim)
        VALUES (${7256001 + deslocamento},${7255001 + deslocamento},${veiculo},${motorista},'CONCLUIDA',100,110,${dia + ' 10:00'}::timestamp,${dia + ' 11:00'}::timestamp)`;
    });
  } catch (error) { await sql.end(); throw error; }
  return {
    sql,
    async limpar() {
      try {
        const admin = await verifiedSql(true);
        try {
          await admin.begin(async tx => {
            await tx`DELETE FROM public.ordem_coleta WHERE id=${7256001 + deslocamento}`;
            await tx`DELETE FROM public.solicitacao_obito WHERE id=${7255001 + deslocamento}`;
            await tx`DELETE FROM public.viagem_correcao WHERE id=${7254001 + deslocamento}`;
            await tx`DELETE FROM public.abastecimento WHERE id=${7253001 + deslocamento}`;
            await tx`DELETE FROM public.viagem WHERE id BETWEEN ${7252001 + deslocamento} AND ${7252060 + deslocamento}`;
            await tx`DELETE FROM public.solicitacao_viagem WHERE id BETWEEN ${7251001 + deslocamento} AND ${7251060 + deslocamento}`;
            await tx`DELETE FROM public.veiculo WHERE id=${veiculo}`;
            await tx`DELETE FROM public.motorista WHERE id=${motorista}`;
          });
        } finally { await admin.end(); }
      } finally { await sql.end(); }
    },
  };
}
