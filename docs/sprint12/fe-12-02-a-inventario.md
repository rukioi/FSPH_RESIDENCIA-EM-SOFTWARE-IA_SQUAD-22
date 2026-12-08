# FE-S12-02-A — Inventário visual e referência ADM

Subtask [SCRUM-307](https://unit-tiradentes.atlassian.net/browse/SCRUM-307), da tarefa [SCRUM-297](https://unit-tiradentes.atlassian.net/browse/SCRUM-297).

Este inventário foi feito pela leitura das rotas e dos estilos do frontend. As medidas abaixo são os valores declarados no CSS, não medições de uma captura em execução. A validação visual em 390, 768 e 1280 px e as capturas antes/depois ficam para a revisão de interface; não foram executadas nesta etapa.

## Referência: dashboard ADM

O ADM usa `AdminLayout`; o conteúdo do dashboard reutiliza `DashboardGestor.css`, `KpiCards.css` e `Widgets.css`. Portanto, o dashboard ADM já é a referência compartilhada de proporção e componentes para a gestão da frota.

| Elemento | Referência declarada no frontend |
| --- | --- |
| Container principal | `.conteudo`: `32px 40px 48px`; até 900 px: `24px 16px 40px`. O container aceita toda a largura disponível e usa `minmax(0, 1fr)` na coluna principal. |
| Menu ADM | `272px`; cabeçalho superior `68px`. No tablet/celular o menu vira gaveta, limitada a `86vw`. |
| Título de dashboard | `.cabecalho-pagina h1`: `30px`, peso `900`, line-height `1.2`; descrição `17px`. Cabeçalho quebra linha quando não há largura. |
| Indicadores | `.cards-kpis`: 4 colunas iguais, gap `20px`; 2 colunas até 1000 px e 1 até 600 px. Cards com mínimo de `130px`, padding `22px`, raio `16px`; no celular mínimo `110px`. |
| Painéis | `.dashboard-modulos`: 6 frações iguais, gap `20px`; 2 colunas até 1200 px e 1 até 640 px. Os primeiros dois painéis ocupam metade da grade; o último ocupa a largura toda. |
| Botões e foco | Controles do dashboard têm mínimo de `40–42px`. O foco visível é um contorno de `3px`; links e filtros permanecem operáveis por teclado. |
| Tokens | Fundo `#f2f5fa`, superfície branca, borda `#dbe3ee`, texto `#0f1f38`, texto suave `#5a6b85`, azul institucional `#0a2f5e`/`#1f5eff`, raio base `12px`. |

Referências de código: `frontend/src/layouts/administrador/AdminLayout.css`, `frontend/src/pages/administrador/DashboardAdm.tsx`, `frontend/src/pages/gerente/DashboardGestor.css`, `frontend/src/features/dashboard/KpiCards.css`, `frontend/src/features/dashboard/Widgets.css` e `frontend/src/shared/styles/tema.css`.

## Inventário de rotas e superfícies

As rotas abaixo vêm de `frontend/src/app/App.tsx` e `frontend/src/app/routes/rotas.ts`. O roteador do ADM converte as telas compartilhadas de `/gestor/*` para `/admin/*` na URL visível; o conteúdo e os componentes são os mesmos.

| Perfil / área | Rotas e telas | Superfícies encontradas |
| --- | --- | --- |
| ADM | `/admin/dashboard`, `/admin/configuracoes`, `/admin/auditoria`, `/admin/documentos`; rotas compartilhadas de solicitações, calendário, veículos, motoristas, abastecimentos, fornecedores e relatórios visíveis sob `/admin/*`. | Dashboard com KPI e painéis; configuração com tabela e modais; auditoria com filtros, tabela e paginação; documentos; listas, detalhes, formulários e modais compartilhados com Gestor. |
| Gestor de Frota | `/gestor/dashboard`, `/gestor/solicitacoes` e detalhes/edição/aprovação por ID, `/gestor/calendario`, `/gestor/veiculos` e detalhe/manutenções/histórico de abastecimento por veículo, `/gestor/motoristas` e detalhe, `/gestor/documentos`, `/gestor/abastecimentos`, `/gestor/abastecimentos/indicadores` e detalhe, `/gestor/fornecedores` e detalhe, `/gestor/relatorios` e relatórios de veículo/motorista/solicitação/abastecimento, `/notificacoes`. | Painel de indicadores; listagens e filtros; tabelas com ações; calendário e painel lateral; detalhes; formulários/modais; relatórios paginados e exportáveis; notificações. |
| Solicitante | `/solicitante/nova-solicitacao`, `/solicitante/minhas-solicitacoes`, detalhe/edição por ID e `/notificacoes`. | Formulário de solicitação; lista filtrável; detalhe com histórico, anexos e comentários; formulário de edição conforme estado permitido; notificações. |
| Motorista / equipe de coleta | `/motorista/login` abre o portal `ViagensMotorista`; no fluxo SVO, `/svo/equipe/minhas-ordens` e `/svo/equipe/ordens/:id/execucao`. | Portal de viagens; listagem de ordens atribuídas e tela de execução SVO. As rotas SVO usam o layout visual SVO. |
| Atendente SVO | `/svo` e `/svo/dashboard`, `/svo/relatorios`, `/svo/solicitacoes`, `/svo/solicitacoes/nova`, detalhe e triagem por ID, `/svo/ordens`, detalhe e despacho por ID, `/notificacoes`. | Dashboard e painéis; relatórios; lista e cadastro; detalhe/triagem; lista/detalhe/despacho de ordens; notificações. |

Rotas de entrada sem autenticação (`/login` e `/motorista/login`) e previews de desenvolvimento do SVO não são páginas autenticadas dos cinco perfis, mas entram na verificação de identidade visual quando compartilharem os componentes de interface.

## Diferenças identificadas por rota/layout

| Área | Implementação atual observada | Encaminhamento para as próximas subtasks |
| --- | --- | --- |
| ADM dashboard e Gestor dashboard | Mesmo componente estrutural e os mesmos widgets; mudam textos de apoio e alguns links/IDs de âncora. | Usar como referência comum; preservar dados, filtros, links e identificadores de cada perfil. |
| ADM e Gestor — páginas operacionais | `AdminLayout.css` e `GestorLayout.css` mantêm shells equivalentes, mas duplicados. As páginas usam CSS de domínio e cabeçalhos com padrões diferentes (`pagina__topo`, `cabecalho-pagina` e cabeçalhos de módulo). | Na B, padronizar páginas ADM/Gestor com componentes já existentes; evitar refatorar shell compartilhado sem necessidade. |
| Solicitante | Reutiliza `GestorLayout.css`, mas conserva itens e identidade de navegação próprios; conteúdo vem de `features/solicitacoes` e telas do solicitante. | Na C, padronizar os componentes de conteúdo sem ampliar permissões nem alterar os fluxos da solicitação. |
| Motorista | Portal de viagens está em `pages/motorista`; execução de ordens fica em `features/svo` e no layout SVO. | Na C, cobrir ambos os pontos de entrada e uso móvel sem introduzir novos endpoints ou estados. |
| SVO | `SvoLayout.css` define shell, tokens, tipografia Inter e cores próprias; telas operacionais seguem os componentes `.svo-*`. | Na C, preservar essa identidade e harmonizar proporções/espacamentos de conteúdo, sem converter o SVO para o shell ADM. |
| Listagens e tabelas | Veículos, motoristas, abastecimentos, usuários, auditoria e SVO usam classes/tabelas de domínio; parte delas possui rolagem interna e breakpoints próprios. | Na B/C, manter rolagem interna intencional e ações alcançáveis; não causar overflow horizontal na página. |
| Formulários e modais | Formulários estão em componentes por domínio; vários têm CSS próprio e pontos de quebra locais. | Na B/C, reaproveitar tokens e controles existentes; preservar validação, rótulos, estados, permissões e confirmação da API. |

## Componentes e padrões para reutilização

- Layouts existentes: `AdminLayout`, `GestorLayout`, `SolicitanteLayout` e `SvoLayout`.
- Tokens e controles globais: `shared/styles/tema.css` (`.btn`, `.campo`, `.cartao`, `.badge`, `.pagina__topo`, `.pagina__titulo`, `.pagina__descricao`, `.paginacao`, `.vazio`).
- Peças do dashboard: `KpiCards`, `Widgets`, `DistribuicaoGestor` e `CartaoMotoristasCandidatos`.
- Componentes transversais: `Select`, `DatePicker`, `Paginacao`, `Anexos`, `Anotacoes`, `Sininho` e componentes de solicitação/SVO já existentes.
- As listagens devem conservar seus controles de estado remoto, filtros locais, paginação e feedback acessível (`role="status"`/`role="alert"`).

## Bloqueios e coordenação

- A consulta Jira das subtasks A–D não encontrou issue ligada com relação **“is blocked by”**. A SCRUM-307 não tem bloqueio formal registrado.
- A SCRUM-297 cita coordenação com a SCRUM-211 (refinamento de UI/UX, responsividade e acessibilidade); ela aparece **Em andamento**. A SCRUM-203 (regressão E2E/homologação) também aparece **Em andamento**. São referências de coordenação e validação transversal, não vínculos Jira de bloqueio da SCRUM-307.
- Não foi enviada mensagem nem feita alteração remota no Jira. A matriz e as medidas ficam neste arquivo para revisão e reaproveitamento nas subtasks B–D.
- Nenhuma alteração de backend/API é necessária para este inventário.

## Limites desta etapa

- Escopo executado: inventário de rotas, componentes e dimensões CSS da referência ADM.
- A implementação de B foi adicionada à branch combinada `feat/fe-12-02-A-B`, conforme combinado depois da revisão desta subtask. As próximas subtasks serão tratadas uma por vez.
- Conforme solicitado, não foram executados testes, E2E, build ou capturas. A verificação visual em 390/768/1280 px e as evidências comparativas ficam pendentes para a revisão da interface.
