# SCRUM-306 — Revisão responsiva por perfil

Subtask [SCRUM-306](https://unit-tiradentes.atlassian.net/browse/SCRUM-306), vinculada à [SCRUM-297](https://unit-tiradentes.atlassian.net/browse/SCRUM-297). O [inventário da subtask A](./fe-12-02-a-inventario.md) detalha os endereços e a referência visual. Esta matriz organiza a conferência da entrega e distingue os roteiros disponíveis das evidências ainda pendentes.

Branch `feat/f12-02-C-D`. A revisão partiu do commit `bb16fb3`. Os roteiros abaixo são para desenvolvimento local ou CI com contas e dados fictícios.

| Perfil e rotas | Diferença ou alteração | Jornada e roteiro disponível | Evidência nesta revisão |
| --- | --- | --- | --- |
| ADM · `/admin/dashboard`, `/admin/svo`, páginas operacionais em `/admin/*`, `/notificacoes` | Dashboard de referência, com ação nos KPIs, atividade paginada e modal de perfil. | Trocar período, paginar atividades, abrir uma solicitação, abrir o perfil e conferir a consulta administrativa SVO. Roteiros em `dashboard-gestor.spec.ts` e `notificacoes.spec.ts`. | Pendente |
| Gestor · `/gestor/dashboard`, solicitações, calendário, frota, documentos, abastecimentos, fornecedores, manutenções, relatórios e `/notificacoes` | Componentes do ADM e Gestor como referência para espaçamento, contraste e navegação. | Percorrer lista, detalhes e formulário de solicitação. Abrir e fechar o perfil por teclado. Roteiros em `dashboard-gestor.spec.ts`, `solicitacoes-gestor.spec.ts` e `perfil-gestor.spec.ts`. | Pendente |
| Solicitante · `/solicitante/nova-solicitacao`, `/solicitante/minhas-solicitacoes`, detalhes, edição e `/notificacoes` | Cabeçalho e modal compartilhado. A lista exibe um único prefixo `#` no protocolo. | Enviar solicitação fictícia, localizar o protocolo, abrir detalhes e conferir formulário e notificações. Roteiros em `comentarios-scrum-268.spec.ts` e `notificacoes.spec.ts`. | Pendente |
| Atendente SVO · `/svo/dashboard`, solicitações, cadastro, detalhe, triagem, ordens, detalhe, despacho, `/svo/relatorios` e `/notificacoes` | Estrutura do ADM compartilhada. Grade e controles revisados, atividades e seleção de motoristas paginadas. Cenários do menu atualizados para os controles compartilhados. | Abrir o painel, percorrer menu e filtros, cadastrar, triar, preparar despacho e consultar a caixa. Roteiros em `svo-preview.spec.ts`, `svo-dashboard.spec.ts` e `svo-despacho-real.spec.ts`. | Pendente |
| Motorista · `/motorista/login`, `/svo/equipe/minhas-ordens` e `/svo/equipe/ordens/:id/execucao` | Portal mantém organização móvel. Menu de execução mantém “Minhas Ordens” ativo, inclusive na prévia. | Abrir a identidade no portal, consultar ordem atribuída, verificar foco e acesso exclusivo à ordem. Roteiros em `login-errors.spec.ts` e `svo-despacho-real.spec.ts`. | Pendente |

## Evidências para anexar à SCRUM-297

- Capturas antes e depois em 390, 768 e 1280 px, com perfil, rota, versão e estado da interface identificados. Antes: versão anterior à mudança. Depois: commit revisado. Usar o mesmo cenário nos dois.
- Conferir, em cada tamanho, foco e teclado, largura de cartões, rolagem horizontal restrita às tabelas que precisam dela e retorno de estados de carregamento, erro e vazio. Registrar as jornadas realizadas e o resultado.
- Registrar commit, PR, ambiente e link do CI com os artefatos. Na consulta desta revisão, o GitHub não retornou execuções por push ou pull request para `bb16fb3`. Os testes e as capturas da matriz não foram executados nesta revisão.
- Remover nomes reais, e-mails, tokens, dados de atendimento e identificadores sensíveis antes de anexar capturas ou logs.
