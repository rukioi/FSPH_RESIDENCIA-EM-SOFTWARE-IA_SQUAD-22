# Banco reproduzível — T1 (#27)

O banco da aplicação permanece no Supabase. Esta entrega reproduz seu esquema
em uma instância **local descartável do Supabase CLI**, exclusivamente para testes.
Nenhum comando deste fluxo aplica migrations, seed ou reparo de histórico remoto.

## Preparação do zero

Requisitos: Node/npm conforme README da raiz, Docker Desktop com engine Linux
iniciada e portas 55430–55432 livres. A Supabase CLI está fixada no lockfile;
não é necessária instalação global nem conexão com uma conta Supabase.

Execute na raiz deste checkout:

```sh
npm ci
npm run db:test:start
npm run db:test:prepare
npm run db:docs:generate
npm run db:docs:check
npm run test:db
npm run lint
npm run typecheck
npm test
npm run build
npm run test:e2e
```

A CLI recebe sempre `--workdir backend/src/database`. Sua única raiz é
`backend/src/database/supabase`. A aplicação automática de migrations e seed na
CLI está desligada: o harness verifica a identidade antes de aplicar SQL.
O projeto Docker é `fsph-t1-isolated-2026`; o banco dedicado é `fsph_t1_baseline`,
na porta 55432. API, Studio, Auth, Storage e demais serviços estão desativados.

O primeiro start recusa container ou volume anterior com esse identificador.
Após provisionar, registra ID do container, caminho do checkout e nonce não secreto
em `.test-db/provision.json`; o nonce também identifica o banco via comentário.
Starts seguintes apenas verificam e reutilizam a mesma instância.
Se Docker/container estiver parado ou a identidade tiver sido perdida, o harness
falha sem adotar outro banco. Não apague volumes nem refaça marcadores para contornar
essa verificação; preserve a instância para diagnóstico.

Nenhum comando aceita URL arbitrária, mesmo localhost em outra porta ou outro banco.
Uma `DATABASE_URL` herdada diferente do alvo fixo é recusada antes de abrir conexão.
O harness verifica ID, label, nome, porta publicada e marcador antes de DDL/DML.
Não configure esses comandos com a conexão compartilhada.

## Aplicação incremental e fixtures

`db:test:prepare` aplica arquivos novos ordenados por nome, cada um em sua própria
transação, com seu registro SHA-256 em `fsph_test_harness.migrations` (finais de
linha normalizados para LF entre Windows/Linux). Uma conexão reservada mantém
advisory lock de sessão durante todas as transações. O histórico completo é
conferido antes de executar arquivos pendentes. Hash divergente provoca erro;
não há reset, repair ou reaplicação de DDL. O seed roda em transação separada,
somente depois dos commits das migrations, permitindo usar APROVADA após o commit
do ALTER TYPE. Falha posterior preserva migrations anteriores já confirmadas;
nova preparação retoma pelos arquivos pendentes. A baseline falha se encontrar tabelas já existentes:
não é um mecanismo de reconciliação para banco existente.

Fixtures usam IDs negativos reservados de -27099 a -27001, nomes explícitos,
e-mails `example.invalid`, datas fixas e hash bcrypt exclusivamente artificial.
A senha das fixtures é `T1-fixture-2026!`. Elas cobrem todos os perfis e valores
dos oito enums; não representam combinações ou regras de alocação aprovadas.
O seed não avança sequências positivas e `ON CONFLICT (id) DO NOTHING` permite
repetição. Testes adicionais usam transações com rollback e IDs próprios.
Nenhuma linha operacional foi consultada ou exportada.

A fixture -27007 cobre APROVADA sem motorista/veículo artificiais. As quatro
migrations incrementais da Sprint 7 não foram reescritas. Os testes de schema
exigem os novos campos nullable, a posição de APROVADA no enum, CHECK de retorno,
FK e índice da auditoria, além da igualdade integral com o snapshot gerado. As
contagens são derivadas desse snapshot, não substituídas por números adivinhados.

Os artefatos versionados schema.sql, schema-metadata.json e der.mmd já incluem
a evolução SVO e as quatro migrations institucionais da Sprint 7. Foram gerados
dos catálogos do PostgreSQL 17 Docker isolado; db:docs:check passou sem drift.
O snapshot atual contém 10 tabelas, 109 colunas, 8 enums, 42 constraints e 27 índices,
conforme schema-metadata.json. Os testes preservam a comparação integral de
metadados; mocks não substituem a prova real de banco.

A aplicação manual informada no Supabase ainda exige inspeção de equivalência
e reconciliação do histórico antes de qualquer rollout. O
[procedimento obrigatório](./sprint7-reconciliacao.md) contém consultas somente de
leitura, critérios de parada e responsabilidades. O schema compartilhado não foi
consultado nem corrigido por esta validação; não reaplicar a baseline ou o CHECK
existente. As migrations e seus hashes permanecem imutáveis.

## Esquema auditado e proveniência

Fonte: catálogos do Supabase conectado, consultados em leitura pelo MCP em
30/10/2026, como `supabase_read_only_user`, PostgreSQL 17.11.
Foram capturados tipos completos via `format_type`, defaults, enums em ordem,
sequências (sem valores correntes), proprietários, ACLs de objetos/schema/defaults,
constraints com validação e ações, índices, RLS, policies e triggers não internos.
A captura histórica da baseline contém 10 tabelas, 99 colunas, 7 enums, 36 constraints
e 19 índices PK/UNIQUE; esses números não representam o snapshot atual, evoluído
pelos incrementais descritos acima.
Nenhum trigger público não interno ou policy pública foi encontrado.
Uma consulta complementar confirmou ausência de ACLs por coluna, rotinas em public
e defaults globais de ACL para postgres/supabase_admin fora do schema public.

Os tamanhos de varchar e `numeric(10,2)` foram confirmados no catálogo completo;
o resumo inicial da issue mãe não incluía todos os modificadores dos tipos.
As duas FKs divergentes de auditoria e o CHECK de vínculo VALIDADO são preservados.
RLS continua desligada e os grants amplos para anon/authenticated/service_role
são reproduzidos. **A baseline NÃO é configuração segura para nova publicação.**
A exposição efetiva da Data API não foi comprovada.

Os incrementais antigos foram consolidados na baseline, sem reaplicar ADD COLUMN:

- [arquivo de documentos original](https://github.com/rukioi/FSPH_RESIDENCIA-EM-SOFTWARE-IA_SQUAD-22/blob/fb3a885b033d7d3ab24ef8524a0be8fcabbea90f/backend/migrations/be-s6-02-arquivo-documentos.sql):
  `arquivo_dados`, `arquivo_nome`, `arquivo_tipo`.
- [vínculo de veículos original](https://github.com/rukioi/FSPH_RESIDENCIA-EM-SOFTWARE-IA_SQUAD-22/blob/fb3a885b033d7d3ab24ef8524a0be8fcabbea90f/backend/migrations/be-s6-02-vinculo-veiculos.sql):
  `vinculo`, `fornecedor_locacao` e `veiculo_vinculo_check`.
  O SQL histórico propunha NOT VALID; o catálogo atual comprova validação.

A baseline inicial foi renderizada pelo gerador a partir dessa captura de metadados.
Depois de aplicada localmente, `db:docs:generate` gera schema.sql,
schema-metadata.json e der.mmd exclusivamente dos catálogos locais; não edite esses
artefatos manualmente. `db:docs:check` compara todos os artefatos e detecta drift,
inclusive ACL/RLS, índices, tipos, nullabilidade, defaults e ações de exclusão.
O snapshot permite bootstrap sem MCP. Mudanças futuras usam nova migration local,
seguida de geração, revisão do diff e testes. Nunca use db pull, db push ou repair
remotos neste fluxo.

## Isolamento dos testes e limites do escopo

Vitest verifica o banco antes de carregar os testes e injeta URL fixa, nonce e
JWT_SECRET artificial. Os dois pontos de importação do mesmo pool recusam bootstrap de
teste sem identidade explícita. O servidor e o pool legado deixam de carregar
dotenv em NODE_ENV=test. Playwright usa um bootstrap próprio com ambiente explícito
e não reutiliza servidor existente. Não há fallback para segredos do desenvolvedor.

Os arquivos connection.ts, config/db.ts e server.ts, além da lista inicial de #27,
receberam somente as guardas necessárias para cumprir esse isolamento. A unificação
de bootstrap/pool e o TLS fora dos testes foram entregues na #28: config/db.ts
reexporta connection.ts, sem segundo pool.

| Decisão pendente | Limite preservado em T1 |
| --- | --- |
| D1 (#23) | Não define disponibilidade, alocação ou métricas. |
| D2 (#24) | Não muda ACL/RLS nem revogação; snapshot fiel apenas. |
| D3 (#25) | Não remove FKs, muda exclusão/nullabilidade ou inventa checks. |
| D4 (#26) | Não converte timestamps sem fuso; datas civis permanecem date. |

A baseline não será aplicada em banco existente sem reconciliação revisada.
Reverter código no Git não reverte banco ou permissões. Não há down destrutivo.
A sequência #27–#33 está consolidada no [plano](../reorganization/plan.md).
Somente #33 atualiza o PR final #34.

## Evidências desta entrega — 30/10/2026

Esta seção registra a execução histórica da #27. Resultados atuais e limites de
rollout estão em [validação](../reorganization/validation.md); referências a dois
pools/etapas futuras abaixo descrevem o estado anterior à #28.

- Docker Engine 29.6.2, Supabase CLI 2.122.0 e PostgreSQL local 17.11;
  projeto `fsph-t1-isolated-2026`, banco `fsph_t1_baseline`.
- Comparação integral da captura MCP com o resultado local: igualdade após apenas
  ordenar entradas das ACLs; nenhum tipo, default, grantor, privilégio, índice,
  constraint ou ação de exclusão foi descartado da comparação.
- O gerador preserva a expressão IN do CHECK original para manter a mesma árvore
  de expressão/deparse PostgreSQL. Uma primeira tentativa local de reconstrução
  ficou em outro banco descartável do mesmo container, sem remoção de dados.
- `db:test:start` executado e repetido; `db:test:prepare` executado e repetido,
  sem duplicação de fixtures ou avanço das sequências pelo seed.
- `db:docs:generate` e `db:docs:check` passaram. O teste de drift revoga SELECT
  de anon somente localmente, comprova a falha do check e restaura o privilégio.
- `test:db`: 16 testes reais passaram, incluindo FK (23503), UNIQUE (23505),
  CHECK (23514), caminho feliz, rollback, cobertura dos enums, seed idempotente,
  recusa de URL arbitrária e recusa de histórico de migration divergente.
- `npm test`: 102 testes passaram; `npm run typecheck` inclui agora os testes
  backend e passou; `npm run build` passou.
- `npm run test:e2e`: 5 testes passaram com o bootstrap isolado. Capturas da tela
  de login em 390/768/1280 px foram conferidas visualmente, sem corte/rolagem
  horizontal; ficam em `test-results/`, fora do Git.
- Os três erros de lint preexistentes foram corrigidos com autorização explícita
  do responsável nesta sessão: const em auditoria e dois catches sem parâmetro
  não usado em usuários. Esses controllers legados não mudaram comportamento ou
  contrato HTTP. Essa é a única ampliação adicional do escopo inicial de T1.
  Após essas correções, `npm run lint` passou sem erros.

Limites da prova: nenhuma publicação, migração em banco existente, escrita remota,
linha operacional ou teste da Data API compartilhada. As decisões D1–D4 continuam
pendentes. Os dois pools existentes permanecem para T2; nesta entrega receberam
somente o isolamento necessário aos testes. A infraestrutura de produção não foi
validada por estes testes locais.

## Limite de acesso direto — #29

O snapshot continua reproduzindo grants/RLS auditados; não foi criada migration
ACL porque o papel runtime do backend e a exposição Data API remotos não puderam
ser confirmados sem credenciais. A estratégia mínima é ensaiada exclusivamente
no harness, com papel runtime simulado sem privilégios de dono, revogações e
provas reais de acesso, tudo em transação com rollback. Nenhum gerado foi editado.
Pré-condições e limites de rollout em [segurança](../seguranca.md#identidade-e-autorização-atuais--29).

## Complemento SCRUM-163/164

O incremento 20261105000000_add_solicitacoes_query_indexes.sql adiciona cinco índices
medidos em PostgreSQL isolado, sem editar as quatro migrations institucionais históricas.
[Consultas, planos, limites e rollout](./sprint7-indices.md) documentam as medições
e a reconciliação obrigatória em banco populado. O snapshot foi regenerado com
db:docs:generate depois de todas as migrations no isolado; DER/dicionário não recebem
edições manuais para simular mudanças. Não há alteração executada no Supabase.

Para ensaio em ambiente novo sem dados operacionais, o runner aceita
`npm run db:test:prepare -- --no-seed`. A opção apenas omite a carga de fixtures;
não esvazia uma base existente, não muda o alvo e preserva identidade, hashes,
advisory lock e uma transação por migration. Não executar a suíte usual dependente
do seed nesse estado. Uma validação separada comprovou zero linhas antes de inserir
somente a identidade fictícia necessária ao HTTP, com a base nova preservada.

O fechamento por critério das dez SCRUMs está em [encerramento do backend](../solicitacoes/sprint7-encerramento.md). O preflight de catálogo [inspect-sprint7.sql](../../backend/src/database/scripts/inspect-sprint7.sql) é somente leitura e possui teste real READ ONLY; não substitui a comparação de equivalência nem autoriza reparar o histórico remoto.

## Complemento DB-S8-01 (SCRUM-166)

O incremento `20261109200000_db_s8_01_viagem_execucao.sql` evolui a tabela
existente `viagem`, sem criar outra entidade. Acrescenta:

- criação e validação com autor;
- seis CHECKs NOT VALID de execução;
- as tabelas protegidas `viagem_evidencia` e `viagem_correcao`;
- tipo e demanda em `notificacao`;
- três índices.

A reversão manual fica em `backend/src/database/rollback/`, fora do runner, e
recusa executar se houver dados no modelo novo. O preflight somente leitura é
`scripts/inspect-db-s8-01.sql`. O snapshot foi regenerado com `db:docs:generate`
depois de todas as migrations; inclui também as duas migrations de 09/11 que
estavam pendentes. Ele contém 14 tabelas, 146 colunas, 8 enums, 77 constraints e
39 índices. Não há alteração executada no Supabase.

Ambiente, provas e limites estão em
[sprint8-viagem-execucao](./sprint8-viagem-execucao.md).

## Sprint 10 · Convergência de arquivos

O [inventário de convergência de arquivos](./sprint10-convergencia-arquivos.md)
registra o mapeamento do legado e as condições para o piloto da Sprint 10.

## Sprint 10 — Especificação de manutenção (SCRUM-230)

A [especificação do modelo de manutenção](./sprint10-manutencao-veiculo.md)
registra as propostas e pendências de homologação para DB-S10-02-A.

## Sprint 10 — Histórico de cancelamento e reativação (SCRUM-232)

A [evolução incremental](./sprint10-manutencao-cancelamento-reativacao.md)
documenta o upgrade da SCRUM-231 nos perfis S10, a preservação de histórico,
ACL e RLS, e as provas de rollback. O `s10-clean` partiu das 15 versões já
aplicadas. O schema, o DER e os metadados foram regenerados pelo harness
após o avanço desse alvo para a versão 16.


### SCRUM-234 — Revisão de alertas

A migration 20261124000000 cria a revisão por ocorrência e tipo de alerta.
Os 16 arquivos anteriores e seus rollbacks são preservados. O runner
isolado mantém o corpo da migration e o checksum na mesma transação.
O rollback correspondente é conservador e recusa se houver uma revisão
ou um aviso da nova família. Em rollback de aplicação, preservar a tabela
e desativar o emissor, seguindo os [procedimentos da caixa](../api/notificacoes.md).

### Cadeia consolidada da Sprint 10

A primeira consolidação da Sprint 10 tinha 18 migrations. As três versões de manutenção foram
preservadas, incluindo a correção da FK em 20261124000000. A migration de
Escalas e o rollback foram renumerados para 20261124000100, com conteúdo
SQL preservado.

Nesse marco, a aplicação manual no Supabase compartilhado registrou 18 versões,
24 tabelas públicas e zero constraints ou índices inválidos, conforme a
conferência do responsável. Os scripts de rollback foram mantidos sem
execução nesse ambiente. A candidata confirmou a instalação limpa e o
`db:docs:check` no perfil local `s10-candidata-clean`, porta 55527.

A cadeia atual tem **19 migrations**. A versão adicional
`20261126000000_db_s10_02_datas_civis_manutencao.sql` ajusta duas constraints
de datas civis. No ledger compartilhado, confira 19 versões e a entrada
`20261126000000` com o nome `db_s10_02_datas_civis_manutencao`.

### Identidade para rollback físico

Antes de executar os rollbacks de manutenção, confira em uma transação
READ ONLY o papel efetivo e os proprietários dos objetos envolvidos.

```sql
BEGIN READ ONLY;
SELECT current_database() AS banco, session_user AS papel_login,
       current_user AS papel_efetivo, r.rolsuper, r.rolbypassrls
FROM pg_catalog.pg_roles r WHERE r.rolname = current_user;

SELECT c.relname AS tabela, pg_catalog.pg_get_userbyid(c.relowner) AS proprietario,
       c.relowner = (SELECT oid FROM pg_catalog.pg_roles WHERE rolname = current_user)
         AS executor_e_proprietario
FROM pg_catalog.pg_class c JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
WHERE n.nspname = 'public'
  AND c.relname IN ('manutencao_veiculo', 'manutencao_veiculo_historico',
                    'manutencao_alerta_revisao', 'notificacao')
ORDER BY c.relname;
COMMIT;
```

Use o papel proprietário efetivo para o DDL. Se o executor for diferente,
pare e valide com o responsável as permissões efetivas de cada lock e DDL
antes de reverter. `BYPASSRLS` não autoriza `LOCK ... ACCESS EXCLUSIVE`.
Os privilégios de SELECT e INSERT do histórico são insuficientes para esse
lock. Preserve a suspensão e a drenagem das escritas. As guardas dos
scripts continuam decidindo se a reversão pode prosseguir.


### Reversão física das revisões de alerta

Antes de qualquer reversão física, desligue o emissor em todos os
processos, suspenda as escritas de manutenção e aguarde o fim das
transações em curso. Reabertura, reativação e uma edição relevante
podem escrever revisões mesmo com a flag desligada. Só retome
escritas depois de confirmar que nenhuma instância em execução depende
da tabela. Na reversão apenas da aplicação, preserve a tabela.

### Perfil isolado com o nome anterior da migration de Escalas

Consulte em READ ONLY `fsph_test_harness.migrations` do perfil verificado.
Se existir `20261124000000_db_s10_03_escalas_aptidao_motoristas.sql`,
não use `db:test:prepare` nesse banco. O runner compara nomes completos;
o nome novo pode parecer pendente e tentar recriar as tabelas que já
existem. Preserve esse perfil e seus dados. Escolha um perfil S10 dedicado
e livre na lista do harness, execute `db:test:s10:provision`, confirme
com `db:test:start` e só então execute `db:test:prepare` no novo perfil.
Não edite o ledger antigo. Essa recuperação é exclusiva do harness local.


## Correção do vínculo de anexos no Supabase compartilhado

A migration [20261210101018](../../backend/src/database/supabase/migrations/20261210101018_fix_anexo_foreign_key_lock.sql)
registra a correção de `42501` na criação de `documento_historico` com anexo.
Ao validar a FK, o PostgreSQL usa `FOR KEY SHARE` sob o proprietário da tabela
referenciada. O projeto compartilhado usa `postgres` como proprietário de
`public.anexo` e esse papel estava sem `UPDATE` em qualquer coluna da tabela.

Para esse perfil, o DDL concede `UPDATE (id)` ao proprietário e instala um
trigger que rejeita toda instrução `UPDATE`. RLS, vínculos, conteúdo dos
anexos e permissões dos papéis da Data API são preservados. O histórico do
Supabase já registra essa versão. O arquivo versionado também contempla o
harness, no qual o proprietário `supabase_admin` já consegue adquirir o
bloqueio da FK. Nesse caso a migration termina sem aplicar DDL, de modo que os
artefatos gerados para o harness preservam o esquema existente.

Uma reversão operacional, se necessária, deve primeiro confirmar que o
privilégio de coluna e o trigger vieram desta correção. Em uma transação,
revogue `UPDATE (id)` de `postgres`, remova o trigger
`anexo_bloquear_edicao` e depois a função `public.anexo_bloquear_edicao()`.
A reversão preserva documentos existentes e volta a bloquear novos vínculos
nesse perfil. A reversão de um commit no Git não executa esse SQL.
