# SCRUM-298 — Diagnóstico do grupo operacional de motoristas

Sprint 12 (04 a 10/12/2026) · [SCRUM-295](https://unit-tiradentes.atlassian.net/browse/SCRUM-295) · [SCRUM-298](https://unit-tiradentes.atlassian.net/browse/SCRUM-298) · [SCRUM-100](https://unit-tiradentes.atlassian.net/browse/SCRUM-100)

Base analisada: `b918f441b9b77fdd0f6c6722b15b8cae4796abad`. Critérios funcionais fornecidos no diagnóstico e na autorização da tarefa.

## Banco e dados legados

A [migration 20261202172414](../../backend/src/database/supabase/migrations/20261202172414_db_s11_01_a_roster_fields.sql) adicionou `public.motorista.grupo_operacional` como `text` anulável e sem default. O CHECK permite `SVO`, `ADMINISTRATIVO`, `AMBOS` ou `NULL`. O [snapshot](../database/schema.sql) e o [DER](../database/der.mmd) refletem a mesma estrutura. A migration não faz backfill. O [ensaio de upgrade](../../backend/src/database/scripts/rehearse-test-restore.ts) verifica a preservação dos valores nulos no legado.

| Grupo | Motoristas |
| --- | ---: |
| ADMINISTRATIVO | 9 |
| AMBOS | 5 |
| SVO | 2 |
| Não informado (NULL) | 15 |
| **Total** | **31** |

Origem: consulta agregada READ ONLY executada manualmente pelo responsável no Supabase compartilhado, com os totais informados nesta tarefa. Os totais representam aquele momento. O diagnóstico não abriu conexão com o compartilhado.

`grupo_operacional` é o sinalizador existente adequado. Não foi identificada necessidade de nova coluna, flag, migration ou backfill. `veiculo.is_svo` continua restrito à classificação do veículo.

## Paridade atual

| Critério | Estado na base | Localização e constatação |
| --- | --- | --- |
| Catálogo e DTO de resposta | Atendido | [Controller, linhas 122–149](../../backend/src/modules/motoristas/motoristas.controller.ts) seleciona `m.*`, incluindo grupo. [Schema, linha 31](../../backend/src/modules/motoristas/motoristas.schemas.ts) admite campo opcional e anulável. |
| Cadastro e edição do grupo | Parcial | O campo pode ser devolvido, mas o schema de entrada, o INSERT (linha 357), o UPDATE (linha 552) e o formulário não leem nem persistem a classificação enviada. |
| Exibição de grupo e do legado | Parcial | Banco e DTO conservam a ausência. A [tela](../../frontend/src/pages/motorista/Motoristas.tsx) não exibe o grupo nem o rótulo “Não informado” para este campo. |
| Filtro exato por categoria | Não atendido | O filtro da [Sprint 11](../sprint11/DB-S11-01-C-homologacao-cadastros.md) foi removido da tela em `8c55ddd`. `AMBOS` deve corresponder apenas ao valor `AMBOS`. |
| Busca, disponibilidade, CNH e reset | Parcial | A tela combina esses filtros localmente (linhas 418–432) e oferece limpeza (linha 965). Falta incluir o grupo e restaurar todos os registros ao limpar. |
| Paginação e total no servidor | Inaplicável à arquitetura atual | [GET /api/motoristas](../api/motoristas.md) retorna o array `{data}` inteiro. O [cliente](../../frontend/src/shared/services/motoristas.service.ts) filtra na tela. O endpoint não possui total nem paginação. Escalas, impedimentos e transições têm operações e paginação próprias. |
| Elegibilidade SVO | Não atendido | [Candidatos e despacho](../../backend/src/modules/svo/svo.operacional.repository.ts) verificam disponibilidade, CNH, ocupação e impedimentos. Falta aplicar `SVO` ou `AMBOS` nos dois pontos. |
| Elegibilidade administrativa | Não atendido | [Seleção, agendamento e reagendamento](../../backend/src/modules/alocacao/alocacao.repository.ts) checam disponibilidade, reservas e impedimentos, sem consultar o grupo. Falta aplicar `ADMINISTRATIVO` ou `AMBOS` nos pontos de seleção e gravação. |

O catálogo cadastral é autorizado para ADM, GESTOR_FROTA e ATENDENTE_SVO, com projeção reduzida para o último. POST e PUT/PATCH são restritos a ADM e GESTOR_FROTA. O detalhe cadastral usa o registro da listagem. Os bloqueios operacionais continuam sob responsabilidade dos módulos que já aplicam os locks e verificam os impedimentos. O filtro cadastral e a elegibilidade têm semânticas distintas.

## Decisão operacional aprovada

| Grupo | Chamados SVO | Viagens administrativas |
| --- | --- | --- |
| SVO | Sim | Não |
| ADMINISTRATIVO | Não | Sim |
| AMBOS | Sim | Sim |
| NULL | Sim | Sim |

O grupo é apenas um critério adicional. Para NULL, os dois fluxos conservam os critérios de elegibilidade atuais. No cadastro, NULL continua “Não informado”. As 15 linhas legadas permanecem sem classificação presumida. Reservas, viagens e alocações existentes ficam preservadas.

## Plano mínimo da SCRUM-299

Trabalho que pode começar após autorização de implementação:

1. Restaurar a comparação exata na filtragem local. Combinar grupo com busca, disponibilidade e categoria CNH, preservar os demais filtros na limpeza individual, restaurar a lista completa na limpeza geral, mostrar a contagem do conjunto filtrado e exibir grupo ausente como “Não informado”.
2. Validar e persistir as três categorias no POST e PUT/PATCH, preservando compatibilidade com corpos antigos e o valor existente quando o campo for omitido na edição. Atualizar a fonte do contrato e regenerar OpenAPI e cliente pelos comandos oficiais.
3. Aplicar a matriz aprovada ao seletor e à validação transacional de cada fluxo, preservando locks, CNH, escala, disponibilidade, ocupação e impedimentos. Não reclassificar nem alterar reservas, viagens ou alocações já existentes.
4. Acrescentar provas dirigidas de persistência, DTO, valor inválido, filtro das três categorias, combinação com demais filtros, contagem, limpeza individual e geral, legado e concordância entre seleção e validação transacional.

Decisões pendentes:

- Confirmar se o formulário poderá limpar uma classificação com `null` explícito. A omissão em edição preserva o valor.
- Manter o catálogo local. Só propor paginação no servidor se houver requisito comprovado. Nesse caso, a consulta paginada e a contagem devem compartilhar o mesmo predicado e preservar o contrato dos consumidores existentes.


## Ambiente isolado e linha de base

Perfil oficial `s12-grupo-operacional`, vinculado ao clone `FSPH-sprint12-main`. O provisionador verificou a porta livre e a ausência de recursos preexistentes. Container, volume e rede exclusivos `fsph-s12-grupo-operacional-2026`, banco `fsph_s12_grupo_operacional`, publicado apenas em `127.0.0.1:55534`, em Docker Desktop 29.9.2 com engine Linux. O harness validou checkout, manifesto, container, imagem, volume, rede, porta e marcador do banco antes da preparação.

| Verificação | Resultado |
| --- | --- |
| `npm.cmd run db:test:s9-full:provision -- --s12-only` | Exit 0. Ambiente dedicado provisionado e identidade verificada antes de migrations ou fixtures. |
| `npm.cmd run db:test:start` | Exit 0. Identidade confirmada novamente. |
| `npm.cmd run db:test:prepare` | Exit 1. O ledger registrou 22 de 23 migrations, até `20261203170004_db_s11_02_a_fornecedores_locacao.sql`. |
| Seed oficial | Após verificar a identidade e os 22 registros do ledger, `seed.sql` foi executado em transação no banco isolado. Cinco contas sintéticas ativas confirmadas. |
| Motoristas cadastral | 16/16 aprovados, com mocks de persistência. |
| Motoristas/disponibilidade S10, Solicitações (aceite e HTTP), SVO Operacional, ensaio cadastral e perfis do harness | 123/123 aprovados em seis arquivos, no schema parcial verificado. |
| Playwright de Motoristas | Exit 1 no bootstrap. Cinco casos descobertos, incluindo 390, 768 e 1280 px. Nenhum cenário iniciado. A guarda bloqueou o servidor porque a migration de Multas não consta no ledger. |
| `api:check` e `client:check`, na base anteriormente conferida | `api:check` exit 1. O cabeçalho versionado de `docs/api/inventory.md` informa 126 operações e o gerador conta 127, com as mesmas linhas na tabela. `client:check` exit 0. Divergência preservada para eventual regeneração oficial na SCRUM-299. |

O PostgreSQL devolveu `42601` ao aplicar [20261207100000_db_s12_multas_recebidas.sql](../../backend/src/database/supabase/migrations/20261207100000_db_s12_multas_recebidas.sql), no fechamento do CREATE TABLE (linha 38). A expressão do CHECK `multa_recebida_arquivo_check` abre um parêntese no ramo OR da linha 29 que permanece sem fechamento antes do fim da tabela. O SQL é da base analisada. A migration, o ledger e a guarda do E2E permaneceram íntegros. A correção de Multas exige coordenação fora desta subtarefa.

O [Playwright de Motoristas](../../tests/e2e/motoristas.spec.ts) procura o filtro de grupo nas linhas 58–65. A ausência do seletor já foi confirmada no diff da base e a reprodução na interface continua bloqueada pelo bootstrap. O cenário existente muda o grupo por SQL e não comprova cadastro pela API. Os testes executados comprovam a linha de base cadastral e os bloqueios operacionais atuais. A nova matriz de elegibilidade, gravação do grupo e semântica de filtro, reset e contagem ficam para a SCRUM-299.

## Validação final — linha de base e candidata

A linha de base foi medida em `b918f441b9b77fdd0f6c6722b15b8cae4796abad`. A base atualizada para a entrega documental é `9ea127cdc3356588da4485d5c8beeb8db74c7a60` ([PR #131](https://github.com/rukioi/FSPH_RESIDENCIA-EM-SOFTWARE-IA_SQUAD-22/pull/131)). A atualização incluiu o ajuste de permissões de anexos e não altera o diagnóstico do grupo operacional. Na linha de base da SCRUM-298, 139 testes dirigidos passaram com 22 migrations no banco exclusivo. O E2E não iniciou porque a migration de Multas falhou com 42601. O inventário da API divergente naquela base foi corrigido pela regeneração oficial na candidata da SCRUM-299.

A candidata `feat/s12-scrum-299-grupo-operacional-motoristas` implementa cadastro, edição, exibição e filtro local e aplica a matriz aprovada na seleção e na validação transacional. Omissão em edição preserva o valor existente; null explícito em edição retorna 400 enquanto a remoção de classificação aguarda decisão. Os bloqueios existentes e o recorte geral do dashboard foram preservados.

A homologação histórica da SCRUM-299 usou a worktree `FSPH-sprint12-homologacao299`, com HEAD destacado em `b918f441b9b77fdd0f6c6722b15b8cae4796abad` e o diff local da candidata. Esse SHA identifica a base do ensaio. O diff da candidata e a adaptação local do harness não formavam um commit próprio. A worktree usou o perfil `s12-homologacao299`, vinculado ao PostgreSQL isolado na porta 55536. Na cópia histórica, acrescentou-se somente o parêntese de fechamento no CHECK de arquivo da migration de Multas, além dos três ajustes locais de harness.

As 23 migrations abaixo constam no ledger do perfil histórico. Os checksums conferem com os arquivos da worktree, incluindo a versão local da migration de Multas. A migration `20261210101018_fix_anexo_foreign_key_lock.sql`, presente na base documental `9ea127c` após o PR #131, está ausente desse ledger.

```text
20261030000000_baseline.sql
20261103000000_db_s7_01_svo_triagem.sql
20261104000000_add_finalidade_solicitacao_viagem.sql
20261104000001_add_status_aprovada.sql
20261104000002_add_retorno_previsto.sql
20261104000003_add_solicitacao_viagem_id_log_atividade.sql
20261105000000_add_solicitacoes_query_indexes.sql
20261109000000_add_abastecimento_comprovante.sql
20261109100000_add_notificacoes.sql
20261109200000_db_s8_01_viagem_execucao.sql
20261111000000_add_tipo_evento_log_atividade.sql
20261112000000_db_s9_02_documentos_evidencias.sql
20261113000000_db_s9_01_abastecimentos_rf40.sql
20261114000000_db_s9_01_abastecimentos_rf40_validate.sql
20261123000000_db_s10_02_manutencao_veiculo.sql
20261123000100_be_s10_02_a_historico_cancelamento_reativacao.sql
20261124000000_be_s10_02_c_manutencao_alerta_revisao.sql
20261124000100_db_s10_03_escalas_aptidao_motoristas.sql
20261126000000_db_s10_02_datas_civis_manutencao.sql
20261202172414_db_s11_01_a_roster_fields.sql
20261202172625_db_s11_01_a_vehicle_tank_capacity.sql
20261203170004_db_s11_02_a_fornecedores_locacao.sql
20261207100000_db_s12_multas_recebidas.sql
```

| Critério | Resultado final |
| --- | --- |
| Diagnóstico, grupos existentes e preservação do legado | Concluído. Totais agregados acima e regra aprovada de elegibilidade para NULL. |
| Cadastro, edição, RBAC, seleção institucional e SVO, agendamento e reagendamento | Comprovados no ambiente isolado da homologação histórica, com as 23 migrations acima. 164/164 testes dirigidos em nove arquivos de Motoristas, Solicitações, SVO, Dashboard e concorrência. |
| Filtro local, contagem, limpeza, formulário e detalhe | Seis cenários Playwright aprovados na homologação condicionada, incluindo 390, 768 e 1280 px. Os cenários legados usavam fixtures sem a conta obrigatória de motorista e uma mensagem de cadastro sem vínculo. Foram atualizados para testar a conta sintética real e confirmar o vínculo, mantendo as asserções de comportamento. |
| Contratos gerados e verificações estáticas | api:check, client:check, lint, typecheck, build e diff check aprovados na candidata. |
| CI da main | A preparação oficial ainda depende da correção de Multas. Após a correção local, db:docs:check detectou somente adições de Multas ausentes no snapshot. A suíte geral da CI inclui quatro falhas contratuais reproduzidas na base: dois inventários de rotas desatualizados e duas divergências históricas em GET /api/svo/dashboard. |

Os 164/164 testes e os seis cenários Playwright dessa rodada correspondem à cadeia de 23 migrations, com a correção local de Multas. As verificações posteriores com 24 migrations ocorreram em outro PostgreSQL descartável, na integração do PR #130 com a main que já continha o #131 e, depois, na candidata final da SCRUM-299 sobre o merge `dda8ce55d6eecc3cdc928e80b6ee780feaa68efd`. Essas rodadas têm resultados próprios. Os testes históricos também não substituem a CI do SHA publicado.

**Escopo da SCRUM-298.** A entrega é este documento. Os três ajustes locais de harness são necessários para isolar testes simultâneos neste computador e permanecem preservados fora do escopo de publicação da subtarefa. A CI já possui um perfil próprio. Os arquivos de produto e testes da SCRUM-299 continuam na branch separada.

**Homologação compartilhada, após autorização.** Confirmar SHA, identidade do banco em leitura e totais agregados de grupo sem identificadores. Iniciar com consultas autorizadas para lista, detalhe, filtro, contagem, agenda e recursos SVO, bloqueando também mutações automáticas disparadas pela interface. Registrar capturas sem nomes, e-mails, CPF, CNH ou tokens. Cadastro, edição, despacho, agendamento e concorrência têm prova no isolado. Uma homologação que precise escrever no compartilhado depende de autorização específica e de fixtures com encerramento definido.
