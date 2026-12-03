# SCRUM-278 — Ensaio isolado de saneamento

O ensaio usa somente fixtures fictícias no PostgreSQL identificado pelo harness do repositório. O teste entra na suíte `test:db`. Ele não recebe planilhas, credenciais ou URLs remotas e não é um importador de produção.

## Execução

Na raiz do clone destinado ao teste, com o Docker disponível:

~~~sh
npm ci
npm run db:test:start
npm run db:test:prepare
npm run test:db
~~~

Para executar somente o ensaio, depois de preparar o mesmo banco:

~~~sh
npx vitest run backend/tests/database/roster-rehearsal-s11.test.ts
~~~

Use o mesmo perfil de teste em todos os comandos se o clone já tiver um banco dedicado identificado pelo harness.

## Casos e resultados esperados

| Caso | Evidência |
| --- | --- |
| Aplicar o lote pela primeira vez | Um motorista e um veículo criados. Um veículo existente conciliado pela placa normalizada. A CNH normalizada identifica o motorista existente e preserva seu cadastro. |
| Aplicar o mesmo lote outra vez | Nenhuma inserção ou alteração. Contagens, registros do ensaio e vínculo da viagem idênticos. |
| Preservar o cadastro existente | Placa original, tipo, manutenção e vínculo da viagem preservados. Veículo ausente da fonte permanece como estava. Marca e ano permanecem nulos no novo cadastro quando ausentes. A lotação zero fica zero. |
| Rejeitar chave ambígua | Dois registros com a mesma chave na entrada ou duas placas equivalentes no destino interrompem o lote antes de alterar os cadastros. |
| Reverter falha após escrita | Uma capacidade de tanque zero viola a restrição após a inserção de um motorista no mesmo lote. O savepoint reverte a inserção e restaura o estado anterior. |

## Retorno e exclusão

A ausência de uma linha na entrada não autoriza excluir nem inativar o registro existente. A identificação normalizada serve para comparar chaves e preserva a representação do cadastro existente. Uma correspondência ambígua fica para revisão.

O teste reverte a transação externa ao terminar e consulta as tabelas para confirmar que nenhuma fixture ficou gravada. Os IDs artificiais explícitos evitam consumir as sequências. O retorno comprovado neste ensaio vale para uma transação ainda aberta. Uma carga efetiva após commit exige procedimento próprio, identificação do lote e estratégia de recuperação revisada na SCRUM-280.
