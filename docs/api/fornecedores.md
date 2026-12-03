# Fornecedores de locação

As rotas usam a sessão da aplicação e aceitam `ADM` e `GESTOR_FROTA`. O cadastro representa empresas de locação. Veja [OpenAPI](./openapi.yaml) para os schemas e [inventário](./inventory.md) para as operações.

| Método e caminho | Entrada | Resposta |
| --- | --- | --- |
| `GET /api/fornecedores` | `busca`, `situacao` (`ATIVO` ou `INATIVO`), `page`, `limit` | `200`, `{ data, meta }` |
| `GET /api/fornecedores/{id}` | ID decimal do fornecedor | `200`, `{ data }` com `total_veiculos` e `veiculos` |
| `POST /api/fornecedores` | `razao_social`, `nome_fantasia`, `cnpj`, `telefone`, `email`, `endereco` e `ativo` opcional | `201`, `{ data }` |
| `PATCH /api/fornecedores/{id}` | Um ou mais campos do cadastro | `200`, `{ data }` |

Sem `situacao`, a lista inclui ativos e inativos. `page` começa em 1, `limit` tem padrão 20 e aceita valores de 1 a 100. A pesquisa aceita razão social, nome fantasia e CNPJ com ou sem máscara. A ordenação é por razão social e ID. O total da página usa os mesmos filtros da lista. A contagem de veículos considera a chave estrangeira de veículos `LOCADO`, sem presumir relação a partir do texto legado.

O servidor valida o formato e os dígitos verificadores do CNPJ numérico ou alfanumérico. A API responde com o CNPJ em maiúsculas e sem máscara. Cadastro e edição gravam auditoria com o usuário da sessão na mesma transação. Novos fornecedores são ativos por padrão. Alterar `ativo` preserva os vínculos existentes. A API não oferece exclusão física de fornecedores.

## Vínculo no cadastro de veículos

O `POST /api/veiculos` e o `PUT`/`PATCH /api/veiculos/{id}` aceitam `fornecedor_locacao_id` como string decimal para veículo `LOCADO`. A primeira associação, ou a troca para outro fornecedor, exige que ele exista e esteja ativo. O servidor valida a situação e grava a relação na mesma transação. Vincular por ID usa a razão social para preencher o campo textual legado. Reenviar o mesmo ID mantém uma relação existente mesmo após inativar o fornecedor.

Clientes antigos podem continuar enviando o texto `fornecedor_locacao`. Mudar esse texto, sem enviar ID, retira a associação estruturada se ela existir. Alterar o vínculo do veículo para `PROPRIO` limpa os dois campos. O ID estruturado aparece somente nas respostas à gestão e apenas para veículos associados. As consultas do Atendente SVO mantêm os campos que já recebiam.

## Erros

O contrato usa `{ error: { code, message, fields? } }`. Filtros, dados, CNPJ ou associação incompatível retornam `400`. Sessão ausente ou inválida retorna `401`. Perfil sem acesso retorna `403`. Fornecedor ausente retorna `404`. CNPJ duplicado ou nova associação com fornecedor inativo retorna `409`. Falhas inesperadas retornam `500` sem detalhes do banco.
