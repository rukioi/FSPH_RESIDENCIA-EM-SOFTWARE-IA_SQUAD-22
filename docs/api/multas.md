# Multas recebidas

As operações estão disponíveis para os perfis `ADM` e `GESTOR_FROTA`.

## Listagem e filtros

`GET /api/multas` retorna registros paginados. Os filtros são opcionais:

- `placa`: pesquisa parcial da placa do veículo;
- `autoInfracao`: pesquisa parcial do número do auto;
- `inicio` e `fim`: intervalo inclusivo da data de recebimento, no formato `YYYY-MM-DD`;
- `page` e `limit`: paginação (padrões 1 e 20; limite máximo 100).

## Cadastro

`POST /api/multas` recebe JSON ou `multipart/form-data`. Campos obrigatórios:
`veiculoId`, `autoInfracao`, `dataRecebimento`, `dataInfracao`, `descricao` e
`valor`. `dataVencimento` e o arquivo `arquivo` são opcionais. O arquivo aceita
PDF, JPEG ou PNG até 5 MiB e é validado por tipo e assinatura.

O cadastro guarda o autor da sessão e a notificação em armazenamento privado.
Veículo, multa, arquivo e trilha de auditoria são registrados na mesma
transação.

## Download da notificação

`GET /api/multas/{id}/arquivo` retorna os bytes da notificação vinculada.
Requer autenticação de gestão; o identificador não concede acesso por si só.
