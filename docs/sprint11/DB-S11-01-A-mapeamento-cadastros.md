# SCRUM-276 — Mapeamento da planilha de frota

## Fonte analisada

Planilha `Formulário Motorista_veiciulos (2) (1).xlsx`, recebida pelo usuário. A análise preserva dados pessoais fora deste relatório. A planilha contém 16 linhas de motoristas e 34 de veículos, além dos cabeçalhos.

## Mapeamento de motoristas

| Coluna de origem | Campo de destino | Tratamento |
| --- | --- | --- |
| Nome Completo | `nome` | Obrigatório no cadastro atual. Preservar o valor original e revisar espaços sem normalizar automaticamente. |
| n° CNH | `cnh` | Chave candidata para comparação, após normalização apenas na análise. Não registrar o valor no relatório. |
| Validade CNH (dd/mm/yyyy) | `validade_cnh` | Converter para data ISO após validar datas inválidas e ambiguidades de formato. |
| Categoria | `categoria_cnh` | Mapear apenas valores aceitos pelo esquema vigente. |
| Grupo (SVO / Administrativo / ambos) | Sem correspondência confirmada no cadastro principal | Não converter em perfil/permissão. Conferir requisitos e módulo de escala antes de propor destino. |
| Email | `usuario_id` (relação indireta) | E-mail não é campo do cadastro do motorista. Ausência requer fluxo de vínculo de conta, sem criar usuário nem inventar e-mail. |

O contrato atual exige nome, CNH, categoria e validade. CPF, telefone e status são opcionais no cadastro documentado. A planilha não fornece CPF, telefone ou status de motorista.

## Mapeamento de veículos

| Coluna de origem | Campo de destino | Tratamento |
| --- | --- | --- |
| Modelo | `modelo` | Obrigatório. Manter a descrição original; não corrigir automaticamente grafia ou abreviações. |
| Capacidade de combustível tanque | Sem campo correspondente confirmado | O esquema/API atual não documenta capacidade do tanque no cadastro geral de veículos. Não adicionar coluna sem requisito aprovado. |
| Placa | `placa` | Chave candidata para comparação, após normalização apenas na análise. Não registrar o valor no relatório. |
| Situação Atual | `status` | Converter somente quando o valor coincidir com enum vigente `DISPONIVEL`, `EM_VIAGEM`, `EM_MANUTENCAO` ou `INDISPONIVEL`. Não presumir equivalência semântica. |
| Capacidade passageiros | `capacidade_passageiros` | Inteiro positivo conforme contrato. Validar valores antes de qualquer carga. |

O cadastro atual também exige `marca` e `ano`, ausentes da planilha. `tipo`, `capacidade_obitos`, `quilometragem_atual`, `is_svo` e vínculo têm defaults documentados, mas defaults não comprovam os valores reais da frota. Não aplicar defaults operacionais sem confirmar o uso previsto.

## Revisão de modelos

Os nomes de modelo identificam algumas marcas prováveis, porém não provam o ano. Versões e abreviações podem corresponder a mais de um veículo ou ano. Nomes como `CORINGA`, `GERADOR`, `ROCADEIRA FS220` e `HILLUX CSLSTM4FD` exigem confirmação para determinar se são veículos cadastráveis, equipamentos, apelidos ou erro de digitação.

Orientação do responsável registrada na SCRUM-276: manter marca e ano em branco quando não forem demonstráveis por fonte inequívoca. Não preencher ano por pesquisa genérica do nome do modelo. Para importação, os campos obrigatórios ausentes bloqueiam a criação até confirmação em fonte institucional autorizada.

## Limites e próximos passos

- Este documento compara cabeçalhos e contratos versionados. Ainda não certifica contagem de campos vazios por linha, duplicidades, validade das datas, correspondência das placas/CNH com a base atual nem significado institucional dos grupos e situações.
- Completar as contagens agregadas em processamento local protegido, sem incluir valores identificáveis no Jira ou no Git.
- Confirmar os significados de grupo, situação, capacidade de tanque e itens ambíguos nos documentos de requisitos/casos de uso e com o responsável pela frota.
- Executar simulação de reconciliação apenas no PostgreSQL descartável validado pelo harness do projeto.
- Qualquer carga real exige aceite, ambiente identificado e backup aprovado. Nenhum acesso ou escrita ao Supabase compartilhado faz parte desta análise.

## Referências técnicas

- `docs/database/schema.sql`
- `docs/api/motoristas.md`
- `docs/api/veiculos.md`
- SCRUM-270 e SCRUM-276
