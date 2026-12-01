# Decisões iniciais

Estado consolidado #33: mecanismos entregues em #27–#32/#30 descritos no
[README](../README.md), [plano](./reorganization/plan.md) e
[validação](./reorganization/validation.md). CI executa checks de conteúdo/banco
e fluxos isolados; compilados deixam de ser rastreados. A exceção de branch/PR
únicos vale só para #22. Não houve mudança de regra de negócio na consolidação.

Estas decisões orientam a próxima entrega e podem evoluir. O código mostra o que está implementado; documentação não significa funcionalidade pronta.

## Como trabalhar com Lean

- Entregue uma pequena funcionalidade utilizável, obtenha feedback e ajuste.
- Faça PRs pequenos, com um objetivo e critério de aceite claro.
- Use os padrões existentes para decisões técnicas reversíveis. Registre a escolha no PR; não espere reunião para cada detalhe.
- Confirme dúvidas de negócio, acesso a dados ou mudanças que afetem outros módulos antes de implementar a parte dependente. Continue o trabalho independente.
- Acrescente documentação no mesmo PR da mudança, apenas quando o contrato ou a decisão mudar. Evite duplicar explicações do código.
- Não crie infraestrutura para necessidades hipotéticas. Extraia código compartilhado quando houver uso concreto.

## Base escolhida

| Tema | Decisão inicial |
| --- | --- |
| Repositório | Frontend e backend juntos, com npm workspaces e lockfile único. |
| Desenvolvimento | `npm ci` e `npm run dev` na raiz. |
| Backend | Uma aplicação modular; regras ficam no módulo responsável. |
| Frontend | Páginas por área de visualização, funcionalidades por domínio e recursos comuns em `shared/`. |
| Banco | PostgreSQL/Supabase, baseline e seed isolados em `backend/src/database/`; pool único postgres em `database/connection.ts`. |
| Autenticação | Usuários autenticados pelo PostgreSQL; JWT HS256 com expiração de oito horas; token temporário em `sessionStorage`, sem dados de usuário em `localStorage`. |
| API | Convenções mínimas em [api/README.md](./api/README.md). |
| Acesso | Mecanismo compartilhado; matriz evolui por funcionalidade em [permissoes.md](./permissoes.md). |
| Qualidade | Testes das regras e integrações alteradas; E2E dos fluxos relevantes. Veja [testing.md](./testing.md). |

## Evolução

Para mudar uma decisão, explique no PR o problema, a escolha e o impacto. Atualize esta página se a mudança afetar o squad. Uma nota curta basta; não é necessário criar um documento por decisão.

Ainda precisam de definição: política avançada de revogação, hospedagem, armazenamento de arquivos e regras de cada fluxo. Decida cada ponto na tarefa que precisar dele, sem bloquear o restante do projeto.

## Próxima etapa: padrões com verificação automática

**O próximo avanço mais útil é transformar os padrões escritos em verificações
automáticas.** A base atual já oferece mecanismos compartilhados, mas ainda há
oportunidades concretas para tornar o trabalho de pessoas e IAs mais consistente.

Esta seção é um plano priorizado de evolução, não uma declaração de implementação.
Registrar estas prioridades não adiciona regras ao lint, não migra módulos e não
autoriza refatoração em massa. Cada entrega futura deve ter tarefa, arquivos,
critério de aceite e verificação próprios, preservando contratos e regras atuais.

| Prioridade | Padronização | Benefício |
| --- | --- | --- |
| 1 | **Regras de arquitetura no lint** | Impedir HTTP nas páginas, acesso ao banco fora da camada permitida e imports entre camadas indevidas. |
| 2 | **Separação dos módulos legados** | Aplicar controller → service → repository, seguindo o piloto de veículos. |
| 3 | **Validação e erros** | Ampliar schemas executáveis e mapeamentos comuns, preservando os contratos existentes. |
| 4 | **Formatação automática** | Uniformizar imports, aspas, espaçamento e finais de linha, reduzindo diferenças desnecessárias nos PRs. |
| 5 | **Estados e acessibilidade do frontend** | Uniformizar carregamento, vazio, erro, nova tentativa e confirmação de ações. |
| 6 | **Referências para novas tarefas** | Indicar exemplos concretos de endpoint, serviço, tela e teste que pessoas e IAs devem seguir. |

### Como entregar e verificar

1. **Arquitetura:** começar pelas fronteiras já estabelecidas, com exemplos de
   imports/chamadas permitidos e proibidos. O check deve rejeitar uma violação
   introduzida deliberadamente. Exceções legadas precisam ser explícitas por caminho
   e motivo; não criar permissões amplas que aceitem novas violações silenciosamente.
2. **Módulos legados:** migrar um módulo por tarefa. Controller cuida de HTTP,
   service das operações/regras e repository do SQL. Preservar resposta, permissão,
   transação e comportamento; provar equivalência com testes e banco isolado.
3. **Validação/erros:** adotar os schemas e mecanismos comuns nas operações ainda
   legadas. Atualizar contrato e gerados pelos comandos oficiais; testar entrada
   inválida, autorização e erros conhecidos, sem expor SQL ou dados privados.
4. **Formatação:** definir ferramenta e convenções em tarefa própria, com comando
   de verificação no CI. Separar eventual formatação inicial das mudanças funcionais;
   não reformatar o repositório inteiro dentro de outra tarefa.
5. **Frontend:** reutilizar o estado remoto existente e cobrir loading/vazio/erro,
   nova tentativa, resposta antiga e escrita confirmada. Verificar rótulos, foco,
   teclado e capturas em 390/768/1280 px, sem redesenho incidental.
6. **Referências:** cada tarefa deve indicar os exemplos aplicáveis e as exceções
   relevantes. A IA precisa ler as instruções e executar os checks; documentação
   não garante que qualquer ferramenta carregue ou cumpra os padrões automaticamente.

### Referências existentes para orientar as tarefas

- Backend: [controller](../backend/src/modules/veiculos/veiculos.controller.ts),
  [service](../backend/src/modules/veiculos/veiculos.service.ts),
  [repository](../backend/src/modules/veiculos/veiculos.repository.ts) e
  [schemas](../backend/src/modules/veiculos/veiculos.schemas.ts) do piloto de veículos.
- Rotas/segurança: [registro de operações](../backend/src/shared/contract/registry.ts),
  [instruções do backend](../backend/AGENTS.md), [segurança](./seguranca.md) e
  [matriz de acesso](./permissoes.md). Reutilizar identidade/autorização comuns;
  não criar middleware de segurança independente por endpoint.
- Frontend: [serviço de veículos](../frontend/src/shared/services/veiculos.service.ts),
  [estado remoto](../frontend/src/shared/api/useRemoteData.ts),
  [tela consumidora](../frontend/src/pages/veiculos/Veiculos.tsx) e
  [instruções do frontend](../frontend/AGENTS.md).
- Verificação: [integração HTTP/banco](../backend/tests/integration/veiculos-contract.test.ts),
  [E2E de veículos](../tests/e2e/veiculos.spec.ts), [lint atual](../eslint.config.mjs)
  e [guia de testes](./testing.md).

Os exemplos orientam estrutura e reutilização; não são autorização para copiar
regras de veículos para outro domínio. Começar pela prioridade 1 e migrar o legado
gradualmente. Novas regras de negócio, permissões ou alterações incompatíveis
continuam dependentes de tarefas e definições próprias.

## Bootstrap e HTTP compartilhados — #28

As notas por ticket abaixo preservam decisões/evidências históricas. O estado
consolidado está no [plano](./reorganization/plan.md) e na
[validação](./reorganization/validation.md); próximos tickets registram a sequência
executada, não pendências atuais.

`server.ts` carrega a configuração da raiz antes do import dinâmico de `app.ts`.
A localização relativa serve a src e dist. Testes não carregam dotenv; recebem
somente fixtures e a identidade do harness #27. O pool único fica em
`database/connection.ts`; `config/db.ts` reexporta esse mesmo objeto enquanto os
módulos legados ainda o importam. Não há mudança de SQL ou esquema nesta tarefa.

SIGINT/SIGTERM interrompem HTTP, aguardam requisições (até 5s antes de fechar
conexões) e encerram o pool de forma idempotente (prazo de 5s). Erros de startup
recebem somente evento seguro; não se imprime a configuração recebida.

node:http permanece ativo. A tabela de despacho define caminhos exatos e métodos;
autorização de operações continua nos módulos. Leitores de corpo, envio JSON,
falhas técnicas, request ID e logging ficam em shared. Adaptadores conservam os
envelopes e mensagens legadas. Documentos mantêm JSON de 1 MiB, exceção explícita
aos 64 KiB gerais. Multipart é limitado antes de interpretar as partes.

A configuração TLS valida certificado/hostname por padrão; `DB_TLS=disable`
é aceito apenas para loopback explicitamente configurado. Parâmetros TLS
inseguros da URL são recusados; sslmode seguro é normalizado para a política comum.
O harness permite sem TLS somente o alvo isolado já verificado.

Para simplificar `npm run dev` e o empacotamento serverless, a CA pública do
Supabase passou a ser incorporada em `config/supabase-ca.ts`, aplicada somente a
hosts `.pooler.supabase.com` e `.supabase.co`, junto às raízes padrão do Node.
Isso dispensa arquivo `.crt`, `includeFiles` e configuração manual de
`NODE_EXTRA_CA_CERTS`, preservando verificação de cadeia e hostname. Não há
download no startup, nova dependência ou alteração de credenciais. A CA deve ser
revisada quando o provedor a substituir e antes de sua expiração em abril de 2031.

Não houve troca de framework, dependência nova ou mudança de regra operacional.
As divergências preservadas ficam em [reorganization/deferred.md](./reorganization/deferred.md).

## Segurança comum — #29

Separar JWT criptográfico, resolução de sessão no banco e autorização explícita
em jwt.ts/session.ts/authorization.ts. A consulta compartilhada de identidade
fica em usuarios.repository.ts; nenhuma rota protegida autoriza por claim antigo.
Não criar infraestrutura de sessões. Remover caminhos Express sem referências,
preservando node:http e a matriz existente. SOLICITANTE_INTERNO é o código real;
rótulos só existem na apresentação. JWT_SECRET exige 32 bytes UTF-8.

Status recebe estado desejado obrigatório e retorna 200 mesmo quando repetido.
Somente mudança efetiva grava o evento existente, na mesma transação com bloqueio.
É a quebra intencional do contrato PATCH sem corpo; o frontend muda junto.
Erros de validação novos usam o envelope comum; demais respostas legadas continuam
para #32. Perfis/estados/regras futuras não são implementados.

O papel backend remoto e a Data API não foram confirmados sem segredo. Portanto,
não criar migration ACL baseada em suposição. A estratégia mínima é testada por
papel runtime simulado no banco isolado e totalmente desfeita por rollback;
pré-condições de rollout ficam em [segurança](./seguranca.md). Snapshot/DER mantêm
a baseline auditada, sem edição manual. Próximo ticket: #31.

## Atividades existentes centralizadas — #31

Dependências verificadas na branch agregadora: #27 ea68b16, #28 acd0f6c,
#29 58dcbbf. O checkout agregador começou limpo e origin/main já era ancestral;
fetch foi executado sem misturar as alterações alheias do checkout main.

`auditoria.service.ts` define os cinco eventos existentes e suas descrições fechadas;
`auditoria.repository.ts` concentra INSERT e consulta de log_atividade. O serviço
recebe a transação do módulo chamador, não abre transação independente e não captura
falha para ignorá-la. Usuarios.repository passa a confirmar cadastro/edição/status
junto da atividade, com bloqueio do alvo em edição/status. SVO conserva sua
transação de solicitação/ordem/duas atividades e as mesmas descrições públicas.
Não se cria evento de despacho ou de outros endpoints.

O endpoint ADM usa os mecanismos comuns de sessão/autorização/erro. Paginação
técnica explícita recebe DTO camelCase mínimo e snapshot repeatable-read/read-only
para página/total. A ordem usa data_hora DESC NULLS LAST e id DESC como desempate.
Sem page/limit, o adaptador conserva array/campos legados, inclusive email; remoção
coordenada e geração de tipos ficam para #32. Horários mantêm serialização anterior,
sem inferir fuso histórico. As duas FKs e todo histórico permanecem inalterados.

Cadastro deixa de copiar email à descrição nova; mensagens usam ID e pt-BR.
O logger técnico continua separado, sem serializar objetos de erro ou payloads.
Não há schema/migration, dependência, configuração global ou ferramenta instalada.
Controllers Express e authMiddleware já haviam sido removidos pela #29, portanto
não foram recriados. UI demonstrativa, relatórios, retenção, imutabilidade, eventos
novos e regras futuras continuam em deferred.md, sem promessa de entrega funcional.

Além dos caminhos inicialmente listados, docs/api/README.md registra a alteração
do contrato global exigida pelo prompt; docs/reorganization/deferred.md registra
os adiamentos exigidos pela #22. tests/e2e/usuarios-sessao.spec.ts verifica os eventos
reais após cadastro/edição/status na tela existente, incluindo repetição sem evento,
nos três tamanhos já cobertos. Nenhuma tela/CSS foi alterada. Artefatos dist
recompilados historicamente rastreados não integram o commit.

As provas em auditoria.test.ts e auditoria-transacao.test.ts usam verifiedSql do
harness #27: identidade Docker, vínculo ao checkout e marcador do banco conferidos
antes de acesso; alvo fixo fsph-t1-isolated-2026/fsph_t1_baseline, sem URL arbitrária.
Testam 401/403, paginação/empates/NULL/vazio, array legado, mensagens e sentinelas.
Falhas de FK 23503 são produzidas pelo INSERT real da atividade dentro da transação
recebida, após a alteração de usuário ou criação SVO. O HTTP retorna erro genérico
e consultas reais comprovam rollback de usuário/hash/status/solicitação/ordem/logs.
Outro teste reverte uma transação do chamador após gravar atividade com sucesso.
Limpeza remove somente fixtures próprias no alvo isolado. Não há dados reais ou
escrita no Supabase compartilhado. Snapshot versionado orientou os campos usados.

### Verificação da #31 — 30/10/2026

| Comando | Resultado |
| --- | --- |
| npm run db:test:prepare | passou no alvo isolado confirmado |
| npm run test:db | 16 testes passaram |
| npm run db:docs:check | passou; sem drift de metadados/schema/DER |
| npm run lint | passou |
| npm run typecheck | passou; inclui testes backend |
| npm test | 146 testes passaram em 24 arquivos |
| npm run build | frontend/backend passaram |
| npm run test:e2e | 10 testes passaram; inclui consulta dos eventos reais após as ações de usuário |

A execução inicial de regressão reproduziu ausência de paginação/validação e o
cadastro legado. Os testes de falha de atividade também foram executados contra
usuarios.routes da revisão anterior: três falharam porque esse caminho ainda não
usava a operação central; a fonte em desenvolvimento foi restaurada em finally.
Na implementação final, as falhas reais de FK causam rollback e todos os testes
passam. Uma seleção inicial por nome com acento não selecionou testes no terminal
Windows; foi corrigida para filtro ASCII antes da comparação. Não há .skip ou
expectativa afrouxada no código versionado.

Capturas de tabela em 390/768/1280 px foram conferidas visualmente e permanecem em
`test-results/usuarios-sessao-*/usuarios-<largura>.png`; os modais também foram
capturados pelo E2E em `novo-usuario-<largura>.png`. Sem rolagem horizontal na página;
a tabela conserva rolagem interna no celular. Essas evidências locais podem ser
anexadas ao PR final da #33. Nenhuma interface foi redesenhada.

Limites: prova local do PostgreSQL/harness, sem validação de produção. Histórico
antigo, timestamps e FKs não foram alterados. O adaptador sem paginação permanece
temporariamente completo e inclui email; o novo DTO não o inclui. Auditoria visual,
produto avançado e regras operacionais continuam fora do escopo. Não há PR
individual, merge, deploy ou fechamento de issue antes da aceitação do PR final.
Próximo ticket: #32; depois #30 e #33.

## Contrato global e piloto de veículos — #32

Dependências conferidas na branch agregadora: #27 ea68b16, #28 acd0f6c, #29
58dcbbf e #31 0feb939, com implementação/testes de banco, infraestrutura, identidade
atual e auditoria transacional presentes. origin/main é ancestral; fetch executado.
O checkout main anterior continha alterações alheias e foi preservado. A conversa
passou, com autorização, ao worktree agregador; a pasta graft não rastreada é
externa à tarefa e não entra no commit. Não houve delegação ou PR individual.

Zod 4 em módulos puros, registro global e OpenAPI 3.1 são a fonte do contrato de
29 operações. O mesmo registro fornece pathname/métodos ao dispatcher. Schemas
conservam diferenças reais: sucesso data/objeto/array, erros comuns/string/erro,
snake_case/camelCase e paginação opcional da auditoria. O manifesto fecha as 24
exceções sem runtime global; não autoriza novas rotas por prefixo. A API não ganha
versão nova ou comportamento de requisitos futuros.

Veículos separa HTTP, validação/regras existentes e SQL. DTOs projetam os 14 campos
conhecidos, sem SELECT/RETURNING *. Schemas validam entrada/saída; objetos Date
passam pela serialização JSON já usada, sem conversão de ID ou significado de
horário. Null/defaults, campos ignorados, atualização parcial, vínculo/fornecedor,
capacidades e estados preservados. Exclusão com FK conserva o 500 legado.

OpenAPI e inventário são gerados deterministicamente. json-schema-to-typescript
gera DTOs e bindings estáticos usados pelo cliente. openapi-typescript foi avaliado
mas recusado pelo npm porque declara peer TypeScript 5, enquanto o repo usa 6;
não houve force/legacy-peer-deps ou atualização de TypeScript. YAML é somente
serialização. Os checks não importam pool, app ou dotenv. A prova os executa em
subprocessos com allowlist de ambiente, sem banco/segredos.

O gate de compatibilidade é deliberadamente conservador: compara definições
existentes com HEAD e recusa qualquer alteração, inclusive algumas compatíveis.
Na primeira entrega não há baseline OpenAPI no HEAD; a partir do commit desta
tarefa ele passa a existir. Não é análise semântica completa nem aprovação
automática para quebrar consumidores. Mudança incompatível exige tarefa explícita.

O serviço de veículos usa bindings/tipos gerados e os mesmos schemas runtime; a
página mantém só o formulário e campos de apresentação dos painéis sem API.
Auth reutiliza tipos gerados, preservando um modelo visual para aliases históricos.
O cliente delega Bearer/401 ao adaptador existente e centraliza parsing/204,
serialização, cancelamento e erros com correlação do servidor. Schemas não expõem
conteúdo de falha de validação/SQL ao usuário. O adaptador de auditoria sem
paginação foi conservado porque removê-lo seria incompatível; migração dos demais
consumidores e tipos manuais continua na #30, sem reconstruir DTOs no piloto.

Arquivo adicional: `frontend/src/shared/api/generated/operations.ts` é o binding
gerado indispensável para o cliente escolher método/rota sem duplicação manual.
`scripts/tsconfig.json` inclui os geradores/checks na verificação estática da raiz,
além de frontend, backend e testes; não introduz outro processo de build.
`docs/reorganization/deferred.md` é exigido pela coordenação #22. Nenhuma migration,
enum, schema, perfil ou regra operacional foi modificada. Próximo ticket: #30;
somente #33 abre/reutiliza o PR final para main.

## Sprint 10 — Modelo de manutenção de veículos (SCRUM-230)

- **DEFINIÇÕES DO RESPONSÁVEL:** histórico por veículo, entrada, previsão e
  quilometragem obrigatórias, custo único em NUMERIC e bloqueio de manutenções
  agendadas vencidas ou em andamento. Corretiva imediata, edição após conclusão
  e reabertura são permitidas. Cancelamento é permitido em AGENDADA. ADM e
  GESTOR_FROTA operam mediante autorização e autoria no backend.
- **DEFINIÇÕES TÉCNICAS LOCAIS:** custo NUMERIC sem precisão fixa, dias completos em
  America/Maceio, histórico em tabela própria, reabertura para AGENDADA ou
  EM_ANDAMENTO e correção de datas operacionais após conclusão com auditoria e validação.
- **PROPOSTAS:** revalidar a disponibilidade e auditar a reabertura na mesma
  transação, preservando reservas, ordens SVO e conclusões anteriores.
- **PENDENTES:** homologação institucional formal, limites monetários de negócio,
  retenção e papel de runtime. A revisão SCRUM-232 detalha os campos editáveis.
  A [especificação DB-S10-02-A](./database/sprint10-manutencao-veiculo.md)
  detalha as regras e as decisões em aberto.

## Sprint 10 — Contrato de manutenção (SCRUM-232)

- **Confirmado pelo responsável:** edição de canceladas com transições validadas,
  veículo fixo após o cadastro, cancelamento sem motivo obrigatório, início
  antecipado sujeito à disponibilidade, novas datas planejadas na reabertura e
  período por data civil de entrada, inclusivo em America/Maceio.
- **Propostas:** busca literal por placa, descrição e prestador, autoria reservada
  ao histórico e à auditoria, PATCH com If-Match e versão em microssegundos,
  edição e transição atômicas.
- **Definições técnicas locais:** reativar para AGENDADA ou EM_ANDAMENTO com
  guarda, editar tipo em todos os estados com auditoria e permitir edição dos
  campos de negócio, inclusive quando concluída. Alterar entrada em andamento
  exige disponibilidade e auditoria. Veículo e campos internos ficam protegidos.
- **Pendências:** homologação institucional, prova da migration incremental,
  formato da auditoria de antes e depois e confirmação do runtime.
  A escrita da SCRUM-232 foi conectada localmente à guarda da SCRUM-233, conforme registro abaixo.
  A [consolidação do contrato](./database/sprint10-manutencao-veiculo.md#consolidação-do-contrato--scrum-232)
  registra o impacto no esquema aplicado, o contrato proposto e os insumos
  reservados à SCRUM-234.

## Sprint 10 — Guarda de alocação (SCRUM-233)

Definições confirmadas pelo responsável para implementação local. A
homologação institucional formal da FSPH permanece pendente.

- Ocorrências de manutenção podem se sobrepor e coexistir em andamento.
  Cada uma libera apenas o bloqueio que produz. O status manual é independente
  e bloqueia o início de viagem quando incompatível.
- Reservas são preservadas. Conflitos de janela ou uso efetivo retornam
  409. Manutenção futura agendada pode coexistir com operação ativa sem fim
  conhecido, e o SVO pode despachar antes da entrada de uma manutenção
  futura. As operações já iniciadas continuam até encerramento regular.
- A linha do veículo serializa as mutações em READ COMMITTED. A consulta
  ocorre depois do lock. Permitir edição que reduza, mas mantenha conflito
  legado conhecido segue pendente. A guarda mantém a recusa nesses casos.
- A descrição da SCRUM-233 menciona SCRUM-240. O responsável confirmou que
  o item inexiste. A referência é inconsistente e não é dependência.

## Sprint 10 — Indicadores de manutenção (SCRUM-234)

Definições aprovadas para implementação local. A homologação institucional
formal da FSPH permanece pendente. O endpoint próprio mantém dashboards
vigentes e consumidores anteriores. Estoque e alertas independem do
período. Concluídas usam a conclusão efetiva do estado corrente e custo
usa a entrada planejada de ocorrências não canceladas. A contagem de
veículos inclui ocorrências em andamento e estado manual sem backfill.
Com tipo informado entram somente veículos com ocorrência em andamento
daquele tipo. O contrato expõe emAndamento sem definir novo card.

A emissão persistida de preventiva próxima e atraso usa revisão por ocorrência e evento. Alertas no GET são
derivados e o aviso manual existente continua independente.


### Ativação dos avisos de manutenção

O responsável aprovou a primeira emissão para ocorrências já elegíveis.
Emissões repetidas usam a mesma chave por destinatário. Uma edição
continuamente elegível preserva a revisão, enquanto A–B–A cria uma nova
revisão quando B retira a elegibilidade. INICIAR também encerra o alerta
de atraso de entrada quando a previsão ainda não venceu. A ativação
operacional e a homologação formal permanecem condicionadas à revisão
do runtime e à implantação coordenada.

### Achados transversais da revisão do PR #104

- SCRUM-219 (CR-01 e CR-02). Os grants de Escalas permitem reabrir uma
  vigência encerrada e reverter o cancelamento apagando sua autoria, data
  e motivo. Confirmado em PostgreSQL isolado. A entrega responsável deve
  definir a política de retificação antes de propor uma migration incremental.
- SCRUM-227 (CR-06). O OpenAPI reutilizável da Agenda e da Disponibilidade
  contém uma alternativa mais permissiva para offsets. O runtime aceita
  ±15:59 e rejeita ±16:00. A divergência preexiste à integração.
