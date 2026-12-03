# SCRUM-289 — Modelo de fornecedores de locação

O modelo aprovado cria `public.fornecedor_locacao` com CNPJ canônico único, contatos, situação e datas. `public.veiculo.fornecedor_locacao_id` é opcional e indexado. A FK restringe exclusão e a constraint exige `LOCADO` quando o ID está preenchido. Veículos LOCADO históricos podem continuar com o texto `fornecedor_locacao` sem ID durante a transição.

A tabela nova tem RLS e grants explícitos para o papel usado pelo harness, seguindo a estratégia de manutenção. Os perfis ADM e Gestor serão aplicados pela API na SCRUM-290, que valida dígitos de CNPJ, sincroniza texto/ID no fluxo aprovado e impede vínculo novo com fornecedor inativo. A publicação exige conferir o papel real do backend e obter aprovação do responsável pelo banco.

O DVP, Anexo A, p. 7–8, aponta oito candidatos a reconciliação: sete do contrato L&L / Cronos Drive e um da Reis Transportes, encontrados no XLSX e no Supabase como PROPRIO. A migration não altera essas linhas. Para reconciliar, confirmar vigência, pessoa jurídica, CNPJ e contatos antes de aprovar uma carga separada.

## Verificação e retorno

No Docker, usar `db:test:prepare`, `db:docs:generate`, `db:docs:check` e `test:db`. O ensaio cobre texto legado, FK, unicidade, preservação de vínculo inativo, grants e retorno. O SQL de retorno só remove a estrutura se a tabela estiver vazia e nenhum veículo estiver vinculado. Com dados, a operação falha sem removê-los. Reverter aplicação e banco exige avaliar as dependências da API e executar o procedimento aprovado.

Referências: [SCRUM-289](https://unit-tiradentes.atlassian.net/browse/SCRUM-289), [decisão do responsável](https://unit-tiradentes.atlassian.net/browse/SCRUM-289?focusedCommentId=10121) e [CNPJ alfanumérico da Receita Federal](https://www.gov.br/receitafederal/pt-br/acesso-a-informacao/acoes-e-programas/programas-e-atividades/cnpj-alfanumerico).
