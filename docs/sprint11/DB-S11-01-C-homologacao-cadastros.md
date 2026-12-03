# SCRUM-280 — Reconciliação e filtros dos cadastros

## Conferência agregada no ambiente autorizado

O relatório da SCRUM-276 registrou a carga anterior. Uma consulta somente de leitura em 03/12/2026 reconfirmou os totais e o recorte cadastral, sem retornar nomes, placas, CNHs ou outros valores de cadastro.

| Verificação | Antes, conforme relatório da SCRUM-276 | Depois, reconfirmado por consulta |
| --- | ---: | ---: |
| Motoristas | 15 | 31 |
| Veículos | 15 | 40 |
| Duplicidades por CNH normalizada | Não registrado | 0 |
| Duplicidades por placa normalizada | Não registrado | 0 |
| Motoristas por grupo | Não registrado | 9 Administrativo, 2 SVO, 5 Ambos, 15 sem grupo |
| Veículos por situação cadastral | Não registrado | 18 ativos, 16 inativos, 6 sem situação |
| Veículos com capacidade de tanque | Não registrado | 34 |
| Veículos do recorte com marca e ano nulos | Não registrado | 34 |
| Veículos do recorte com lotação zero | Não registrado | 6 |

O histórico anterior identifica 16 motoristas incluídos, 25 veículos incluídos e 9 veículos conciliados. Nesta etapa não houve nova carga. A preservação de vínculos foi ensaiada com fixtures na SCRUM-278. As contagens remotas não demonstram, por si, equivalência dos vínculos antes e depois da carga histórica.

## Filtros

- Motoristas: o filtro de grupo corresponde ao valor cadastrado em `grupo_operacional`. “Ambos” é um grupo próprio. “Sem grupo informado” inclui valores nulos e respostas de versões anteriores sem o campo. O filtro combina com busca, disponibilidade e categoria.
- Veículos: o filtro de situação lê `ativo`. `true` é Ativo, `false` é Inativo e `NULL` é Sem situação informada. O filtro combina com estado operacional, tipo, classificação SVO e busca.
- O filtro de CNH usa os valores retornados pelo banco, incluindo AB e AD quando presentes. A aceitação de categorias compostas para cadastro/edição e a fonte oficial de classificação por tipo/SVO precisam de validação própria.
- Os testes em navegador exercitam os filtros com respostas reais da API e dados fictícios no PostgreSQL Docker. O ambiente publicado requer homologação própria.

## Evidência pendente e recuperação

O backup anterior à carga histórica e sua referência autorizada não foram localizados nas evidências consultadas. Um backup novo não comprova o estado anterior. Para concluir o aceite, registrar no canal autorizado a referência recuperável do backup e a verificação dos vínculos no ambiente alvo. A homologação publicada precisa da URL autorizada da implantação e de conferência visual dos filtros com o responsável.

Para uma carga nova que venha a ser autorizada, registrar o backup antes da escrita, conferir a origem e o alvo, ensaiar o retorno em banco isolado, aplicar em transação e confirmar as contagens e vínculos antes do commit. Em caso de divergência durante a transação, fazer rollback. Para falha identificada após commit, usar o procedimento de recuperação revisado pelo responsável. Reverter o código Git não reverte dados.
