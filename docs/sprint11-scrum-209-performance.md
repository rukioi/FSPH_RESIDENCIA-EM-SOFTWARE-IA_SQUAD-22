# SCRUM-209 — Medições locais iniciais

PostgreSQL isolado s11-backend, socket HTTP loopback efêmero, Node v24.21.0 e 8 CPUs lógicas. RAM do host 15.9 GiB.
Contagens observadas do banco de fixtures: {"veiculos":4,"abastecimentos":1,"solicitacoes":7}. Uma requisição de aquecimento por rota, com leitura integral da resposta. RSS é a variação máxima observada do processo Node durante cada amostra.
Carga leve deliberada. P99 omitido para amostras menores que 100. Os resultados não definem SLA nem representam produção. Evite executar junto com suítes que alterem as fixtures.

| Rota | N | Concorrência | Duração s | req/s | Média ms | Mediana ms | P95 ms | P99 | Erros | Δ RSS MiB |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| /api/abastecimentos/indicadores | 16 | 1 | 0.380 | 42.1 | 23.68 | 22.26 | 29.40 | — | 0 | 10.35 |
| /api/abastecimentos/indicadores | 32 | 4 | 0.320 | 99.8 | 38.63 | 33.00 | 86.22 | — | 0 | 6.10 |
| /api/abastecimentos/indicadores | 80 | 8 | 0.553 | 144.6 | 53.67 | 48.97 | 83.08 | — | 0 | 5.80 |
| /api/solicitacoes-viagem/disponibilidade | 16 | 1 | 0.520 | 30.7 | 32.49 | 31.98 | 38.91 | — | 0 | 0.52 |
| /api/solicitacoes-viagem/disponibilidade | 32 | 4 | 0.709 | 45.2 | 87.02 | 67.31 | 218.68 | — | 0 | 2.66 |
| /api/solicitacoes-viagem/disponibilidade | 80 | 8 | 0.813 | 98.5 | 79.65 | 73.27 | 138.46 | — | 0 | 3.01 |

## Plano exploratório

EXPLAIN (ANALYZE, BUFFERS) do recorte de veículos disponíveis. É uma consulta de diagnóstico em transação READ ONLY, e não o plano integral do handler institucional.

```json
[
  {
    "Plan": {
      "Node Type": "Limit",
      "Parallel Aware": false,
      "Async Capable": false,
      "Startup Cost": 1.06,
      "Total Cost": 1.06,
      "Plan Rows": 1,
      "Plan Width": 8,
      "Actual Startup Time": 0.037,
      "Actual Total Time": 0.038,
      "Actual Rows": 1,
      "Actual Loops": 1,
      "Shared Hit Blocks": 4,
      "Shared Read Blocks": 0,
      "Shared Dirtied Blocks": 0,
      "Shared Written Blocks": 0,
      "Local Hit Blocks": 0,
      "Local Read Blocks": 0,
      "Local Dirtied Blocks": 0,
      "Local Written Blocks": 0,
      "Temp Read Blocks": 0,
      "Temp Written Blocks": 0,
      "Plans": [
        {
          "Node Type": "Sort",
          "Parent Relationship": "Outer",
          "Parallel Aware": false,
          "Async Capable": false,
          "Startup Cost": 1.06,
          "Total Cost": 1.06,
          "Plan Rows": 1,
          "Plan Width": 8,
          "Actual Startup Time": 0.036,
          "Actual Total Time": 0.036,
          "Actual Rows": 1,
          "Actual Loops": 1,
          "Sort Key": [
            "id"
          ],
          "Sort Method": "quicksort",
          "Sort Space Used": 25,
          "Sort Space Type": "Memory",
          "Shared Hit Blocks": 4,
          "Shared Read Blocks": 0,
          "Shared Dirtied Blocks": 0,
          "Shared Written Blocks": 0,
          "Local Hit Blocks": 0,
          "Local Read Blocks": 0,
          "Local Dirtied Blocks": 0,
          "Local Written Blocks": 0,
          "Temp Read Blocks": 0,
          "Temp Written Blocks": 0,
          "Plans": [
            {
              "Node Type": "Seq Scan",
              "Parent Relationship": "Outer",
              "Parallel Aware": false,
              "Async Capable": false,
              "Relation Name": "veiculo",
              "Alias": "veiculo",
              "Startup Cost": 0,
              "Total Cost": 1.05,
              "Plan Rows": 1,
              "Plan Width": 8,
              "Actual Startup Time": 0.009,
              "Actual Total Time": 0.011,
              "Actual Rows": 1,
              "Actual Loops": 1,
              "Filter": "(status = 'DISPONIVEL'::status_veiculo)",
              "Rows Removed by Filter": 3,
              "Shared Hit Blocks": 1,
              "Shared Read Blocks": 0,
              "Shared Dirtied Blocks": 0,
              "Shared Written Blocks": 0,
              "Local Hit Blocks": 0,
              "Local Read Blocks": 0,
              "Local Dirtied Blocks": 0,
              "Local Written Blocks": 0,
              "Temp Read Blocks": 0,
              "Temp Written Blocks": 0
            }
          ]
        }
      ]
    },
    "Planning": {
      "Shared Hit Blocks": 28,
      "Shared Read Blocks": 0,
      "Shared Dirtied Blocks": 0,
      "Shared Written Blocks": 0,
      "Local Hit Blocks": 0,
      "Local Read Blocks": 0,
      "Local Dirtied Blocks": 0,
      "Local Written Blocks": 0,
      "Temp Read Blocks": 0,
      "Temp Written Blocks": 0
    },
    "Planning Time": 0.142,
    "Triggers": [],
    "Execution Time": 0.055
  }
]
```

## Limites e continuidade

Pendente: amostras representativas separadas de Dashboard, SVO/IML, Viagens, Histórico, Documentos e Alertas, além dos planos dos handlers completos. Sem evidência para recomendar índices ou migrations nesta rodada.
Arquivos e falhas: vincular os ensaios existentes de evidências, fotos e anexos. A capacidade sob timeout de Storage depende de prova dirigida.
Procedimentos operacionais: [runbook SCRUM-208](./sprint11-scrum-208.md).

## Evidência complementar e escopo

A carga pode ter coincidido com atividade da suíte no host. As medições servem
como observação exploratória, sem estabelecer uma linha de base em máquina
ociosa. A regressão de arquivos existente associa o limite de 5 MiB e falha da
fonte prioritária a backend/tests/integration/abastecimentos-anexos-s9.test.ts,
a continuidade após falha e reversão do comprovante a
backend/tests/integration/abastecimentos-cadastro-s9.test.ts e o rollback de
alteração e versão a backend/tests/integration/documentos-s9.test.ts. Essas
provas têm escopo funcional. Timeout de Storage sob carga e planos das demais
rotas ainda exigem medições próprias.

## Segunda amostra com quatro clientes

Cada rota recebeu uma requisição de aquecimento seguida de 32 GETs. A
aplicação respondeu em loopback com uma identidade ADM sintética e carregou
os dados do s11-backend verificado pelo harness. A amostra coincidiu com
builds locais. Os oito recortes totalizaram 256 respostas HTTP 200.
P99 fica sem estimativa devido ao tamanho das amostras.

| GET | Duração s | req/s | Média ms | Mediana ms | P95 ms | Erros | Δ RSS MiB |
| --- | --- | --- | --- | --- | --- | --- | --- |
| /api/dashboard?periodo=7d | 1.65 | 19.35 | 198.93 | 178.08 | 287.28 | 0 | 16.34 |
| /api/svo/acompanhamento?page=1&limit=20 | 0.26 | 121.56 | 32.53 | 28.00 | 67.57 | 0 | 0.55 |
| /api/viagens?page=1&limit=20 | 0.21 | 155.25 | 25.18 | 23.14 | 41.36 | 0 | 0.82 |
| /api/documentos/consulta?page=1&limit=20 | 0.17 | 185.08 | 21.50 | 21.06 | 24.99 | 0 | 0.32 |
| /api/documentos/alertas?page=1&limit=20 | 0.17 | 184.93 | 21.05 | 20.15 | 29.42 | 0 | 0.31 |
| /api/notificacoes?page=1&limit=20 | 0.19 | 165.72 | 23.76 | 22.21 | 37.23 | 0 | 1.04 |
| /api/abastecimentos?page=1&limit=20 | 0.20 | 156.90 | 25.14 | 23.57 | 33.07 | 0 | 0.82 |
| /api/viagens/{id}/historico?page=1&limit=20 | 0.18 | 181.98 | 21.87 | 21.38 | 28.54 | 0 | 2.85 |

Dashboard concentrou a maior latência nesta amostra. A decomposição do
tempo por consulta é necessária para atribuir a diferença ao SQL, à
composição de indicadores ou à disputa por recursos no host. A prova de
SVO mede a visão de acompanhamento da gestão. IML e despacho operacional
ainda precisam de amostras próprias.

## Rodada controlada de consulta SVO e IML

No PostgreSQL 17.11 verificado do perfil s11-backend, inseri em uma
transação 3.000 solicitações, 1.000 por estado de triagem, distribuídas
por 30 dias, sem adicionar veículos, ordens ou pessoas. Esse volume
alimenta a segunda página e deixa linhas dentro e fora da janela de
07 a 21 de janeiro de 2026. A amostra exerce filtros e ordenação sem
pretender representar o volume institucional.

Extraí literalmente as duas consultas de consultarSolicitacoesPaginadas
em svo.consultas.repository.ts e substituí as interpolações por parâmetros.
Usei LIMIT 20 e OFFSET 20, um aquecimento por par, EXPLAIN ANALYZE com
BUFFERS e 100 pares página + total por estado. Uma conexão, pois o volume
ficou deliberadamente dentro da transação. Suítes pesadas ficaram paradas.
A rodada saiu com código 0 e o rollback deliberado deixou zero fixtures.

| Status | Pares | Duração s | Pares/s | Média ms | Mediana ms | P95 ms | P99 ms | Erros | Δ RSS MiB |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| AGUARDANDO_TRIAGEM | 100 | 1,574 | 63,52 | 15,66 | 12,14 | 25,93 | 77,12 | 0 | 3,24 |
| CONFIRMADA_SVO | 100 | 1,176 | 85,05 | 11,73 | 10,71 | 16,58 | 24,91 | 0 | 2,15 |
| ENCAMINHADA_IML | 100 | 0,939 | 106,46 | 9,37 | 9,01 | 12,57 | 15,70 | 0 | 0,40 |

| Status | Página ms | Total ms | Linhas aceitas | Linhas removidas pelo filtro |
| --- | --- | --- | --- | --- |
| AGUARDANDO_TRIAGEM | 2,503 | 1,570 | 501 | 2.506 |
| CONFIRMADA_SVO | 2,441 | 1,427 | 505 | 2.502 |
| ENCAMINHADA_IML | 1,665 | 0,783 | 501 | 2.506 |

Cada consulta fez Seq Scan com 48 blocos encontrados em cache e zero
leituras físicas. A página ordenou 40 posições para retornar 20 linhas.
O índice existente em status_triagem e criado_em não foi escolhido
nesse recorte. O predicado compara status_triagem::text e a amostra
transacional não recalibrou as estatísticas do catálogo. Esses dois
fatores limitam a atribuição do plano à expressão ou à cardinalidade.
Sem proposta de índice.

Os 300 pares SQL são uma prova complementar, sem somar às 512 requisições
HTTP anteriores. A rodada representativa concorrente dos demais recortes,
e o despacho operacional sob carga ainda estão pendentes. A prova de
timeout controlado de Storage está registrada abaixo.

## Timeout de Storage no limite de transporte

Em processo Node com listener efêmero em 127.0.0.1, quatro PUTs
concorrentes atingiram a rota real /api/veiculos/{id}/foto, com sessão
ADM sintética, um veículo exclusivo e PostgreSQL s11-backend verificado.
Somente a chamada a montante foi substituída por uma espera que rejeita
ao receber o cancelamento nativo. Não houve DNS, rede externa ou chamada
a Supabase. A aplicação usou seu timeout real de 10 segundos.

Em 10,114 s, os quatro transportes foram cancelados e os quatro PUTs
retornaram 503 FOTOS_INDISPONIVEIS. A consulta de sessão respondeu 200
durante e depois da espera. O hash do veículo e as contagens de anexos
e auditoria permaneceram iguais. Removi a única fixture de veículo e
encerrei servidor e pools. Saída 0. A primeira tentativa parou antes
das requisições porque o seed não possuía veículo com ID positivo.

O cenário comprova timeout, continuidade e ausência de efeitos
persistidos no PostgreSQL. O transporte simulado não recebeu bytes
em um bucket real. A prova fica restrita à falha antes de confirmação
da escrita a montante e não cobre a possibilidade de um provedor
confirmar internamente um upload antes de o cliente receber sua resposta.

## Rodada HTTP progressiva de dezembro

API real em loopback, Node 24.21.0, PostgreSQL 17.11, perfil s11-backend
verificado. Sem outra suíte pesada durante a coleta. Duas requisições de
aquecimento por rota, seguidas de 32 requisições por nível. Usei 1, 4 e 8
clientes para observar execução serial, carga intermediária e carga
próxima da capacidade do pool de 10 conexões. P99 omitido por amostra
de 32. A memória é o aumento máximo de RSS por nível.

Volume durante a rodada: 307 solicitações SVO/IML, 105 ordens, 4 viagens,
1 documento veicular, 1 abastecimento, 4 veículos, 4 motoristas e 1.064
notificações. Foram adicionadas 300 solicitações e 100 ordens vinculadas,
para exercitar paginação, estados e o carregamento de recursos do despacho.
Os demais volumes são os da base sintética existente. Após a rodada,
zero ordens, solicitações e conta da fixture permaneceram.

| Recorte | Concorrência | N | Duração s | req/s | Média ms | Mediana ms | P95 ms | Δ RSS MiB | Erros |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Dashboard | 1 | 32 | 2.04 | 15.67 | 63.81 | 60.51 | 81.29 | 15.26 | 0 |
| Dashboard | 4 | 32 | 0.91 | 35.33 | 111.73 | 98.65 | 178.85 | 1.96 | 0 |
| Dashboard | 8 | 32 | 0.66 | 48.45 | 160.57 | 151.82 | 231.41 | 3.89 | 0 |
| SVO | 1 | 32 | 0.31 | 103.91 | 9.6 | 9.14 | 14.16 | 1.69 | 0 |
| SVO | 4 | 32 | 0.15 | 211.91 | 18.54 | 19.66 | 27.18 | 0.65 | 0 |
| SVO | 8 | 32 | 0.1 | 319.41 | 24.25 | 24.1 | 28.83 | 2.64 | 0 |
| IML | 1 | 32 | 0.35 | 92.11 | 10.84 | 10.25 | 16.97 | 5.57 | 0 |
| IML | 4 | 32 | 0.13 | 240.88 | 16.53 | 16.72 | 20.31 | 6.96 | 0 |
| IML | 8 | 32 | 0.11 | 295.46 | 26.28 | 27.42 | 34.06 | 1.54 | 0 |
| Pré-despacho SVO | 1 | 32 | 0.78 | 40.92 | 24.41 | 20.68 | 45.99 | 1.49 | 0 |
| Pré-despacho SVO | 4 | 32 | 1 | 32.13 | 123.63 | 82.91 | 397.72 | 6.51 | 0 |
| Pré-despacho SVO | 8 | 32 | 0.23 | 137.48 | 56.73 | 55.97 | 69.17 | 6.91 | 0 |
| viagens | 1 | 32 | 0.73 | 43.92 | 22.74 | 20.58 | 48.17 | 2.44 | 0 |
| viagens | 4 | 32 | 0.2 | 159.18 | 24.74 | 23.21 | 36.72 | 1.41 | 0 |
| viagens | 8 | 32 | 0.25 | 129.21 | 59.03 | 58.54 | 83.8 | 0.52 | 0 |
| historico | 1 | 32 | 0.73 | 44.14 | 22.62 | 20.96 | 30.38 | 4.81 | 0 |
| historico | 4 | 32 | 0.21 | 155.5 | 25.31 | 24.87 | 29.05 | 1.34 | 0 |
| historico | 8 | 32 | 0.21 | 151.33 | 51.27 | 47.61 | 73.91 | 0.37 | 0 |
| documentos | 1 | 32 | 0.51 | 62.21 | 16.06 | 14.57 | 22.99 | 0.68 | 0 |
| documentos | 4 | 32 | 0.22 | 142.91 | 27.74 | 20.93 | 61.75 | 0.85 | 0 |
| documentos | 8 | 32 | 0.11 | 288.28 | 26.97 | 26.03 | 33.06 | 0.79 | 0 |
| alertas | 1 | 32 | 0.48 | 66.96 | 14.91 | 15.1 | 18.13 | 0.89 | 0 |
| alertas | 4 | 32 | 0.16 | 203.6 | 19.42 | 18.59 | 25.16 | 0 | 0 |
| alertas | 8 | 32 | 0.16 | 199.02 | 39 | 35.57 | 54.64 | 0.61 | 0 |
| abastecimentos | 1 | 32 | 0.7 | 45.86 | 21.79 | 18.84 | 44.95 | 0.85 | 0 |
| abastecimentos | 4 | 32 | 0.23 | 136.28 | 28.9 | 27.65 | 35.41 | 0.38 | 0 |
| abastecimentos | 8 | 32 | 0.25 | 128.05 | 60.39 | 61.25 | 76 | 0.69 | 0 |
| Disponibilidade institucional | 1 | 32 | 0.52 | 61.4 | 16.27 | 14.46 | 22.4 | 9.86 | 0 |
| Disponibilidade institucional | 4 | 32 | 0.21 | 153.68 | 25.03 | 22.28 | 47.53 | 1.96 | 0 |
| Disponibilidade institucional | 8 | 32 | 0.17 | 188.57 | 40.52 | 37.67 | 65.49 | 2.38 | 0 |

864 HTTP 200 na primeira rodada. O aquecimento de disponibilidade retornou
400 porque recebeu os nomes de cadastro em vez de inicio/fim. A primeira
execução sinalizou a falha com saída 1. Repeti apenas esse recorte no banco
isolado após a limpeza, com 96 HTTP 200 e saída 0. A resposta contém os
dois catálogos. Na tabela, pré-despacho é a consulta de recursos elegíveis,
sem realizar despacho mutável sob carga.

O plano real de SVO/IML está na seção da rodada controlada acima. Faltam
planos SQL completos dos demais handlers, volume adicional nas demais
entidades e despacho mutável concorrente. O maior P95 foi 397,72 ms no
pré-despacho com quatro clientes, sem crescimento monotônico. Uma rodada
isolada não permite atribuí-lo a um índice ou a saturação.

### Storage que aceita a escrita antes da perda da resposta

O teste veiculos-foto-retry.test.ts exerceu a API real, autorização ADM
e PostgreSQL isolado. O transporte simulado persistiu bytes na chave
canônica antes de perder a primeira resposta: HTTP 503 da API. A leitura
imediata retornou os bytes e a repetição recebeu 200. Os dois envios usaram
a mesma chave e cabeçalho upsert. Houve um único objeto lógico e nenhum
efeito no hash do veículo, anexos SQL ou auditoria. Teste 1/1, saída 0.

A primeira resposta de erro pode coexistir com foto atualizada. A
implementação não compensa um sucesso remoto sem confirmação local.
O teste prova reconciliação por releitura e retry com o mesmo conteúdo,
sem provar atomicidade distribuída. A menor melhoria compatível seria
orientar a releitura após erro ambíguo antes de reenviar, sem converter
automaticamente 503 em sucesso. Nenhuma mudança de contrato ou regra
de negócio foi feita.


## Despacho operacional mutável sob concorrência

API real em loopback e banco PostgreSQL verificado pelo harness s11-backend.
Node 24.21.0. Sem outras suítes escrevendo durante a medição. Para cada nível
criei 48 solicitações confirmadas, ordens de um corpo cada e motoristas distintos
com CNH válida, além dos recursos da fixture SVO. Todos disputaram um veículo
de capacidade quatro. Dois GETs de recursos aqueceram o processo antes de cada
rodada. Foram usados 1, 4 e 8 clientes para comparar execução serial e disputa
em níveis abaixo do pool de dez conexões.

| Clientes | N | 200 | 409 | Outros erros | Duração s | req/s | Média ms | Mediana ms | P95 ms | Δ RSS MiB |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 48 | 4 | 44 | 0 | 1,128 | 42,54 | 23,49 | 22,25 | 34,58 | 14,05 |
| 4 | 48 | 4 | 44 | 0 | 0,833 | 57,63 | 67,39 | 61,50 | 99,66 | 2,68 |
| 8 | 48 | 4 | 44 | 0 | 1,684 | 28,50 | 262,18 | 269,03 | 353,21 | 5,66 |

Os inícios e fins de cada rodada foram delimitados em um processo Node local,
com duas consultas de aquecimento e lotes HTTP independentes. P99 omitido pelo
tamanho da amostra. Cada rodada preservou o hash e a contagem de reservas
institucionais, deixou exatamente quatro ordens EM_DESLOCAMENTO, quatro
eventos de despacho do atendente e 44 ordens PENDENTE_ALOCACAO sem motorista
ou veículo. Cada motorista vencedor correspondeu à sua própria requisição.
O harness removeu somente a fixture e os IDs marcados da execução. A consulta
após cada rodada confirmou zero ordens, solicitações, motoristas, usuários e
eventos da fixture. Saída 0.

O cenário concentra disputa em um veículo. A queda observada na vazão com
oito clientes é compatível com serialização do recurso, mas esta medição
não separa espera de lock de custo do host. Os números não definem SLA.

## Rodada ampliada e planos capturados do runtime

Perfil s11-backend, PostgreSQL 17.11, Node 24.21.0, sem suíte pesada em
paralelo. Além do seed e da fixture SVO, a rodada acrescentou 120 veículos
S10, 120 motoristas e contas vinculadas, 120 documentos com vencimentos
distribuídos em 25 dias, 120 solicitações institucionais concluídas,
120 viagens vinculadas e 600 abastecimentos, cinco por veículo, com
tanques completos intercalados. Os IDs foram delimitados e a limpeza
confirmou zero registros restantes. Os vínculos exercitam joins,
paginação, vencimentos e cálculo de consumo em múltiplos veículos.

Duas requisições de aquecimento por rota, depois 48 GETs por nível.
Foram 1.152 HTTP 200 na rodada ampliada e 144 HTTP 200 no controle
de pré-despacho com a fixture menor. Amostras de 48 seguem sem P99.

| Rota | Clientes | N | Duração s | req/s | Média ms | Mediana ms | P95 ms | Δ RSS MiB | Erros |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Pré-despacho controle | 1 | 48 | 1,67 | 28,71 | 34,79 | 33,80 | 52,52 | 7,52 | 0 |
| Pré-despacho controle | 4 | 48 | 0,67 | 71,93 | 53,88 | 54,88 | 88,28 | 4,52 | 0 |
| Pré-despacho controle | 8 | 48 | 0,52 | 93,16 | 80,80 | 71,24 | 161,56 | 3,91 | 0 |
| pre-despacho | 1 | 48 | 1,87 | 25,70 | 38,88 | 35,71 | 63,88 | 12,74 | 0 |
| pre-despacho | 4 | 48 | 0,73 | 65,58 | 56,68 | 44,11 | 173,81 | 5,99 | 0 |
| pre-despacho | 8 | 48 | 0,81 | 59,17 | 130,90 | 134,84 | 184,92 | 17,75 | 0 |
| dashboard | 1 | 48 | 6,65 | 7,22 | 138,45 | 121,70 | 230,95 | 20,29 | 0 |
| dashboard | 4 | 48 | 1,66 | 28,87 | 138,36 | 126,77 | 179,26 | 35,26 | 0 |
| dashboard | 8 | 48 | 1,20 | 39,89 | 199,43 | 200,33 | 227,79 | 33,55 | 0 |
| disponibilidade | 1 | 48 | 1,66 | 28,98 | 34,48 | 30,92 | 46,68 | 2,62 | 0 |
| disponibilidade | 4 | 48 | 0,56 | 85,22 | 46,76 | 43,17 | 83,12 | 15,13 | 0 |
| disponibilidade | 8 | 48 | 0,41 | 117,20 | 65,36 | 64,13 | 80,75 | 17,87 | 0 |
| viagens | 1 | 48 | 0,81 | 59,44 | 16,80 | 16,64 | 19,77 | 3,50 | 0 |
| viagens | 4 | 48 | 0,28 | 173,90 | 22,64 | 22,23 | 27,57 | 6,03 | 0 |
| viagens | 8 | 48 | 0,20 | 245,00 | 31,84 | 31,93 | 38,72 | 3,80 | 0 |
| historico | 1 | 48 | 0,81 | 59,55 | 16,77 | 16,47 | 19,94 | 0,44 | 0 |
| historico | 4 | 48 | 0,31 | 156,99 | 25,13 | 23,07 | 36,43 | 0,59 | 0 |
| historico | 8 | 48 | 0,20 | 238,08 | 32,90 | 32,58 | 39,87 | 1,30 | 0 |
| documentos | 1 | 48 | 0,79 | 60,85 | 16,42 | 16,28 | 19,84 | 2,50 | 0 |
| documentos | 4 | 48 | 0,26 | 181,45 | 21,85 | 21,78 | 26,38 | 1,30 | 0 |
| documentos | 8 | 48 | 0,18 | 261,32 | 29,76 | 29,33 | 33,87 | 2,65 | 0 |
| alertas | 1 | 48 | 0,79 | 60,97 | 16,38 | 15,94 | 21,42 | 4,43 | 0 |
| alertas | 4 | 48 | 0,23 | 206,40 | 19,30 | 19,28 | 22,14 | 2,05 | 0 |
| alertas | 8 | 48 | 0,18 | 267,85 | 28,97 | 29,02 | 37,18 | 1,58 | 0 |
| abastecimentos | 1 | 48 | 1,05 | 45,60 | 21,91 | 21,52 | 24,94 | 6,64 | 0 |
| abastecimentos | 4 | 48 | 0,40 | 119,78 | 33,08 | 31,22 | 50,92 | 5,71 | 0 |
| abastecimentos | 8 | 48 | 0,32 | 151,95 | 52,11 | 49,95 | 68,31 | 1,79 | 0 |

O controlador capturou as instruções SELECT emitidas pelo driver durante uma
requisição real de cada rota. Executei os mesmos textos e binds com EXPLAIN
ANALYZE BUFFERS em transações READ ONLY. A sessão de análise usou o papel
normal do harness. A tabela registra os planos por hash dos textos SQL,
sem parâmetros ou linhas de aplicação. Repetições com parâmetros diferentes
são identificadas por posição. Inclui a consulta de identidade e, no
pré-despacho, a consulta de tipos de inicialização do driver.

| Rota | Posição | Hash SQL | Nó raiz | Tempo SQL ms | Linhas na raiz | Blocos hit/read |
| --- | ---: | --- | --- | ---: | ---: | --- |
| pre-despacho | 0 | b74ea9a62275 | Group | 0,45 | 334 | 36/0 |
| pre-despacho | 1 | bc6f94c1b815 | Limit | 0,03 | 1 | 2/0 |
| pre-despacho | 2 | 9ca8b695c755 | Nested Loop | 3,52 | 124 | 623/0 |
| pre-despacho | 3 | b818d3f2872b | Result | 0,07 | 1 | 9/0 |
| pre-despacho | 4 | 5b35730ccb78 | Seq Scan | 0,12 | 0 | 126/0 |
| pre-despacho | 5 | 77f293cd974b | Nested Loop | 0,11 | 0 | 3/0 |
| pre-despacho | 6 | 63e0f9117427 | Hash Join | 0,04 | 0 | 3/0 |
| pre-despacho | 7 | 06f8687bd986 | Aggregate | 2,00 | 122 | 372/0 |
| dashboard | 0 | bc6f94c1b815 | Limit | 0,03 | 1 | 2/0 |
| dashboard | 1 | 4d943cdc560e | Result | 0,16 | 1 | 0/0 |
| dashboard | 2 | 4af2a639e64a | Sort | 0,17 | 4 | 8/0 |
| dashboard | 3 | b756426b36ea | Aggregate | 0,17 | 1 | 3/0 |
| dashboard | 4 | 674e662f7f8f | Result | 0,02 | 1 | 2/0 |
| dashboard | 5 | aaff10e9f804 | Aggregate | 0,08 | 1 | 3/0 |
| dashboard | 6 | 06b661b8f058 | Limit | 0,13 | 1 | 9/0 |
| dashboard | 7 | 653794da0149 | Limit | 0,12 | 0 | 3/0 |
| dashboard | 8 | 57a4441e0e9d | Sort | 1,85 | 247 | 21/0 |
| dashboard | 9 | b818d3f2872b | Result | 0,03 | 1 | 0/0 |
| dashboard | 10 | 5b35730ccb78 | Seq Scan | 0,30 | 0 | 126/0 |
| dashboard | 11 | 77f293cd974b | Nested Loop | 0,18 | 0 | 3/0 |
| dashboard | 12 | 63e0f9117427 | Hash Join | 0,08 | 0 | 3/0 |
| dashboard | 13 | 8b443ccd1022 | Hash Join | 0,58 | 124 | 4/0 |
| dashboard | 14 | e31be49a5adf | Aggregate | 1,10 | 1 | 126/0 |
| dashboard | 15 | 5b35730ccb78 | Seq Scan | 0,25 | 0 | 129/0 |
| dashboard | 16 | 77f293cd974b | Nested Loop | 0,13 | 0 | 3/0 |
| dashboard | 17 | 63e0f9117427 | Hash Join | 0,05 | 0 | 3/0 |
| dashboard | 18 | 5c5315d9d0a4 | Aggregate | 0,09 | 1 | 3/0 |
| dashboard | 19 | 2a3446fe42f2 | Limit | 0,21 | 0 | 6/0 |
| dashboard | 20 | 23c761179b23 | Limit | 0,35 | 0 | 6/0 |
| dashboard | 21 | 95b906f8fe3e | Aggregate | 0,41 | 1 | 2/0 |
| dashboard | 22 | 7109a30a83e9 | Limit | 0,15 | 0 | 5/0 |
| dashboard | 23 | 978ac323d280 | Aggregate | 0,67 | 1 | 4/0 |
| dashboard | 24 | 887eada0b0af | Aggregate | 5,06 | 1 | 9/0 |
| dashboard | 25 | a695234193c7 | Aggregate | 4,96 | 120 | 9/0 |
| dashboard | 26 | b09c71262998 | Aggregate | 11,22 | 121 | 12/0 |
| disponibilidade | 0 | bc6f94c1b815 | Limit | 0,04 | 1 | 2/0 |
| disponibilidade | 1 | 8bb0e9dfae23 | Result | 0,03 | 1 | 0/0 |
| disponibilidade | 2 | 57a4441e0e9d | Sort | 1,10 | 247 | 11/0 |
| disponibilidade | 3 | b818d3f2872b | Result | 0,03 | 1 | 0/0 |
| disponibilidade | 4 | 5b35730ccb78 | Seq Scan | 0,18 | 0 | 126/0 |
| disponibilidade | 5 | 77f293cd974b | Nested Loop | 0,13 | 0 | 4/0 |
| disponibilidade | 6 | 63e0f9117427 | Hash Join | 0,06 | 0 | 3/0 |
| viagens | 0 | bc6f94c1b815 | Limit | 0,03 | 1 | 2/0 |
| viagens | 1 | 44501a7e9f24 | Limit | 1,86 | 20 | 10/0 |
| viagens | 2 | e9cda694d02f | Aggregate | 0,14 | 1 | 5/0 |
| historico | 0 | bc6f94c1b815 | Limit | 0,03 | 1 | 2/0 |
| historico | 1 | 0f2eb4211b6a | Hash Join | 0,11 | 1 | 5/0 |
| historico | 2 | 6a760ed0b710 | Limit | 0,06 | 0 | 3/0 |
| historico | 3 | 541d304ef7a5 | Aggregate | 0,05 | 1 | 3/0 |
| documentos | 0 | bc6f94c1b815 | Limit | 0,03 | 1 | 2/0 |
| documentos | 1 | 300d83a13af0 | Limit | 1,36 | 20 | 252/0 |
| documentos | 2 | 12cf40d104a6 | Aggregate | 0,85 | 1 | 252/0 |
| alertas | 0 | bc6f94c1b815 | Limit | 0,03 | 1 | 2/0 |
| alertas | 1 | 3f237d5eeae6 | Limit | 0,73 | 20 | 7/0 |
| alertas | 2 | 86c7e9e0de6c | Aggregate | 0,26 | 1 | 4/0 |
| abastecimentos | 0 | bc6f94c1b815 | Limit | 0,03 | 1 | 2/0 |
| abastecimentos | 1 | 3ef0cff5500a | Aggregate | 0,29 | 1 | 9/0 |
| abastecimentos | 2 | b7302f27a84b | Aggregate | 0,44 | 121 | 9/0 |
| abastecimentos | 3 | e30e3be50532 | Aggregate | 2,90 | 121 | 9/0 |

No pré-despacho, os dois maiores planos foram o Nested Loop de motoristas
(3,525 ms, 623 hits) e a agregação de veículos (2,000 ms, 372 hits).
O pico exploratório anterior de 397,72 ms a quatro clientes não se repetiu.
O P95 foi 88,28 ms no controle e 173,81 ms com volume ampliado, para quatro
clientes. O custo SQL local observado explica apenas parte do tempo HTTP.
Falta instrumentar espera no pool e variação do host para atribuir o pico
anterior a uma causa. Os resultados não justificam mudança de índice.

A primeira tentativa do lote ampliado terminou com saída 1: houve conversão
do rótulo acentuado do enum no stdin do PowerShell. O rollback deixou zero
registros. No reteste o tipo veio da fixture SVO real e a execução terminou
com saída 0. O controle de pré-despacho já concluído não foi repetido.


### Relações e índices no plano dominante de cada rota

Linhas e removidas pelo filtro são valores por loop do PostgreSQL.
Buffers são reportados pelo nó e podem incluir contabilização de filhos.
A tabela complementa a captura por fingerprint, com o maior tempo SQL
observado em cada rota.

| Rota | Hash SQL | Nó | Relação | Índice | Linhas | Loops | Removidas | Hit/read |
| --- | --- | --- | --- | --- | ---: | ---: | ---: | --- |
| pre-despacho | 9ca8b695c755 | Seq Scan | motorista | — | 124 | 1 | 3 | 2/0 |
| pre-despacho | 9ca8b695c755 | Seq Scan | ordem_coleta | — | 2 | 1 | 8 | 1/0 |
| pre-despacho | 9ca8b695c755 | Seq Scan | usuario | — | 62 | 124 | 6 | 248/0 |
| pre-despacho | 9ca8b695c755 | Seq Scan | solicitacao_viagem | — | 3 | 124 | 124 | 372/0 |
| dashboard | b09c71262998 | Seq Scan | abastecimento | — | 600 | 1 | 1 | 9/0 |
| disponibilidade | 57a4441e0e9d | Seq Scan | motorista | — | 124 | 1 | 3 | 4/0 |
| disponibilidade | 57a4441e0e9d | Seq Scan | usuario | — | 124 | 1 | 6 | 2/0 |
| disponibilidade | 57a4441e0e9d | Seq Scan | veiculo | — | 123 | 1 | 3 | 3/0 |
| disponibilidade | 57a4441e0e9d | Seq Scan | manutencao_veiculo | — | 0 | 123 | 0 | 0/0 |
| disponibilidade | 57a4441e0e9d | Seq Scan | ordem_coleta | — | 2 | 1 | 8 | 1/0 |
| disponibilidade | 57a4441e0e9d | Seq Scan | solicitacao_viagem | — | 3 | 1 | 124 | 3/0 |
| viagens | 44501a7e9f24 | Seq Scan | solicitacao_viagem | — | 127 | 1 | 0 | 3/0 |
| viagens | 44501a7e9f24 | Seq Scan | viagem | — | 124 | 1 | 0 | 2/0 |
| viagens | 44501a7e9f24 | Seq Scan | motorista | — | 127 | 1 | 0 | 2/0 |
| viagens | 44501a7e9f24 | Seq Scan | veiculo | — | 126 | 1 | 0 | 3/0 |
| historico | 0f2eb4211b6a | Seq Scan | solicitacao_viagem | — | 127 | 1 | 0 | 3/0 |
| historico | 0f2eb4211b6a | Seq Scan | viagem | — | 1 | 1 | 123 | 2/0 |
| documentos | 300d83a13af0 | Seq Scan | documento_veiculo | — | 121 | 1 | 0 | 123/0 |
| documentos | 300d83a13af0 | Seq Scan | documento_historico | — | 0 | 121 | 0 | 121/0 |
| documentos | 300d83a13af0 | Seq Scan | motorista | — | 127 | 1 | 0 | 129/0 |
| documentos | 300d83a13af0 | Seq Scan | documento_historico | — | 0 | 127 | 0 | 127/0 |
| alertas | 3f237d5eeae6 | Seq Scan | veiculo | — | 126 | 1 | 0 | 3/0 |
| alertas | 3f237d5eeae6 | Seq Scan | documento_veiculo | — | 120 | 1 | 1 | 2/0 |
| alertas | 3f237d5eeae6 | Seq Scan | motorista | — | 0 | 1 | 127 | 2/0 |
| abastecimentos | e30e3be50532 | Seq Scan | abastecimento | — | 601 | 1 | 0 | 9/0 |

## Despacho mutável: planos das instruções efetivamente emitidas

Um PATCH real, com atendente sintético, capturou as instruções e parâmetros
emitidos após BEGIN. Recriei a fixture oficial e reexecutei as instruções
na mesma ordem em uma única transação no s11-backend, com lock_timeout de
2 s e statement_timeout de 5 s. Usei EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON),
inclusive no UPDATE e nos INSERTs. Antes do rollback deliberado, a ordem
estava EM_DESLOCAMENTO com os recursos esperados e havia uma auditoria.
Após o rollback, o hash das ordens e das reservas e a contagem de auditoria
coincidiram com o estado inicial. A limpeza final excluiu apenas a fixture.
A origem dos parâmetros e o destino foram confinados ao harness. Nenhum
SQL ou bind sensível foi exportado.

| Etapa | Hash do SQL | Nó principal | Tempo ms | Hits |
| --- | --- | --- | ---: | ---: |
| Lock da ordem e triagem | b812a5893e57 | LockRows / Hash Join | 0,079 | 5 |
| Lock de motorista e conta | c1a6b6397067 | LockRows / Hash Join | 0,239 | 5 |
| Lock de veículo | d1486ae21651 | LockRows | 0,137 | 2 |
| Consulta de elegibilidade | b818d3f2872b | Result | 0,041 | 9 |
| Aptidão profissional | 5b35730ccb78 | Index Only Scan | 0,041 | 4 |
| Impedimentos | 77f293cd974b | Nested Loop / Index Scan | 0,060 | 2 |
| Escalas | 63e0f9117427 | Nested Loop | 0,032 | 2 |
| Documentação | 0cc6d78756aa | Aggregate | 0,024 | 1 |
| Conflito institucional, SVO e manutenção | 8fa384c44e5a | Result / SubPlans | 0,041 | 2 |
| Ocupação | 32359cece47d | Aggregate | 0,026 | 1 |
| Alocação | 517902fc2924 | ModifyTable ordem_coleta | 0,352 | 31 |
| Auditoria | 6e5f5e8e8a9e | ModifyTable log_atividade | 0,314 | 20 |
| Destinatário | c272228788fc | Nested Loop | 0,026 | 2 |
| Notificação | 917dc460a944 | ModifyTable notificacao | 0,362 | 43 |

Total dos tempos de execução reportados: 1,774 ms. Zero leituras físicas
nos 14 planos. O INSERT da notificação sujou um bloco durante o ensaio.
O rollback protegeu linhas; sequências PostgreSQL podem avançar no
isolado mesmo com rollback. Os planos usam fixture pequena e execução
sem disputa. Não equivalem ao tempo HTTP sob contenção dos 144 despachos
anteriores. Não há evidência para propor índice.

## Pré-despacho: decomposição no processo Node

Somente no processo descartável, medi entrada da requisição até a chamada
a sql.begin; chamada a sql.begin até início do callback de transação;
tempo do callback; callback concluído até envio concluído. A segunda fase
inclui aquisição/reuso de conexão, BEGIN e ida e volta. Ela é uma proxy,
sem separar espera pura no pool. A primeira fase inclui autorização e
a consulta de identidade; a terceira inclui SQL e o trabalho JavaScript
entre consultas. Assim, não se atribui o residual a CPU da aplicação.

Dois aquecimentos e três lotes curtos, 16 requisições cada. HTTP 200 em
48/48, sem suíte pesada paralela. Node 24, 8 CPUs lógicas e aproximadamente
4,75 GB disponíveis no começo dos lotes. Métricas em ms, medianas por fase.

| Clientes | Servidor mediana / máx. | Antes do BEGIN | BEGIN até callback | Dentro do callback | Depois do callback | CPU processo por lote | P95 atraso loop |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 16,63 / 26,08 | 2,82 | 0,90 | 11,77 | 1,45 | 156 | 11,72 |
| 4 | 26,79 / 53,49 | 4,73 | 1,43 | 17,88 | 1,90 | 94 | 10,34 |
| 4 repetido | 21,27 / 30,58 | 3,53 | 1,37 | 14,49 | 1,77 | 140 | 10,90 |

O tempo predominante nesta amostra ficou dentro do callback, com mediana
de nove comandos de driver por requisição, incluindo comandos transacionais.
No primeiro lote de quatro clientes houve um máximo de 24,97 ms antes
do BEGIN; na repetição, 6,30 ms. O trecho BEGIN até callback ficou abaixo
de 3,36 ms em todos os lotes. A medição não mostrou espera longa de
aquisição nesse cenário. Tampouco reproduziu o pico anterior de 397,72 ms.
O indicador loadavg não é informativo no Windows. CPU do processo e atraso
do event loop foram observados; a contribuição causal do host e o tempo
puro de CPU por requisição não foram isolados. A conclusão se restringe
ao workload local e não representa uma meta nem prova de ausência de
saturação em outro cenário. Caso o pico volte, instrumentar separadamente
fila de aquisição, duração do SQL por conexão e métricas do host no mesmo
intervalo, antes de discutir mudanças de pool ou índices.


### Conferência residual independente

Em transação READ ONLY, após verificação do perfil s11-backend pelo harness,
a contagem de notificações com destinatários sintéticos 38100 a 38104 foi zero.
A consulta terminou com exit 0. Nenhum registro precisou ser removido.

### Consolidacao de 03/12/2026

A validacao funcional de arquivos foi repetida no PostgreSQL
descartavel s11-backend-integracao, porta 55531, com verificacao
oficial de identidade pelo harness.

Resultado: 99 testes aprovados em cinco arquivos, exit 0,
duracao total de 11,30 segundos.

- anexos-s9: 26 testes.
- documentos-evidencias-s9: 30 testes.
- abastecimentos-anexos-s9: 12 testes.
- http-infrastructure: 8 testes.
- abastecimentos-comprovante: 23 testes.

Confirmados o limite exato de 5 MiB, rejeicao do byte excedente,
integridade, autorizacao, auditoria e reversao de falhas.

Os registros request_failed correspondem aos cenarios negativos
esperados. Nenhuma escrita no Supabase compartilhado foi executada.

As medicoes anteriores de carga e os planos SQL permanecem validos
para os respectivos cenarios locais. Esta rodada nao mede latencia
sob uploads simultaneos nem estabelece SLA de producao.
