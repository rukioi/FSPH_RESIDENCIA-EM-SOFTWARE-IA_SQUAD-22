# SCRUM-276 — Mapeamento e diagnóstico da planilha de frota

**Sprint 11 · SCRUM-270 · Épico SCRUM-60 · Atualizado em 02/12/2026**

## Escopo e fontes

Mapeamento agregado da planilha de motoristas e veículos, verificação do contrato e dos filtros existentes e reconciliação não identificável com o Supabase de testes autorizado pelo responsável. A planilha original e seus dados pessoais não foram copiados para o repositório. Este relatório não contém nomes, CNHs, e-mails ou placas.

Fontes examinadas: as abas Motorista e Veículo do XLSX recebido; documentos do projeto fornecidos no pacote compartilhado; migrations e snapshot da main; contratos de API; telas atuais de cadastro; e esquema/contagens agregadas do banco de testes.

## Mapeamento e decisões de normalização

### Motoristas

| Coluna da fonte | Campo/tratamento | Resultado |
| --- | --- | --- |
| Nome Completo | `motorista.nome` | Preenchido nas 16 linhas. |
| nº CNH | `motorista.cnh` | Chave de comparação normalizada, sem alterar o valor original. Nenhuma duplicidade normalizada entre as 16 linhas. |
| Validade CNH | `motorista.validade_cnh` | 16 datas interpretáveis em dd/mm/aaaa; nenhuma inválida ou vencida em 02/12/2026. |
| Categoria | `motorista.categoria_cnh` | A, B e D permanecem iguais. Por decisão do responsável, AB significa A+B e AD significa A+D. A fonte contém AB em 4 linhas e AD em 6. |
| Grupo | `motorista.grupo_operacional` | SVO → SVO; Administrativo → ADMINISTRATIVO; Ambos → AMBOS. O rótulo Administrativo SVO (1 linha) foi normalizado para AMBOS, pois identifica as duas atuações descritas pelo responsável. Não é papel de acesso nem altera permissões. |
| E-mail | Sem valor de origem | Vazio nas 16 linhas. Não criar contas, e-mails ou vínculos de login. |

Regras operacionais confirmadas pelo responsável: SVO atua somente em chamados SVO; ADMINISTRATIVO atua somente em viagens administrativas; AMBOS atende os dois tipos. A migration adiciona a coluna operacional sem substituir o perfil de acesso.

### Veículos

| Coluna da fonte | Campo/tratamento | Resultado |
| --- | --- | --- |
| Modelo | `veiculo.modelo` | 34 valores preservados como texto de origem; não deduzir fabricante, ano, tipo ou categoria SVO pelo nome. |
| Capacidade de combustível do tanque | `veiculo.capacidade_tanque` | Valor numérico presente nas 34 linhas, com 11 valores distintos. A fonte não informa a unidade; ela não foi presumida. |
| Placa | `veiculo.placa` | Normalização usada somente para comparar chaves. Nenhuma duplicidade normalizada entre as 34 linhas. |
| Situação Atual | `veiculo.ativo` | ATIVO/INATIVO pertence ao veículo e foi separado da disponibilidade operacional (`status_veiculo`). A fonte contém 18 ativos e 16 inativos. |
| Capacidade passageiros | `veiculo.capacidade_passageiros` | Preservar zero onde consta: 6 linhas. O contrato de API atual exige valor positivo; essa incompatibilidade precisa ser tratada na implementação/homologação. |
| Marca e ano | `veiculo.marca`, `veiculo.ano` | Ausentes da fonte. Por decisão do responsável, permaneceram NULL nas 34 linhas tratadas; nenhum ano foi deduzido do modelo. |
| Tipo e classificação SVO | Campos existentes no cadastro | Ausentes da planilha. Os valores atuais/defaults não constituem classificação oficial e não validam os filtros por tipo/SVO. |

Na carga de teste, uma linha INATIVA recebeu `INDISPONIVEL` somente quando a disponibilidade anterior era nula ou DISPONIVEL; estados de viagem/manutenção existentes foram preservados. Essa associação operacional é uma regra de segurança aplicada na carga, não uma equivalência entre os dois campos da fonte. O booleano `ativo` continua sendo o registro de origem para ATIVO/INATIVO.

## Diagnóstico agregado e reconciliação no Supabase de testes

| Verificação | Resultado |
| --- | ---: |
| Linhas na fonte | 16 motoristas; 34 veículos |
| Registros anteriores à carga | 15 motoristas; 15 veículos |
| Registros atuais | 31 motoristas; 40 veículos |
| Motoristas da fonte inseridos | 16 |
| Veículos da fonte conciliados por placa | 9 atualizados; 25 inseridos |
| Remoções de registros | 0 |
| Chaves CNH duplicadas no banco após a carga | 0 |
| Chaves de placa duplicadas no banco após a carga | 0 |
| Grupos operacionais preenchidos nos motoristas atuais | SVO 2; ADMINISTRATIVO 9; AMBOS 5; nulo 15 registros anteriores |
| Veículos da fonte com capacidade do tanque | 34 |
| Situação da frota da fonte | 18 ativos; 16 inativos; 6 registros anteriores sem valor de ativo |
| Marca/ano nulos no recorte importado | 34/34 |
| Capacidade de passageiros zero no recorte importado | 6 |

Os totais atuais e a ausência de duplicidades foram conferidos por consulta agregada, sem selecionar identificadores pessoais. Os 15 motoristas e 15 veículos existentes antes da carga foram preservados; suas relações e vínculos não foram removidos. As migrações registradas no histórico do banco correspondem a `20261202172414_db_s11_01_a_roster_fields` e `20261202172625_db_s11_01_a_vehicle_tank_capacity`; os arquivos versionados nesta branch foram alinhados a essas versões para não reaplicar migrations já registradas.

## Filtros e lacunas de contrato

- A tela de motoristas filtra por texto, status e categoria de CNH. O contrato atual aceita somente categorias simples A–E; AB/AD precisam ser aceitas pelo backend, cliente gerado e interface antes da homologação ponta a ponta.
- A tela de veículos filtra por texto, disponibilidade, tipo e classificação SVO/administrativa. A fonte não contém tipo nem classificação SVO. O novo campo `ativo` não deve ser confundido com disponibilidade, e o cadastro/tela ainda precisa expô-lo para validar esse filtro com dados reais.
- Os filtros de grupo operacional ainda não aparecem no contrato/tela atual. A regra semântica foi definida pelo responsável nesta subtask; implementação de API, cliente, tela e filtros fica para a etapa de execução/homologação.
- O campo de passageiros igual a zero é aceito no banco, mas incompatível com a validação positiva atual da API.
- A unidade da capacidade do tanque e uma classificação oficial para tipo/SVO seguem sem fonte aprovada. Manter os valores observados no banco de teste como pendentes de homologação; não usá-los como fato institucional.

## Migrations e integridade

As duas migrations adicionam `grupo_operacional`, `ativo` e `capacidade_tanque`, permitem marca/ano nulos e validam o grupo e a capacidade positiva quando informados. Não alteram permissões, criam contas, removem registros ou reclassificam os filtros existentes. O histórico do Supabase de testes foi consultado antes de alinhar os nomes/versões dos arquivos SQL.

Os artefatos gerados de `docs/database/schema.sql`, `schema-metadata.json` e `der.mmd` ainda precisam ser regenerados e comparados usando o harness PostgreSQL isolado oficial. Não foram editados manualmente.

## Verificações, limites e próximo passo

- Foram conferidos o mapeamento de colunas, os totais e as duplicidades normalizadas sem expor dados pessoais.
- Docker/engine Linux não está disponível neste ambiente. Portanto, não foram executados `db:test:start`, `db:test:prepare`, `db:docs:check`, `test:db` nem os comandos completos de API/cliente/lint/typecheck/test/build/E2E. Não há CI desta branch que substitua esses resultados.
- A etapa de mapeamento registra decisões aprovadas e os bloqueios exatos; não declara a carga homologada nem os filtros ponta a ponta concluídos.
- Próximo passo no card-pai: gerar os artefatos com o harness isolado, ajustar contrato/API/cliente/telas para os campos aprovados, tratar zero sem perder o valor de origem, decidir unidade do tanque e classificação tipo/SVO, e então executar os ensaios idempotentes e a homologação.
- Nenhum arquivo de ambiente, segredo, planilha ou dado pessoal foi incluído no Git. Nenhuma permissão foi alterada.

## Referências

- [SCRUM-270 — tarefa-pai](https://unit-tiradentes.atlassian.net/browse/SCRUM-270)
- [SCRUM-276 — mapeamento e diagnóstico](https://unit-tiradentes.atlassian.net/browse/SCRUM-276)
- [Repositório](https://github.com/rukioi/FSPH_RESIDENCIA-EM-SOFTWARE-IA_SQUAD-22)
