# SCRUM-276 — Mapeamento e diagnóstico da planilha de frota

## Resumo

Auditoria local e sem escrita da planilha recebida, comparação das colunas com o contrato/API e o snapshot de banco da `main`, inspeção dos filtros de cadastro existentes e confronto com os documentos de requisitos e casos de uso presentes no ZIP enviado. O material não inclui nomes, CNHs, e-mails ou placas.

## Fontes conferidas

- Planilha `Formulário Motorista_veiciulos (2) (1).xlsx`, abas `Motorista` e `Veiculo`.
- ZIP `OneDrive_1_02-12-2026.zip`: documentação de software, requisitos originais e revisados, casos de uso e edge cases, histórias de usuário. Foram inspecionados os trechos relacionados a cadastro, situação, CNH, capacidade e atribuição de motorista/veículo.
- `docs/database/schema.sql`, `docs/api/motoristas.md`, `docs/api/veiculos.md`.
- Implementações locais de `frontend/src/pages/motorista/Motoristas.tsx`, `frontend/src/pages/veiculos/Veiculos.tsx` e validadores/controllers correspondentes.

O ZIP e a planilha permanecem como referências locais. Nenhum arquivo com dados de origem foi copiado para o repositório.

## Resultado agregado da planilha

| Verificação | Motoristas | Veículos |
| --- | ---: | ---: |
| Linhas de dados | 16 | 34 |
| Identificadores preenchidos e únicos dentro da planilha | 16 CNHs, sem duplicidade normalizada | 34 placas, sem duplicidade normalizada |
| Campos de origem vazios | E-mail vazio nas 16 linhas; demais colunas preenchidas | Nenhuma das cinco colunas preenchida está vazia |
| Valores sem aceitação direta pelo contrato atual | 10 categorias em formato combinado (`AB` em 4 linhas e `AD` em 6); contrato aceita `A`, `B`, `C`, `D`, `E` | 34 situações são `ATIVO` ou `INATIVO`; contrato aceita `DISPONIVEL`, `EM_VIAGEM`, `EM_MANUTENCAO`, `INDISPONIVEL` |
| Validação numérica/data | 16 datas interpretáveis em `dd/mm/yyyy`, nenhuma inválida ou vencida em 02/12/2026 | Capacidade de passageiros em 6 linhas é zero; API exige inteiro maior que zero |

Os totais são contagens calculadas localmente. Unicidade verificada somente entre as linhas do arquivo. Sem acesso autorizado ao cadastro atual, não foi possível medir colisões com registros já existentes.

## Mapeamento de motoristas

| Coluna de origem | Campo ou tratamento atual | Resultado |
| --- | --- | --- |
| Nome Completo | `motorista.nome` | Obrigatório na API; preenchido nas 16 linhas. |
| nº CNH | `motorista.cnh` | Obrigatório; preenchido e único no arquivo após normalização para comparação. A normalização não altera a origem. |
| Validade CNH (dd/mm/yyyy) | `motorista.validade_cnh` | Obrigatório; 16 valores analisáveis, sem data inválida ou vencida na data da auditoria. Conversão definitiva deve preservar o dia do calendário. |
| Categoria | `motorista.categoria_cnh` | Dez valores combinados (`AB` e `AD`) não passam no contrato que aceita somente uma categoria de `A` a `E`. Não converter para uma letra sem confirmação. |
| Grupo (SVO / Administrativo / ambos) | Sem campo correspondente confirmado | Valores observados: Administrativo (9), Ambos (4), SVO (2), Administrativo SVO (1). Requisitos descrevem funções e operação SVO, mas não definem essa coluna como papel de acesso, classe veicular ou campo persistido. Não mapear para permissões. |
| Email | Sem campo no cadastro principal; vínculo indireto com `usuario_id` | Vazio nas 16 linhas. Não criar contas nem inventar endereços. A associação à conta depende da informação institucional. |

A ausência de e-mail não impede por si só criar o registro de motorista, pois `usuario_id` pode ser nulo no esquema atual. Impede estabelecer vínculo de login com base apenas nesta planilha.

## Mapeamento de veículos

| Coluna de origem | Campo ou tratamento atual | Resultado |
| --- | --- | --- |
| Modelo | `veiculo.modelo` | Preenchido nas 34 linhas. Preservar o texto original até revisão do responsável. |
| Capacidade de combustível tanque | Sem campo no cadastro geral vigente | Há valores nas 34 linhas, com 11 valores numéricos distintos. A unidade e o significado operacional precisam ser confirmados; não se deve criar migration para antecipar um requisito não aprovado. |
| Placa | `veiculo.placa` | Obrigatório, preenchido e único no arquivo após normalização para comparação. Não comparado com a base existente. |
| Situação Atual | `veiculo.status` | Todos os valores estão como ATIVO/INATIVO, incompatíveis com o enum e contrato atuais. Os requisitos usam situações operacionais como disponível, em uso, manutenção e indisponível, sem definir equivalência entre os rótulos. |
| Capacidade passageiros | `veiculo.capacidade_passageiros` | Seis linhas têm valor zero e não passam na validação atual, que exige inteiro positivo. Quatro valores positivos distintos aparecem nas demais linhas. |

O contrato de criação também exige `marca` e `ano`, ausentes da planilha. Embora nomes conhecidos possam sugerir fabricante, eles não identificam com segurança o ano de cada unidade. O responsável orientou manter marca/ano em branco quando forem suposição. Como ambos são obrigatórios na API, esses veículos não podem ser criados pelo contrato atual até uma fonte oficial preencher os campos.

A API aplica defaults para tipo (PASSEIO), capacidade de óbitos, quilometragem, `is_svo`, status ausente e vínculo. Esses defaults técnicos não provam a classificação real da frota e não devem ser usados como decisão de saneamento.

Algumas descrições de modelo parecem também poder indicar equipamento, nome informal ou erro de digitação. A documentação e o arquivo não estabelecem como distinguir essas linhas de veículos cadastráveis.

## Filtros e interface na main

A tela atual de motoristas consulta a lista e filtra localmente por texto, status operacional e categoria de CNH. A tela de veículos filtra localmente por busca textual, status, tipo de veículo e categoria SVO/administrativo derivada de `is_svo`.

O contrato de ambas as listagens documenta retorno completo ordenado por identificador, sem paginação/filtros de servidor. A planilha não fornece tipo de veículo nem `is_svo`; situação de origem não determina essas categorias. Logo, não é possível reconciliar os filtros SVO/administrativo ou tipo sem a classificação aprovada de cada unidade.

O código confirma quais filtros existem e como são aplicados. Os documentos fornecidos não atribuem significado formal à coluna `Grupo` nem autorizam equivalência dos estados de origem. Validação semântica junto ao domínio continua pendente.

## Achados dos documentos de requisitos

Os documentos incluídos descrevem cadastro e situação de veículos, CNH e vencimento, disponibilidade, capacidade e atribuição de recursos. Também distinguem responsabilidades institucionais, mas não especificam como importar `AB`/`AD`, interpretar `ATIVO`/`INATIVO`, tratar os grupos desta planilha, converter equipamentos/apelidos em veículos ou preencher marca/ano ausentes.

Os requisitos e a implementação diferem em nível de detalhe e nomenclatura, por isso este mapeamento usa o contrato executável e o snapshot da `main` como referência para compatibilidade técnica, preservando o documento institucional como fonte de regras a validar com o responsável.

## Bloqueios e validações necessárias antes da subtask ser aceita

1. **CNH combinada:** confirmar se `AB` e `AD` significam acumulação de categorias. Se sim, definir representação compatível com o modelo/API atual sem perder informação.
2. **Grupo do motorista:** confirmar se a coluna é uma classificação operacional e qual entidade deve armazená-la. Explicitamente não usar como papel ou permissão.
3. **Situação do veículo:** aprovar uma correspondência entre ATIVO/INATIVO e o estado operacional, ou decidir como registrar os ativos sem inventar disponibilidade.
4. **Linhas de capacidade zero e itens ambíguos:** confirmar se são veículos, equipamentos ou entradas fora do cadastro e fornecer capacidade válida somente quando houver fonte.
5. **Marca, ano, tipo, categoria SVO e capacidade do tanque:** fornecer valores por fonte da frota e confirmar unidade do tanque. Marca pode ser deduzida apenas nos casos inequívocos com fonte rastreável; ano não pode ser determinado pelo modelo isolado.
6. **Reconciliação com banco:** executar a comparação de duplicidades e vínculos somente em ambiente de leitura autorizado ou snapshot isolado anonimizado. Não consultar nem escrever no Supabase compartilhado.
7. **Aceite do filtro:** responsável pelo domínio precisa confirmar que as categorias existentes em tela correspondem aos significados institucionais desejados.

Sem esses esclarecimentos, a tarefa de mapeamento e diagnóstico pode registrar precisamente as lacunas, mas não pode certificar a planilha como pronta para carga. Não se recomenda abrir PR de conclusão enquanto os critérios dependentes de decisão do domínio permanecerem pendentes.

## Segurança, testes e limites

- A inspeção da planilha foi somente leitura e executada localmente. O relatório registra contagens agregadas, sem dados pessoais, placas, CNHs ou e-mails.
- Não houve acesso à base de produção, Supabase, carga, seed, migration, alteração de permissões ou exclusão de cadastros.
- Não foi possível confirmar duplicidades contra a base real ou provar importação idempotente, rollback transacional ou filtros com os registros reais sem um PostgreSQL de teste autorizado e uma fixture sanitizada.
- Nenhum teste de integração foi executado, pois esta etapa é uma auditoria de arquivo e contrato, e não há massa anonimizada autorizada que corresponda à planilha.
- A referência desta branch foi criada a partir da `main` remota pelo conector GitHub. O checkout local não conseguiu acessar `github.com` via Git CLI, portanto os testes locais do repositório não foram executados nesta sessão.

## Referências

- [SCRUM-270 — tarefa pai](https://unit-tiradentes.atlassian.net/browse/SCRUM-270)
- [SCRUM-276 — mapear planilha e diagnosticar qualidade](https://unit-tiradentes.atlassian.net/browse/SCRUM-276)
- `docs/database/schema.sql`
- `docs/api/motoristas.md`
- `docs/api/veiculos.md`
- `backend/src/modules/motoristas/motoristas.controller.ts`
- `backend/src/modules/veiculos/veiculos.schemas.ts`
