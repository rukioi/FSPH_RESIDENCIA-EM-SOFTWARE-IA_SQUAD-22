# Rastreabilidade da Sprint 11

| Tarefa | Evidência local | Limite da comprovação |
| --- | --- | --- |
| SCRUM-206 | [Inventário e matriz RBAC](api/scrum-206-paridade-rbac.md) | Inventário estático e sondas HTTP têm escopos diferentes. A cobertura de fluxos autenticados e a validação de staging precisam ser demonstradas por cenário. |
| SCRUM-207 | [Concorrência em solicitações](../backend/tests/integration/solicitacoes-http.test.ts), [aceite e reagendamento](../backend/tests/integration/solicitacoes-aceite.test.ts), [viagens](../backend/tests/integration/viagens-execucao-http.test.ts) e [despacho SVO](../backend/tests/integration/svo-operacional.test.ts) | Conferir resultado das novas regressões e da suíte geral no relatório de execução. |
| SCRUM-208 | [Publicação, suspensão e recuperação](sprint11-scrum-208.md) | O histórico da CI comprova seu próprio SHA. Deploy, smoke publicado e agendamento efetivo dependem de acesso e autorização do ambiente. |
| SCRUM-209 | [Medições locais de desempenho](sprint11-scrum-209-performance.md) | A carga usa fixtures e dez recortes HTTP. Não estabelece capacidade de produção, SLA ou limites do ambiente publicado. |
| SCRUM-268 | [Contrato de comentários](api/anotacoes.md#comentários-da-solicitação-de-viagem--scrum-268), [teste HTTP/PostgreSQL](../backend/tests/integration/anotacoes-s9.test.ts), [card integrado](../frontend/src/features/solicitacoes/ComentariosCard.tsx) | A evidência de execução dos checks e E2E deve ser registrada após rodar esta branch. |
| SCRUM-275 | E2E de abastecimentos na worktree de frontend, em tests/e2e/abastecimentos.spec.ts | Persistência e cálculos locais usam fixtures sintéticas. |
| SCRUM-277 | Casos responsivos e acessíveis na mesma suíte de abastecimentos | Quinze E2E aprovados. A verificação dirigida de foco, contraste e largura deixa em aberto uma auditoria integral de acessibilidade. |
| SCRUM-202 | Evidências de SCRUM-206 a SCRUM-209 | A conclusão do pai depende do fechamento das lacunas e da homologação aplicável. |
| SCRUM-269 | Evidências de SCRUM-275 e SCRUM-277 | A conclusão do pai depende das verificações restantes e da homologação aplicável. |

As evidências da main integrada estão no [GitHub Actions 46694658478](https://github.com/rukioi/FSPH_RESIDENCIA-EM-SOFTWARE-IA_SQUAD-22/actions/runs/46694658478). Resultados da main e das worktrees isoladas devem ser atribuídos aos respectivos estados do código. SCRUM-214 e SCRUM-281 dependem de autorização e confirmação no ambiente publicado. A descrição integral e a associação oficial de cada BL, UC, RF, RN e RNF precisam ser confirmadas na fonte da tarefa.

## SCRUM-207: concorrência com PostgreSQL isolado

| Caso | Teste | Resultado da suíte geral, 1494/1494 |
| --- | --- | --- |
| Duas aprovações da mesma solicitação | solicitacoes-http.test.ts, duas aprovações concorrentes | 200 e 409, um evento com autor vencedor e nenhuma viagem |
| Despachos disputando capacidade | svo-operacional.test.ts, dois despachos concorrentes | Limite de quatro preservado |
| Viagem única por solicitação | viagens-agendamento-http.test.ts, agendamento concorrente | Uma viagem, sem duplicação após conflito ou repetição |
| Mesmo motorista e veículos diferentes | solicitacoes-http.test.ts, motorista único em veículos distintos | 200 e 409, uma reserva, uma viagem, um evento, recursos do perdedor intactos |
| Duas conclusões pelo endpoint e seu alias | viagens-execucao-http.test.ts, início concorrente, ocupação e conclusão | 200 e 409, evidências e auditoria preservadas, recursos liberados |
| Duas alterações da mesma versão do documento | documentos-s9.test.ts, duas edições da mesma versão | 200 e 409, uma versão no histórico |

A rodada inicial falhou e deixou fixtures do teste de solicitações. A
reexecução só começou após validação e limpeza exata dessas fixtures no perfil
s11-backend. A primeira aprovação concorrente agora lê seu pós-estado pela
conexão reservada, evitando uma espera contra o próprio pool de uma conexão.
O mock do preparador acompanha a interface atual do harness. O reteste de
quatro arquivos passou 36/36, seguido pela suíte geral com código 0.

## SCRUM-275 e SCRUM-277: indicadores de abastecimento

O reteste dirigido em s11-frontend aprovou 15/15 em 37,1 s. Foram
comparados API e interface com 75,25 L, R$ 467,75 e 6,6889 km/L a partir de
três abastecimentos, incluindo um tanque parcial e as duas datas-limite.
Os controles foram percorridos por teclado em 390, 768 e 1280 px, incluindo
os segmentos nativos dos campos de data. Foram verificados outline visível,
ausência de overflow da página e contraste dos textos e controles do
painel carregado. A suíte cobre recarga, filtros, insuficiência, vazio,
carregamento, recuperação após erro e descarte de resposta obsoleta, em
cenários específicos. Protótipo aprovado e avaliação assistiva abrangente
continuam como verificações separadas.

## Ações de fechamento

| Pendência | Próxima prova | Responsável |
| --- | --- | --- |
| SCRUM-206, paridade e propriedade restantes | Casos com recursos válidos, próprio e alheio, com pós-estado verificável e conferência das dependências moderadas | Backend e revisão de segurança |
| SCRUM-208, SCRUM-214 e SCRUM-281 | Autorizar acesso a staging, identificar versão efetiva, realizar smoke e confirmar o agendamento | Responsável pelo ambiente |
| SCRUM-209, escala e falhas | Planos SQL e volume representativo dos demais recortes, despacho operacional e concorrência progressiva. Timeout local do adaptador coberto; efeitos de falha após aceite no provedor continuam fora da prova | Backend e operação |
| SCRUM-275, protótipo; SCRUM-277, revisão assistiva | Validar a referência aprovada e completar cobertura de estados e tecnologias assistivas | Produto, frontend e QA |
| Escopo formal | Confirmar as referências autorizadas e o vínculo dos critérios BL, UC, RF, RN e RNF | Responsável pelas tarefas |

## SCRUM-207: jornadas com composição de evidências

Os caminhos abaixo são relativos a backend/tests/integration. A suíte geral
executou os arquivos indicados. O recorte combina provas por fronteira e por
jornada. Cada arquivo preserva as asserções de seu próprio cenário.

| Recorte | Provas |
| --- | --- |
| Institucional, decisão, justificativa e reserva | solicitacoes-http.test.ts, solicitacoes-aceite.test.ts e E2E solicitacoes-gestor.spec.ts |
| Registro telefônico, triagem, SVO e IML | svo-registro.test.ts, svo-triagem.test.ts, svo-operacional.test.ts e E2E svo-integracao.spec.ts |
| Viagem única, notificação e execução | viagens-agendamento-http.test.ts, viagens-notificacoes-http.test.ts e viagens-execucao-http.test.ts |
| Validação, correção, anexos e auditoria | viagens-validacao-http.test.ts, viagens-correcao-http.test.ts e viagens-evidencias-http.test.ts |
| Abastecimentos, comprovantes e indicadores | abastecimentos-cadastro-s9.test.ts, abastecimentos-consultas-s9.test.ts, abastecimentos-anexos-s9.test.ts e abastecimentos-indicadores-s9.test.ts |
| Documentos, CNH e alertas | documentos-s9.test.ts, documentos-rf46.test.ts e documentos-bytea.test.ts |
| Dashboard e notas | dashboard-consolidado-s9.test.ts e anotacoes-s9.test.ts |

As novas provas cobrem separadamente as duas aprovações e a disputa pelo
mesmo motorista. A prova disponível de alterações documentais já valida
o conflito e uma versão persistida. A validação da autoria e de todos os
pós-estados de reservas e anexos deve ser atribuída aos casos que realmente
fazem essas asserções.

## Rodada de fechamento local

- SCRUM-207: duas sessões, ADM e Gestor, disputam a mesma versão documental.
  Respostas 200/409. O SQL e a API de histórico confirmam a data e a autoria
  da vencedora, uma linha de auditoria e o conjunto original de anexos.
  Reservas e liberação de recursos não fazem parte da edição documental.
  Evidência: backend/tests/integration/documentos-s9.test.ts.
- SCRUM-208: reexecução direcionada de idempotência e agendamento com o
  harness. O runbook registra intervenções de SCRUM-214 e SCRUM-281 no Netlify.
- SCRUM-275: em ADM e Gestor, compare com o protótipo aprovado nas três
  larguras. Confira hierarquia, espaçamento, posição dos filtros, valores
  monetários, unidades, retorno à listagem e mensagens de indisponibilidade
  de distância e evolução. Produto confirma a referência e a intenção
  visual; Frontend registra divergências concretas.
- SCRUM-277: com o leitor de tela adotado pelo QA, navegue por títulos e
  formulário; percorra seletor, datas, aplicar e limpar, e confira nomes,
  funções, foco e ordem. Confirme o anúncio de carregamento, vazio,
  insuficiência, erro, recuperação e filtro inválido. Verifique que o estado
  permanece legível e sem overflow a 390, 768 e 1280 px. Registre leitor,
  versão, navegador e resultado por estado. Esta prova manual está pendente.

Para completar a associação oficial, faltam a tabela BL01–BL32 com títulos
e vínculos aos cards, a seção de casos de uso UC01–UC13 com seus fluxos e
exceções e o catálogo RF/RN/RNF com versão e situação de aprovação. Para
RF48–RF50, inclua o contrato aprovado se existir. Das SCRUMs 191 e 258,
faltam critérios aceitos e a revisão que os satisfaz. Das 214 e 281, faltam
a autorização de staging e a identificação do agendador efetivamente
publicado. O responsável pelas tarefas deve confirmar essas fontes.

## Inventário para dois PRs

| Arquivo ou lista exata de nomes | Classificação | Destino proposto |
| --- | --- | --- |
| backend/src/database/scripts/{apply-test-migrations,provision-s9-full,rehearse-test-restore,start-test-db,verify-test-db}.ts | Infraestrutura compartilhada, presente nas duas worktrees | Uma única versão no backend. Cópias no frontend ficam como apoio local até decisão sobre integração. |
| tests/e2e/{manutencoes,manutencoes-indicadores}.spec.ts | Teste compartilhado, atualmente no frontend | Incluir com o harness no backend, mediante aprovação de transferência posterior. |
| backend/tests/integration/{solicitacoes-http,documentos-s9,usuarios-sessao}.test.ts | Testes de concorrência e segurança | Backend |
| backend/tests/unit/solicitacoes.prepare.test.ts | Teste do harness | Backend |
| tests/e2e/anotacoes-scrum-206.spec.ts | Teste de API e DOM | Backend |
| package.json e package-lock.json | Manifesto e lockfile de dependências | Backend, juntos |
| docs/testing.md | Documentação de infraestrutura de testes | Backend |
| docs/api/{scrum-206-paridade-rbac.md,scrum-206.postman_collection.json} | Matriz e coleção de testes sem credenciais | Backend |
| docs/{sprint11-rastreabilidade,sprint11-scrum-208,sprint11-scrum-209-performance}.md | Documentação | Backend |
| frontend/src/pages/abastecimentos/{Abastecimentos,IndicadoresAbastecimentos}.tsx | Frontend funcional | Frontend |
| frontend/src/shared/services/abastecimentos.service.ts | Cliente de abastecimentos | Frontend |
| tests/e2e/abastecimentos.spec.ts | Regressões e acessibilidade de abastecimentos | Frontend |
| .test-db, test-results, dist, node_modules, logs e configurações locais | Artefatos operacionais ou gerados | Fora de ambos os PRs |

Proposta para revisão: manter o PR de frontend limitado aos quatro
arquivos de abastecimentos. Validá-lo com infraestrutura da main ou
incorporar a versão compartilhada após o PR de backend integrar a main.
Para desenvolvimento simultâneo, manter a infraestrutura local fora do
diff publicado. Aguardar autorização antes de mover arquivos entre
worktrees ou materializar commits. Não há alterações em migrations,
rollbacks ou contratos gerados no inventário atual.

A revisão automatizada dos estados de abastecimento passou 15/15,
saída 0, no perfil s11-frontend. Os casos parametrizados verificaram
a comunicação semântica de carregamento, vazio, erro e filtros
inválidos, recuperação por teclado e overflow nas três larguras.
A primeira execução falhou no interceptador Playwright de uso contínuo.
O interceptador passou a ser de uso único, mantendo a resposta real
da API durante a recuperação.

O estado final tem 12 arquivos rastreados modificados e seis novos na
worktree de backend. Na de frontend há 11 modificados, dos quais quatro
compõem a entrega de abastecimentos. As duas branches permanecem no SHA
base. A inspeção do diff não encontrou arquivos de ambiente, logs,
manifestos operacionais ou ocorrências nos padrões pesquisados de
JWT, chave privada, token GitHub e chave ou URL Supabase com credenciais.
A pesquisa por padrões complementa a revisão de conteúdo, sem substituir
a conferência final do índice na publicação.

## Pós-estados de concorrência

| Cenário | HTTP e estado final | Prova adicional e aplicabilidade |
| --- | --- | --- |
| Duas aprovações | 200/409, pedido APROVADA, um evento com autor vencedor, sem viagem | solicitacoes-http.test.ts, duas aprovações concorrentes geram uma única decisão auditada. Nenhuma reserva ou anexo faz parte dessa transição. A suíte cobre rollback de auditoria em caso dirigido. |
| Dois despachos SVO | 200/409, uma ordem alocada ao motorista do vencedor, perdedora sem recursos, capacidade dentro de quatro | svo-operacional.test.ts, SCRUM-147 dois despachos concorrentes não passam de quatro corpos. Passou a verificar um único evento do atendente e anexos preexistentes preservados. Cancelamento e execução são provas separadas. |
| Viagem única | 200/409, uma viagem AGENDADA e um evento do Gestor. Outro pedido concorrente permanece APROVADA sem motoristas, veículo, viagem ou auditoria | viagens-agendamento-http.test.ts, agendamento concorrente cria uma viagem e repetições ou conflitos não duplicam. Viagem preexistente e reagendamento têm testes próprios de reversão. Anexos e liberação são etapas posteriores. |
| Motorista único, dois veículos | 200/409, uma viagem, uma reserva e um evento. Pedido perdedor segue APROVADA e sem recursos | solicitacoes-http.test.ts, motorista único em veículos distintos não assume reservas sobrepostas. Sem operação de arquivo ou liberação nessa transição. |
| Duas conclusões | 200/409, viagem e pedido concluídos, um conjunto de evidências com bytes preservados, autoria e liberação de veículo e motorista | viagens-execucao-http.test.ts, início concorrente, ocupação após retorno e conclusão com auditoria. O caso de falha de auditoria é uma prova separada de rollback. |
| Documento com mesma versão | 200/409, versão e auditoria únicas, autor vencedor, data persistida e anexos originais | documentos-s9.test.ts, duas edições concorrentes confirmam somente a versão e a auditoria do vencedor. Não há reserva ou liberação nesta operação. |

svo-operacional.test.ts e viagens-agendamento-http.test.ts passaram
10/10 após o reforço, saída 0. Os outros quatro cenários preservam
as evidências já executadas da revisão anterior.

## Candidatos aos PRs

Na branch frontend, testes de apoio local a incluir logicamente no
backend: tests/e2e/manutencoes.spec.ts e
tests/e2e/manutencoes-indicadores.spec.ts. Ambos apenas admitem
s11-frontend e continuam chamando verifiedSql. Antes do PR backend,
levar os dois ajustes junto com os cinco scripts do harness já listados.
Revalidar os testes da main e o perfil dedicado após a integração.
Abrir o PR de frontend a partir da base que já contenha o harness se a
rotina de CI depender dele. Seu diff funcional permanece restrito aos
três arquivos de abastecimentos e tests/e2e/abastecimentos.spec.ts.
Nenhum arquivo foi movido ou removido nesta rodada.

Arquivos acrescidos ou atualizados nesta rodada para o backend:
backend/tests/integration/http-errors.test.ts,
backend/tests/integration/usuarios-sessao.test.ts,
backend/tests/integration/svo-operacional.test.ts,
backend/tests/integration/viagens-agendamento-http.test.ts e
backend/tests/integration/veiculos-foto-retry.test.ts. O último cobre
a resposta perdida do Storage. A documentação de RBAC, rastreabilidade
e desempenho acompanha a entrega de backend.

## Acessibilidade automatizada

A última rodada dedicada passou 15/15, saída 0. Para 390, 768 e 1280 px,
o teste aplica contraste mínimo de 4,5:1 aos textos e controles visíveis
e habilitados. O cálculo usa a cor de texto e o fundo sólido encontrado
na árvore. Insuficiência, carregamento, erro, recuperação, vazio e
filtros inválidos também verificam ausência de overflow, além das
asserções de foco e nomes acessíveis já existentes. O estado de sucesso
completo é aferido nas três larguras na prova quantitativa.
A avaliação humana com leitor de tela permanece pendente.


## Verificação local de encerramento

- SCRUM-206: 83 de 119 operações comprovadas e 36 parciais. A [matriz por operação](api/scrum-206-paridade-rbac.md) vincula testes, critérios aplicáveis e lacunas. O aceite formal do risco ExcelJS/UUID continua pendente.
- SCRUM-209: preservados 1.296 GETs, 144 despachos mutáveis e 59 planos. A rodada complementar acrescentou 14 planos da transação de despacho e 48 amostras temporizadas de pré-despacho. O pico anterior não foi reproduzido. As condições e a prova de rollback constam no [relatório de performance](sprint11-scrum-209-performance.md).


## Separação das entregas

- Backend: revisão das provas SCRUM-206, relatórios de concorrência e desempenho, documentação de testes, configuração do harness para o perfil backend e ajuste documental do contrato de motoristas com seu teste de compatibilidade.
- Frontend: indicadores de abastecimento e suas verificações na branch `feat/s11-scrum-269-indicadores-abastecimentos`. A composição do PR depende da conferência do diff dessa branch, incluindo a necessidade dos arquivos locais de harness e dos ajustes de E2E de manutenções.
- Para o aceite: concluir as lacunas por operação, confrontar a documentação do card vigente, registrar o aceite do risco ExcelJS/UUID e executar as validações manuais previstas em cada entrega. A coleta oficial permanece pendente.


### Regressão no perfil s11-backend

- Inicialização e preparação pelo harness, documentação do banco e checks de API e cliente: exit 0. Banco: 221/221 em 18 arquivos. Lint, typecheck, build e diff check: exit 0.
- Suíte geral: 1.565 aprovados e 1 falha. O teste novo de contrato mutava uma lista de perfis compartilhada pela instância em memória do OpenAPI. A mutação isolada da operação foi corrigida. O resultado integral anterior é de uma revisão anterior à correção da prova.
- Playwright: 199 aprovados e 17 falhas, exit 1. Os E2E de Manutenções verificam uma lista explícita de perfis S10 e rejeitam s11-backend na preparação. A guarda permaneceu intacta e nenhum perfil anterior foi reutilizado. A homologação integral dos E2E segue pendente.

O alinhamento e o teste de cadastro elevaram a cobertura local para 84 de 119 operações. A rodada dirigida de contratos e motoristas teve 102 aprovações. O reteste após completar as asserções HTTP do cadastro teve 25 aprovações. As contagens se sobrepõem.


### Regressão do perfil Sprint 11 e paridade

- Os dois specs de Manutenções admitem somente perfis dedicados nomeados. As chamadas a verifiedSql permanecem antes das fixtures.
- Os 20 E2E dirigidos passaram no s11-backend. Perfis desconhecidos, perfil de outra worktree, banco incompatível e destino remoto fictício foram recusados pelas guardas.
- A paridade avançou para 89 de 119 operações. A matriz contém as 30 lacunas remanescentes e as novas provas de leitura de Viagens e Abastecimentos.
- Os dois specs de Manutenções e os testes HTTP alterados pertencem ao PR de backend. A worktree de frontend e sua lista funcional de arquivos foram preservadas.

Fechamento após o reteste de Dashboard: 92/119 comprovadas e 27 parciais. O Vitest geral executado durante a rodada aprovou 1.577 testes, incluindo o gate histórico corrigido. A bateria definitiva de integração continua condicionada à conclusão das lacunas restantes.


### SCRUM-206: fechamento prioritário

A matriz avançou de 92 para 117 de 119 operações comprovadas. As duas
mutações de notificações permanecem com divergência documental histórica
nos códigos 400/404 e dependem de decisão explícita sobre transição do
contrato. As provas da sessão, persistência e idempotência estão vinculadas.
Os testes e a documentação desta etapa pertencem ao PR backend. O inventário
do PR frontend e a worktree de frontend permanecem preservados.

## Arquivos para revisão antes da publicação

### PR de backend (50 arquivos)

- `backend/src/database/scripts/apply-test-migrations.ts`
- `backend/src/database/scripts/provision-s9-full.ts`
- `backend/src/database/scripts/rehearse-test-restore.ts`
- `backend/src/database/scripts/start-test-db.ts`
- `backend/src/database/scripts/verify-test-db.ts`
- `backend/src/shared/contract/registry.ts`
- `backend/tests/contract/generation.test.ts`
- `backend/tests/integration/abastecimentos-anexos-s9.test.ts`
- `backend/tests/integration/abastecimentos-cadastro-s9.test.ts`
- `backend/tests/integration/abastecimentos-consultas-s9.test.ts`
- `backend/tests/integration/abastecimentos-indicadores-s9.test.ts`
- `backend/tests/integration/anexos-s9.test.ts`
- `backend/tests/integration/anotacoes-s9.test.ts`
- `backend/tests/integration/dashboard-consolidado-s9.test.ts`
- `backend/tests/integration/dashboard-indicadores.test.ts`
- `backend/tests/integration/documentos-s9.test.ts`
- `backend/tests/integration/http-errors.test.ts`
- `backend/tests/integration/manutencoes-s10.test.ts`
- `backend/tests/integration/motoristas-disponibilidade-s10.test.ts`
- `backend/tests/integration/notificacoes.test.ts`
- `backend/tests/integration/relatorios-s10.test.ts`
- `backend/tests/integration/solicitacoes-http.test.ts`
- `backend/tests/integration/svo-acompanhamento.test.ts`
- `backend/tests/integration/svo-operacional.test.ts`
- `backend/tests/integration/svo-triagem.test.ts`
- `backend/tests/integration/usuarios-sessao.test.ts`
- `backend/tests/integration/veiculos-contract.test.ts`
- `backend/tests/integration/veiculos-foto-retry.test.ts`
- `backend/tests/integration/viagens-agendamento-http.test.ts`
- `backend/tests/integration/viagens-consultas-http.test.ts`
- `backend/tests/integration/viagens-correcao-http.test.ts`
- `backend/tests/integration/viagens-evidencias-http.test.ts`
- `backend/tests/integration/viagens-execucao-http.test.ts`
- `backend/tests/integration/viagens-validacao-http.test.ts`
- `backend/tests/unit/solicitacoes.prepare.test.ts`
- `docs/api/inventory.md`
- `docs/api/motoristas.md`
- `docs/api/openapi.yaml`
- `docs/api/scrum-206.postman_collection.json`
- `docs/api/scrum-206-paridade-rbac.md`
- `docs/sprint11-rastreabilidade.md`
- `docs/sprint11-scrum-208.md`
- `docs/sprint11-scrum-209-performance.md`
- `docs/testing.md`
- `package.json`
- `package-lock.json`
- `scripts/generate-api.ts`
- `tests/e2e/anotacoes-scrum-206.spec.ts`
- `tests/e2e/manutencoes.spec.ts`
- `tests/e2e/manutencoes-indicadores.spec.ts`

### PR de frontend (5 arquivos)

- `frontend/src/pages/abastecimentos/Abastecimentos.tsx`
- `frontend/src/pages/abastecimentos/Abastecimentos.css`
- `frontend/src/pages/abastecimentos/IndicadoresAbastecimentos.tsx`
- `frontend/src/shared/services/abastecimentos.service.ts`
- `tests/e2e/abastecimentos.spec.ts`

As cópias de harness e dos dois E2E de Manutenções na worktree frontend foram preservadas. O conteúdo compartilhado entra pelo PR de backend. Os resultados locais e artefatos ignorados ficam fora dos PRs.


### Regressão definitiva no s11-backend

Na ordem solicitada, db:test:start, db:test:prepare, db:docs:check,
api:check, client:check, test:db, test, lint, typecheck, build, test:e2e
e git diff --check terminaram com exit 0. Foram 221 testes de banco em
18 arquivos, 1.603 testes gerais em 144 arquivos e 216 E2E. As contagens
de banco e suíte geral se sobrepõem. Não somar aos retestes dirigidos.


## Preparação da entrega

### Decisão contratual da SCRUM-206

Cobertura mantida em 117/119. As provas HTTP das duas operações parciais
confirmam escopo da sessão, ausência de alteração na caixa alheia, idempotência,
200/401/405/500 e falha sanitizada. 400 e 404 por identificador pertencem à
leitura individual. 404 do dispatcher para caminho desconhecido e 400 de
mensagem HTTP inválida não são resultados de domínio dessas rotas literais.
O consumidor interno valida o DTO de sucesso e trata erros pelo cliente comum.
Consumidores externos continuam sujeitos ao OpenAPI publicado.

O README da API exige revisão explícita em tarefa própria, inclusive para
alterações compatíveis em operações existentes. A retirada foi mantida como
proposta. Diff da fonte, sujeito à aprovação do responsável pelo contrato:

```diff
-        runtimeValidation:true,status:200,errors:[400,401,404,500],notes:'Sem corpo; destinatário sempre pela sessão. Leitura idempotente. Sincronizar materializa vencimentos até 30 dias apenas para ADM/Gestor; chave por validade/fase impede duplicatas.'})),
+        runtimeValidation:true,status:200,
+        errors:path==='/api/notificacoes/{id}/ler'?[400,401,404,500]:[401,500],
+        notes:'Sem corpo; destinatário sempre pela sessão. Leitura idempotente. Sincronizar materializa vencimentos até 30 dias apenas para ADM/Gestor; chave por validade/fase impede duplicatas.'})),
```

A transição histórica proposta deve admitir somente os dois pares exatos de
operações anterior e posterior. Em cada par, recompor no candidato apenas
as duas respostas históricas e exigir igualdade integral com a operação
anterior, incluindo segurança, perfis e DTO. Qualquer outra mudança deve
continuar falhando. Se aprovada, regenerar por `api:generate` e
`client:generate`, rodar os checks e validar os testes da transição e do
consumidor. Nesta entrega o gate permanece intacto e os testes negativos
exercitam a recusa atual.

### Roteiro de validação após autorização

1. **SCRUM-206, executor da homologação**. Confirmar o backend loopback da
   worktree, perfil s11-backend e identidade fsph_s11_backend pelo harness.
   No Postman, importar `docs/api/scrum-206.postman_collection.json` e ajustar
   a variável `base` à porta do backend isolado confirmada. No Thunder Client,
   replicar método e URL da coleção e configurar Bearer somente em ambiente
   local. Executar sem sessão, depois repetir com fixture autorizada e perfil
   indevido. Conferir HTTP, erro, DTO e X-Request-Id. Para propriedade,
   comparar o mesmo recurso com tokens próprios e alheios. Para mutações,
   usar fixtures exclusivas, registrar o estado inicial, consultar o
   pós-estado e encerrar ou limpar conforme o cenário. Para notificações,
   reler as duas caixas depois de repetir a operação e conferir a primeira
   leitura. Nenhum token ou dado pessoal deve entrar em evidências.
2. **SCRUM-207, QA e backend**. No isolado, abrir duas sessões, buscar a
   mesma versão documental, enviar duas alterações válidas e conferir um
   200, um 409, uma versão nova, autoria da vencedora e anexos preservados.
   Usar o protocolo de pós-estados da tabela de concorrência para provas
   adicionais de reservas, viagens ou SVO quando exigidas. Usar fixtures
   separadas. Consultas compartilhadas somente com autorização para leitura.
3. **SCRUM-208, responsável pelo ambiente**. Com SCRUM-214, confirmar SHA,
   contexto de deploy, backend e destino de staging no Netlify antes de
   acessar a API. Seguir a seção Intervenção manual no Netlify do runbook:
   comprovar proxy, sessão, rotas e logs correlacionados. Qualquer escrita
   de smoke exige autorização própria e fixtures aprovadas. Pela SCRUM-281,
   confirmar o agendador efetivo, contexto, frequência UTC e histórico.
   A ativação depende do responsável pelo serviço publicado.
4. **SCRUM-209, responsável pelo aceite**. Revisar os resultados locais,
   recortes e limitações do relatório. Preservar a orientação de reler o
   comprovante antes de reenviar quando a resposta do Storage se perde.
   A validação de capacidade ou SLA não faz parte da prova local.
5. **SCRUM-275, Produto e frontend**. Obter o protótipo aprovado, acessar
   Abastecimentos e abrir Indicadores em ADM e Gestor. No Gestor, usar
   `/gestor/abastecimentos/indicadores`. Comparar alinhamento, filtros,
   moeda e unidades a 390, 768 e 1280 px. Aplicar período e veículo, limpar
   filtros e confirmar a volta à listagem. Conferir estados vazio e
   distância ou evolução indisponível sem substituir ausências por zero.
6. **SCRUM-277, QA de acessibilidade**. Repetir o fluxo com teclado e
   leitor de tela aprovado. Percorrer título, filtros, aplicar, limpar
   e voltar. Conferir nomes acessíveis, ordem e retorno do foco, contraste,
   overflow e anúncio de carregamento, erro, vazio e recuperação nas três
   larguras. Registrar tecnologia assistiva, versão, navegador e cenário.

### Ordem e responsabilidades

Revisar e integrar primeiro o PR de backend (50 arquivos), que contém a
versão única do harness e os dois specs de Manutenções compartilhados.
Depois alinhar a base do PR de frontend ao backend aceito e publicar
somente seus cinco arquivos de apresentação, serviço e teste. As cópias da
infraestrutura na worktree frontend foram preservadas nesta etapa.

O responsável pelos cards fornece os critérios oficiais e o catálogo
BL01–BL32, UC01–UC13 e RF/RN/RNF, incluindo o contrato RF48–RF50 quando
existente e as referências de aceite das SCRUMs 191 e 258. Produto fornece
o protótipo aprovado. Segurança e responsável pelo aceite registram a
decisão formal do risco ExcelJS 4.4.0/UUID 8.3.2. O usuário autoriza as
execuções manuais ou compartilhadas. SCRUM-214 e SCRUM-281 dependem dos
responsáveis pela infraestrutura. A coleta oficial fica para etapa própria.


### Homologação manual do backend isolado — relato do executor

SCRUM-206 e SCRUM-207, API local 3307, perfil s11-backend. O executor
confirmou os retornos JSON esperados. Veículo ID 110, placa S11A207, e
documento ID 98. Versão inicial 1. A edição pelo ADM gerou a versão 2
com validade 2030-02-15. A edição do Gestor com versão desatualizada
retornou CONFLITO. O estado final permaneceu preservado. O histórico
continha exatamente duas versões, ambas atribuídas ao autor -27001.
Os códigos HTTP e cabeçalhos não informados pelo executor continuam
pendentes de confirmação. Preservar as duas fixtures até a revisão final.
Registro local de homologação, sem coleta de evidências oficiais.


### Homologação manual isolada de frontend — SCRUM-275 e SCRUM-277

O executor informou a conclusão do roteiro principal dos testes 17 a 25.
O quadro abaixo organiza o relato na ordem do roteiro. Ele não atribui
status HTTP, capturas ou medições individuais que o executor não informou.

| Teste | Resultado registrado |
| --- | --- |
| 17 | Filtros e consumo numérico. Em 15/01/2026, Todos os veículos retornou R$ 63,00, 10,50 L e Dados insuficientes, sem erro. Na fixture positiva, de 01/01/2027 a 03/01/2027: R$ 467,75, 75,25 L e 6,6889 km/L. |
| 18 | Estado vazio em recorte sem abastecimentos. |
| 19 | Persistência dos filtros após recarregar no isolado. Os parâmetros da URL após F5 foram confirmados na homologação compartilhada. |
| 20 | Acesso e consulta pelo Gestor de Frota. |
| 21 | Validação de datas, incluindo a rejeição do período invertido. |
| 22 | Estado de carregamento observado. A conclusão da consulta com 3G permanece pendente. |
| 23 | Estado de erro e recuperação da consulta. |
| 24 | Responsividade exercitada no roteiro principal. A conferência móvel complementar permanece pendente. |
| 25 | Navegação por teclado exercitada. A homologação com leitor de tela permanece pendente. |

O ambiente foi exclusivamente s11-frontend, com API loopback. O protótipo
de listagem dos dois perfis orientou o visual. Não existe tela específica
de indicadores no protótipo informado. Os 17 E2E dirigidos, lint,
typecheck, build e diff check passaram anteriormente no frontend.
Os 1.614 testes gerais do backend e os 221 de banco e 216 E2E da regressão
de referência mantêm seus escopos e estados de código originais.
A coleta de evidências oficiais não faz parte deste relato local.


## Plano para homologação integrada em ambiente compartilhado

1. Depois do aceite técnico e da integração das duas branches, registrar os
   SHAs candidatos e conferir OpenAPI, cliente e compatibilidade das 21 migrations.
   Pedir preflight manual READ ONLY de identidade efetiva, ledger, colunas,
   constraints, permissões e RLS. A homologação fica condicionada ao resultado.
2. Com autorização expressa para conectar, iniciar backend e frontend em
   portas loopback dedicadas e simultâneas. Apontar o proxy do frontend para
   a API candidata de backend. Somente a API acessa o banco compartilhado.
   Preservar portas, bancos e processos isolados já usados.
3. Confirmar TLS, desativar schedulers, cron e integrações externas e proteger
   a sessão inicial com READ ONLY, inclusive após reconexões. O Postman e a
   interface devem usar a mesma API candidata. Conferir sessão, autorização,
   filtros e DTO de indicadores por consulta. Usar identidades autorizadas.
4. Submeter previamente qualquer escrita a autorização específica, delimitando
   operação, conta, registros, janela e encerramento. Qualquer SQL no
   Supabase será executado manualmente pelo usuário em consultas nomeadas,
   comentadas e salvas com Sprint e SCRUM, inclusive eventual DDL.
5. Manter carga, concorrência, cenários destrutivos e testes de falha em
   ambientes isolados. As duas entregas continuam em PRs separados.


### Preflight compartilhado e inicializador de homologacao restrita

- Retorno manual do SQL Editor: 21/21 migrations, zero indices invalidos e
  17 divergencias. Seis CHECKs de viagem estavam validados no compartilhado.
  Preservar o estado validado e conferir os predicados sem o sufixo NOT VALID
  com o SQL complementar S11-02_Divergencias_READ_ONLY.sql.
- A leitura sem -Encoding UTF8 no Windows PowerShell corrompeu o valor esperado
  do enum no SQL copiado. O PostgreSQL isolado confirmou o hexadecimal
  5241424543c3834f5f53564f. Copiar os SQLs com Get-Content -Raw -Encoding UTF8.
- Dez tabelas tem RLS ativo no compartilhado. A identidade postgres do Editor
  tem BYPASSRLS e nao comprova as permissoes ou a visibilidade da futura conta
  da aplicacao. Identidade efetiva de leitura ainda nao confirmada.
- O inicializador fora do Git passou no perfil descartavel
  s11-frontend-integracao, portas locais 3311/5184. Duas conexoes fisicas
  verificadas, oito operacoes HTTP bloqueadas, login sem alteracao nos
  conjuntos observados, nenhuma sincronizacao no navegador e estado preservado.
  O teste local usou loopback. TLS e RLS com a identidade autorizada ainda
  precisam de verificacao antes do uso compartilhado.


- Diagnostico autorizado da identidade compartilhada: DATABASE_URL ausente nos
  escopos Process, User e Machine disponiveis a execucao. Nenhuma identidade
  dedicada foi confirmada pela configuracao versionada. A conexao nao foi
  tentada. Identidade efetiva, TLS, privilegios, memberships, visibilidade sob
  RLS e READ ONLY em duas conexoes permanecem pendentes. O resultado do SQL
  Editor vale somente para sua propria sessao. Backend e frontend nao liberados.


- Diagnostico posterior autorizado concluido: a configuracao legada da Sprint 8
  apontou para o projeto compartilhado, pooler 6543, banco postgres e TLS com
  certificado e hostname verificados. Duas conexoes simultaneas tiveram PIDs
  PostgreSQL distintos, identidade postgres e transacao READ ONLY explicita.
  O padrao de sessao estava off nas duas. O papel possuia BYPASSRLS, era dono
  das 11 tabelas verificadas, tinha privilegios de escrita e podia assumir
  papeis adicionais. Todas as 11 tabelas tinham linhas visiveis, RLS habilitado
  sem FORCE e sem politicas. Nenhuma credencial dedicada de leitura foi
  identificada. As conexoes foram encerradas e a inicializacao segue bloqueada
  com essa identidade. Nenhuma escrita ou teste de mutacao foi executado.


### Homologação integrada de abastecimentos no Supabase compartilhado

O executor confirmou a homologação pela interface e pelo Postman com a mesma
API candidata, em loopback. As duas worktrees partiam de 5538148ed5e6afe8b2572a57011934db45fb3e17
com suas alterações locais. ADM e Gestor autenticaram e acessaram os indicadores.

| Recorte | Resultado confirmado |
| --- | --- |
| Histórico geral | 7 registros, 122,50 L e R$ 619,00 |
| 18/11/2026 | 41,00 L e R$ 176,00 |
| SVO-1003, ID 12, em 18/11/2026 | 20,00 L, R$ 50,00 e consumo DADOS_INSUFICIENTES |

A comparação direta entre Postman e interface confirmou o recorte SVO-1003, ID 12, em 18/11/2026. Os demais recortes foram conferidos pela interface. Foram confirmados
persistência após F5, limpeza dos filtros, estado vazio e rejeição de datas
invertidas. A distância total permaneceu indisponível conforme o contrato.
O acesso sem autenticação retornou NAO_AUTENTICADO. O Gestor autenticou após
o bloqueio temporário esperado do limitador de login. A confirmação manual
não inclui status HTTP nem cabeçalhos dessa rodada.

A listagem autenticada de manutenções foi confirmada pelo Gestor. Após a liberação das 61 consultas, os demais módulos conferidos pareceram funcionar normalmente, sem aprovação individual de todos os fluxos. Anotações e marcação de notificações como lidas permaneceram intencionalmente bloqueadas na sessão operacional. As provas isoladas permanecem identificadas em
suas seções. As evidências oficiais serão organizadas após o merge.


### Integração com a main 50dbe56

As duas candidatas avançaram por fast-forward, sem conflitos e sem novos
commits. A main atualizou as telas de SVO e transferiu o agendamento
versionado para o Netlify. Não houve mudança em migrations, rollbacks,
fontes de contrato ou harness na atualização da main.

A regressão dirigida passou em 69 E2E no banco descartável, incluindo
17 de Abastecimentos e 52 de SVO. Typecheck, build e gates de OpenAPI e
cliente passaram nas duas candidatas. O gate de schema e DER passou no
perfil descartável do backend. O código de agendamentos herdado da main
apresentou duas falhas de lint preserve-caught-error e dois testes do
logger falharam pela combinação inválida de dateStyle e timeStyle com
timeZoneName. O teste direto de Intl confirmou o erro. As correções
desses pontos não fazem parte dos diffs locais da Sprint 11.


### Encerramento dirigido após a auditoria

| SCRUM | Requisito | Prova correspondente |
| --- | --- | --- |
| 207 | Solicitação, decisão, reserva, alocação, agenda e histórico | solicitacoes-http.test.ts:65. A recusa com justificativa e o DTO de decisão estão na tabela de casos do mesmo arquivo, linha 387. |
| 207 | Registro SVO e etapa parcial | svo-registro.test.ts:57 e svo-triagem.test.ts:98. O rascunho não decide nem gera ordem. |
| 207 | Ramo SVO e ramo IML | svo-triagem.test.ts:118 e :152: geração única e recusa de repetição em SVO, preservação da decisão e ausência de ordem em IML. |
| 207 | Ocupação, despacho, recarga e execução | svo-operacional.test.ts e svo-despacho-real.spec.ts:109 e :224. O quinto corpo é recusado. O E2E pós-integração repetiu os fluxos SVO alterados pela main. |
| 207 | Viagem única, notificação, início, conclusão, validação e correção | viagens-agendamento-http.test.ts, viagens-notificacoes-http.test.ts, viagens-execucao-http.test.ts, viagens-validacao-http.test.ts e viagens-correcao-http.test.ts. A execução cobre rollback da foto e a correção cobre versão, odômetro, foto e falha de auditoria. |
| 207 | Evidências, abastecimentos, documentos e dashboard | viagens-evidencias-http.test.ts, abastecimentos-cadastro-s9.test.ts, abastecimentos-consultas-s9.test.ts, abastecimentos-anexos-s9.test.ts, abastecimentos-indicadores-s9.test.ts, documentos-s9.test.ts, documentos-rf46.test.ts, documentos-bytea.test.ts, dashboard-consolidado-s9.test.ts e anotacoes-s9.test.ts. Provas compostas por etapas, sem atribuir uma única execução a toda a jornada. |
| 208 | Recuperação, guarda de reversão e continuidade | rehearse-test-restore.ts compara schema e fingerprints. O piloto de arquivos verifica recusa de rollback com dados e preservação de fingerprints. http-errors.test.ts e abastecimentos-anexos-s9.test.ts:177 comprovam serviço saudável após falha ou interrupção, em cenários separados do restore. |
| 209 | Upload no limite e rejeição acima do limite | abastecimentos-anexos-s9.test.ts:134 recebe 5.242.880 bytes, retorna 201, conserva autoria e relê os bytes com HTTP 200. O caso seguinte comprova 413/415 e preserva o comprovante anterior. Preservadas as provas de timeout e ambiguidade do Storage. |

#### Proposta para aprovação contratual da SCRUM-206

Em backend/src/shared/contract/registry.ts, retirar somente 400 e 404 dos
arrays de erro de POST /api/notificacoes/ler-todas e
POST /api/notificacoes/sincronizar. Conservar 200, 401, 405 e 500, além de
schemas, método, caminhos, autenticação e perfis. O POST por ID mantém sua
lista completa. Nenhuma mudança no runtime. Gerar OpenAPI, inventário e
cliente pelos mecanismos oficiais. O gate histórico deverá admitir somente
a retirada dos quatro códigos nesses dois caminhos e continuar recusando
remoção de respostas de outras rotas, alterações de perfis, autenticação,
schemas e mudanças na leitura individual. A proposta aguarda aprovação
do responsável pelo contrato e validação dos consumidores tipados.

#### Solicitações para as dependências operacionais

- SCRUM-214: fornecer projeto e contexto Netlify, URL autorizada, deploy ID,
  SHA, destino efetivo da API e autorização de smoke. Confirmar redirects,
  TLS, headers, logs correlacionados e plano de retorno a SHA conhecido.
  Separar autorização de leitura da autorização de escritas com fixtures.
- SCRUM-281: fornecer identidade e privilégios efetivos dos jobs, agenda UTC,
  flag de manutenção, evidências de execução, falha e recuperação, e confirmar
  desligamento da agenda anterior. Aguardar correção comum do PR #113 e
  autorização própria antes de ativar qualquer emissão.

### Consolidacao de 03/12/2026

Esta secao atualiza as pendencias historicas registradas acima.

- SCRUM-206: transicao contratual autorizada pelo lider, aplicada
  exclusivamente as duas rotas literais de notificacoes. Gates de
  OpenAPI e cliente aprovados. 40 testes contratuais aprovados
  em duas execucoes dirigidas.
- SCRUM-207: rastreabilidade dos fluxos e concorrencia consolidada
  na matriz de encerramento dirigido. Provas compostas por etapas,
  sem alegar uma unica jornada integral.
- SCRUM-208: corrigidas as falhas herdadas dos agendamentos e do
  logger. Seis testes de jobs e dois de logger aprovados.
  A validacao operacional publicada permanece dependente das
  SCRUM-214 e SCRUM-281.
- SCRUM-209: 99 testes de arquivos e infraestrutura aprovados
  no banco descartavel, incluindo o limite exato de 5 MiB.
- SCRUM-275 e SCRUM-277: 17 E2E de abastecimentos aprovados na
  rodada anterior de integracao com a main 50dbe56.
- Harness: cadastrados os perfis descartaveis de integracao
  nas portas 55531 e 55532, preservando as worktrees autorizadas
  e as verificacoes de identidade.

As ultimas rodadas dirigidas totalizam 147 testes aprovados,
sem equivaler a uma nova execucao integral da suite.

Permanecem pendentes a validacao final das candidatas, os PRs,
a homologacao externa autorizada e as evidencias oficiais
apos o merge. Nenhuma migration ou escrita compartilhada
foi executada nesta consolidacao.


### Estado final para revisão pré-PR — 03/12/2026

- Backend: 147 arquivos de testes, 1.623 testes aprovados, exit 0.
  SCRUM-206: 119/119 operações comprovadas no escopo local.
- Frontend: 18/18 cenários E2E aprovados em execuções complementares.
  O último cenário corrigido teve três execuções consecutivas aprovadas
  sem retries. Esses resultados não representam uma única execução de 18 testes.
- Lint, typecheck, build, API Check e Client Check aprovados nas verificações
  registradas. Nenhuma regressão integral foi repetida na revisão pré-PR.
- Homologação compartilhada restrita: API 3311, interface 5184 e 61 consultas
  autorizadas com transações READ ONLY. Prontidão registrada, sessão sem
  autenticação HTTP 401 e página de login HTTP 200. O usuário não relatou
  novos defeitos na navegação além dos bloqueios intencionais de anotações
  e mutações de notificações. O PID 29532 e as duas portas já estavam sem
  processo/listener na verificação de encerramento. Nenhum sinal foi enviado.
- Homologação isolada: usuário confirmou notificações, anotações e registro
  de abastecimento. A sessão compartilhada não comprova operações de escrita.
- Evidências oficiais e Jira ficam para depois do merge. Publicação efetiva,
  SHA servido, staging e agendamentos continuam sujeitos a SCRUM-214 e
  SCRUM-281. O risco residual ExcelJS/UUID segue registrado sem override.
