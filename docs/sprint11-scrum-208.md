# SCRUM-208 — Runbook de publicação e recuperação

## Pré-requisitos e responsabilidades

A pessoa responsável pelo ambiente confirma o SHA, o contexto Netlify (Deploy
Preview, staging ou produção), a identidade do backend e o destino PostgreSQL.
A pessoa responsável pelo banco autoriza migrations, backup, restore e recuperação.
A equipe de testes valida uma base isolada com FSPH_TEST_PROFILE=s11-backend.
Acesso ao painel e smoke de staging dependem da SCRUM-214. A programação de
lembretes publicados depende da confirmação da SCRUM-281.

Variáveis a conferir por nome e escopo: DATABASE_URL, JWT_SECRET, DB_TLS,
SUPABASE_STORAGE_URL, SUPABASE_STORAGE_SERVICE_KEY e MANUTENCAO_ALERTAS_ATIVOS.
CRON_SECRET se aplica somente ao adaptador que realmente executa o cron.
Não copie valores para logs, capturas ou configuração versionada.

## Ordem operacional

1. Verifique SHA e checks. O Netlify usa a raiz do repositório e publica
   frontend/dist. O adaptador em frontend/netlify/server/index.ts encaminha
   /api e reusa o dispatcher. Confirme fallback das rotas SPA, JSON sob /api
   e versão da função servida. A configuração versionada não prova o contexto
   efetivamente servido nem o estado do Deploy Preview.
2. Antes de DDL, obtenha backup e prova de restauração. Compare a sequência e
   integridade das migrations com o ledger. Execute somente migrations pendentes
   na ordem de versão, seguindo autorização do responsável pelo banco.
3. Publique primeiro em ambiente aprovado. Use Deploy Preview para verificação
   quando habilitado. Canary depende de suporte e autorização do ambiente.
4. Sondas sem credenciais: GET /api/auth/sessao deve retornar 401 em JSON e
   POST /api/auth/login com {} deve retornar 400. Elas confirmam o roteamento.
   Confirme acesso ao banco com login de conta sintética autorizada no staging.
5. Para cada smoke, registre SHA, contexto, método, resposta e X-Request-Id.
   Correlacione falhas com logs estruturados de função sem divulgar dados.
   Valide por perfil: login, solicitação, SVO, abastecimento, manutenção,
   escala, download privado e dashboard. Qualquer escrita requer registros
   de teste identificados, estado inicial e encerramento planejado.

## Interrupção e retorno

Interrompa se houver destino incerto, migration divergente, restore não
comprovado, erro de autorização, tipo de resposta inesperado, dados parciais
ou ausência de observabilidade. Suspenda os escritores aplicáveis antes de
rollback de esquema. Retorne o deploy para um SHA conhecido somente com
autorização e compatibilidade confirmada com o schema que permanecerá ativo.

Para banco, preserve o backup, valide o destino e ensaie a recuperação em cópia.
Confira ledger, constraints, ACL, dados e histórico. A reversão física depende de
guardas da migration e de análise dos dados gerados após a mudança. Em conflito,
avalie recuperação por restauração ou nova migration aprovada e preserve os dados.

## Agendamento

O adaptador Netlify documentado não inicia os schedulers do serviço Node.
Na base 50dbe56, o agendamento versionado passou para funções do Netlify. O cron versionado da Vercel foi removido. Os lembretes estão configurados a cada minuto e os alertas de manutenção às 12h UTC, sujeitos à habilitação explícita por MANUTENCAO_ALERTAS_ATIVOS. A configuração efetiva e o histórico publicado continuam pendentes de confirmação.
Confirme o emissor efetivamente usado, a identidade, o escopo, as regras de
idempotência e a programação, com o responsável pela SCRUM-281. Mantenha
a emissão desativada durante validações isoladas, salvo no cenário dirigido
em que o teste habilita o processamento com fixtures.

## Prova local e limites

O harness oficial usa db:test:start para provar identidade e db:test:prepare para
migrations e seed. O ensaio db:test:restore compara esquema, histórico,
inventário e dados de um banco descartável no container isolado. Confira o
resultado da execução no registro da revisão. Staging, promoção, rollback
remoto e o cron efetivo continuam dependentes de acesso e autorização.

## Resultado do ensaio

O comando npm.cmd run db:test:restore com FSPH_TEST_PROFILE=s11-backend
terminou com código 0 no PostgreSQL 17.11. A restauração temporária no próprio
container isolado confirmou 19 migrations, 24 tabelas públicas e 25 tabelas
comparadas. O esquema e as contagens e hashes dos dados coincidiram. O harness
reportou 241 ms para o backup e 562 ms para o restore. O restore não executou
rollback de aplicação ou fallback em staging.

## Validação local da revisão

| Comando | Perfil ou worktree | Resultado |
| --- | --- | --- |
| npm.cmd run db:test:start | s11-backend | 0, identidade verificada |
| npm.cmd run db:docs:check | s11-backend | 0 |
| npm.cmd run api:check e npm.cmd run client:check | backend | 0 em ambos |
| npm.cmd run test:db | s11-backend | 221/221, código 0 |
| npm.cmd test | s11-backend | 1494/1494 em 143 arquivos, código 0 |
| npm.cmd run test:e2e -- --workers=2 --output=test-results/s11-integral-final | s11-frontend | 221/221, código 0, 6,9 min |
| npm.cmd run lint, npm.cmd run typecheck e npm.cmd run build | ambas | 0 em cada comando |
| git diff --check | ambas | 0, com avisos de conversão LF/CRLF |

As contagens de Vitest dedicado e geral, e dos retestes Playwright, se
sobrepõem e são registradas separadamente. Os relatórios locais ficam fora
do Git. O build informa um chunk de ExcelJS acima de 500 kB.

## Intervenção manual no Netlify

1. Abra o projeto correto e acesse **Deploys**. Selecione o contexto autorizado
   e registre deploy ID, SHA e status. Para a base histórica, compare com
   f34a4489ed647e97c4e778f4dfa886ba8755170b. Para o candidato, compare com o SHA
   do PR que o responsável vier a aprovar.
2. Em **Project configuration → Developer settings → Continuous deployment →
   Branches and deploy contexts**, confira repositório, branch de produção e
   contexto Deploy Previews. Confira o comando e o diretório frontend/dist
   contra netlify.toml. Use o permalink da entrada desse deploy para o smoke.
3. Em **Project configuration → Environment variables**, confira nomes e escopos
   de DATABASE_URL, JWT_SECRET, DB_TLS, SUPABASE_STORAGE_URL,
   SUPABASE_STORAGE_SERVICE_KEY e MANUTENCAO_ALERTAS_ATIVOS. Confirme com o
   responsável que o banco é o de staging. Registre somente presença e contexto.
   Confirme emissão de manutenção desativada para o smoke.
4. Com autorização da SCRUM-214, teste os redirecionamentos, os endpoints de
   sessão e as jornadas do runbook. Em **Cloud compute → Functions**, selecione
   o mesmo deploy e abra seu log. Correlacione com X-Request-Id, hora e status.
   Confira se as falhas mantêm a API disponível e o log não expõe dados.
5. Pela SCRUM-281, identifique qual função ou serviço executa lembretes e
   alertas, seu contexto, horário UTC, próxima execução e histórico. No
   Netlify, procure o selo Scheduled em **Cloud compute → Functions**.
   Deploy Previews não executam Scheduled Functions automaticamente.
   A prova de execução publicada depende do scheduler efetivamente operado.

Fontes oficiais: [Deploy Previews](https://docs.netlify.com/deploy/deploy-types/deploy-previews/),
[logs](https://docs.netlify.com/build/functions/logs/) e
[Scheduled Functions](https://docs.netlify.com/build/functions/scheduled-functions/).

A rodada dirigida local incluiu viagens-lembretes.test.ts e
manutencoes-alertas-s10.test.ts com PostgreSQL verificado. As asserções
cobrem execução automática, reexecução, concorrência, falha transacional,
preservação da leitura e idempotência. A contagem de 42 inclui também
documentos-s9.test.ts. Saída 0.


### Situação na revisão pré-PR — 03/12/2026

A homologação compartilhada foi local e restrita. Na última sessão, o
inicializador confirmou API, proxy, 61 consultas e transações READ ONLY.
A inspeção de encerramento encontrou o processo dedicado já encerrado
e as portas 3311 e 5184 sem escuta. O smoke local não confirma deploy,
SHA servido, identidade do banco publicado ou execução de jobs.
Essas confirmações continuam sob SCRUM-214 e SCRUM-281.
