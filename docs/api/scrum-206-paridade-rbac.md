# SCRUM-206 — paridade e matriz de autorização

Base f34a4489ed647e97c4e778f4dfa886ba8755170b. Perfil s11-backend, PostgreSQL isolado.
Cada linha liga o registro ao grupo de despacho, OpenAPI e operação gerada. O módulo Notificações também atende caminhos de Motorista. A coluna de handler aponta ao grupo, não a uma trilha de execução por operação.
O cenário GET usa JWTs sintéticos com identidade efetiva no banco. IDs em rotas parametrizadas são inexistentes e parâmetros opcionais ou obrigatórios de consulta foram omitidos. Célula permitido → 400/404 comprova chegada à validação ou busca, não sucesso ou propriedade. Não se inferiu propriedade com base no nome da rota.

## Inventário por operação

| ID | Método e caminho | Perfis | Parâmetros (* obrigatório) | Payload | DTO | HTTP | Envelope | Arquivo do módulo | OpenAPI/cliente alinhados | Legado ou regra registrada | Fechamento local |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| viagens_post__api_viagens | POST /api/viagens | ADM, GESTOR_FROTA | — | CriarViagem | DetalheViagem | 200, 400, 401, 403, 404, 405, 409, 413, 415, 500 | Erro | backend/src/modules/viagens/viagens.routes.ts | Sim | Retorna viagem criada no agendamento; pedido sem viagem exige analise manual. | COMPROVADO · ver provas finais da SCRUM-206 |
| viagens_get__api_viagens_pendentes_validacao | GET /api/viagens/pendentes-validacao | ADM, GESTOR_FROTA | query:pagina, query:limit | — | ListaViagens | 200, 400, 401, 403, 405, 500 | Erro | backend/src/modules/viagens/viagens.routes.ts | Sim | Viagens concluidas ainda nao validadas, com paginacao. | COMPROVADO · ver provas desta rodada |
| viagens_patch__api_viagens_id_encerrar | PATCH /api/viagens/{id}/encerrar | MOTORISTA | path:id* | ExecutarViagem | RespostaExecucaoViagem | 200, 400, 401, 403, 404, 405, 409, 413, 415, 500 | Erro | backend/src/modules/viagens/viagens.routes.ts | Sim | Encerra a viagem com quilometragem e foto obrigatorias. | COMPROVADO · ver provas finais da SCRUM-206 |
| viagens_get__api_viagens_id_evidencias | GET /api/viagens/{id}/evidencias | ADM, GESTOR_FROTA, MOTORISTA | query:page, query:limit, path:id* | — | ListaEvidenciasViagem | 200, 400, 401, 403, 404, 405, 500 | Erro | backend/src/modules/viagens/viagens.routes.ts | Sim | Metadados paginados de uma viagem acessível, sem bytes. | COMPROVADO · ver provas dirigidas desta rodada |
| viagens_get__api_viagens_evidencias_id_ | GET /api/viagens/evidencias/{id} | ADM, GESTOR_FROTA, MOTORISTA | path:id* | — | EvidenciaArquivo | 200, 400, 401, 403, 404, 405, 500 | Erro | backend/src/modules/viagens/viagens.routes.ts | Sim | Download autenticado da evidência; motorista apenas da viagem atribuída. | COMPROVADO · ver provas dirigidas desta rodada |
| viagens_get__api_viagens | GET /api/viagens | ADM, GESTOR_FROTA | query:page, query:limit, query:status, query:motoristaId, query:inicio, query:fim | — | ListaViagens | 200, 400, 401, 403, 405, 500 | Erro | backend/src/modules/viagens/viagens.routes.ts | Sim | Viagens institucionais por status e período de início real; ordem id DESC, paginação. Datas ISO com offset; intervalo [inicio,fim). | COMPROVADO · ver provas desta rodada |
| viagens_get__api_viagens_id_ | GET /api/viagens/{id} | ADM, GESTOR_FROTA, MOTORISTA | path:id* | — | DetalheViagem | 200, 400, 401, 403, 404, 405, 500 | Erro | backend/src/modules/viagens/viagens.routes.ts | Sim | Motorista somente da viagem atribuída; ausente ou inacessível retorna 404. | COMPROVADO · ver provas desta rodada |
| viagens_get__api_viagens_id_historico | GET /api/viagens/{id}/historico | ADM, GESTOR_FROTA, MOTORISTA | query:page, query:limit, path:id* | — | HistoricoViagem | 200, 400, 401, 403, 404, 405, 500 | Erro | backend/src/modules/viagens/viagens.routes.ts | Sim | Eventos reais de execução e validação com vínculo à solicitação; ordem data_hora e id. Sem inferir fuso dos registros de auditoria. | COMPROVADO · ver provas desta rodada |
| viagens_patch__api_viagens_id_corrigir_quilometragem | PATCH /api/viagens/{id}/corrigir-quilometragem | ADM, GESTOR_FROTA | path:id* | CorrigirQuilometragem | RespostaCorrecaoViagem | 200, 400, 401, 403, 404, 405, 409, 413, 415, 500 | Erro | backend/src/modules/viagens/viagens.routes.ts | Sim | Somente concluída; justificativa obrigatória. A confirmação explícita só permite atualizar o odômetro em última leitura verificável; divergências retornam 409. | COMPROVADO · ver provas finais da SCRUM-206 |
| viagens_get__api_viagens_id_correcoes | GET /api/viagens/{id}/correcoes | ADM, GESTOR_FROTA | query:page, query:limit, path:id* | — | ListaCorrecoesViagem | 200, 400, 401, 403, 404, 405, 500 | Erro | backend/src/modules/viagens/viagens.routes.ts | Sim | Versões de correção em ordem crescente, com justificativa e responsável. | COMPROVADO · ver provas finais da SCRUM-206 |
| viagens_patch__api_viagens_id_validar | PATCH /api/viagens/{id}/validar | ADM, GESTOR_FROTA | path:id* | — | ValidacaoViagem | 200, 400, 401, 403, 404, 405, 409, 500 | Erro | backend/src/modules/viagens/viagens.routes.ts | Sim | Somente viagem concluída ainda não validada. Ator pela sessão; validação e auditoria na mesma transação. | COMPROVADO · ver provas finais da SCRUM-206 |
| viagens_patch__api_viagens_id_iniciar | PATCH /api/viagens/{id}/iniciar | MOTORISTA | path:id* | ExecutarViagem | RespostaExecucaoViagem | 200, 400, 401, 403, 404, 405, 409, 413, 415, 500 | Erro | backend/src/modules/viagens/viagens.routes.ts | Sim | Exclusivo do motorista atribuído; quilometragem e foto JPEG/PNG obrigatórias, até 1 MiB. Transição, evidência e auditoria atômicas. | COMPROVADO · ver provas finais da SCRUM-206 |
| viagens_patch__api_viagens_id_concluir | PATCH /api/viagens/{id}/concluir | MOTORISTA | path:id* | ExecutarViagem | RespostaExecucaoViagem | 200, 400, 401, 403, 404, 405, 409, 413, 415, 500 | Erro | backend/src/modules/viagens/viagens.routes.ts | Sim | Exclusivo do motorista atribuído; quilometragem e foto JPEG/PNG obrigatórias, até 1 MiB. Transição, evidência e auditoria atômicas. | COMPROVADO · ver provas finais da SCRUM-206 |
| viagens_get__api_viagens_minhas | GET /api/viagens/minhas | MOTORISTA | query:page, query:limit, query:status | — | ListaMinhasViagens | 200, 400, 401, 403, 405, 500 | Erro | backend/src/modules/viagens/viagens.routes.ts | Sim | Viagens institucionais vinculadas ao motorista da sessão. Paginação ordenada por id decrescente. Não inclui ordens SVO. | COMPROVADO · ver provas finais da SCRUM-206 |
| notificacoes_get__api_motorista_notificacoes | GET /api/motorista/notificacoes | MOTORISTA | query:pagina, query:lida | — | ListaNotificacoes | 200, 400, 401, 403, 405, 500 | Erro | backend/src/modules/notificacoes/notificacoes.routes.ts | Sim | Caixa individual do motorista. | COMPROVADO · ver provas desta rodada |
| notificacoes_patch__api_motorista_notificacoes_id_lida | PATCH /api/motorista/notificacoes/{id}/lida | MOTORISTA | path:id* | — | NotificacoesAtualizadas | 200, 400, 401, 403, 404, 405, 500 | Erro | backend/src/modules/notificacoes/notificacoes.routes.ts | Sim | Leitura idempotente da notificacao propria. | COMPROVADO · ver provas desta rodada |
| relatorios_get__api_relatorios | GET /api/relatorios | ADM, GESTOR_FROTA | query:tipo*, query:inicio*, query:fim*, query:veiculoId, query:motoristaId, query:status | — | RespostaRelatorio | 200, 400, 401, 403, 405, 422, 500 | Erro | backend/src/modules/relatorios/relatorios.routes.ts | Sim | Relatório completo até 5000 linhas; sem truncamento. inicio/fim YYYY-MM-DD inclusivos, até 366 dias; query estrita sem duplicatas. Frota: tipo obrigatório exceto svo. SVO: tipo=svo (padrão), exclusivo ATENDENTE_SVO. Exportações do snapshot validado na tela. Veja docs/api/relatorios.md. | COMPROVADO · ver provas de encerramento |
| relatorios_get__api_relatorios_recursos | GET /api/relatorios/recursos | ADM, GESTOR_FROTA | — | — | RecursosRelatorios | 200, 400, 401, 403, 405, 500 | Erro | backend/src/modules/relatorios/relatorios.routes.ts | Sim | Catálogo mínimo de veículo/motorista para filtros; não aceita query. Sem CPF, CNH ou contato. | COMPROVADO · ver provas de encerramento |
| relatorios_get__api_svo_relatorios | GET /api/svo/relatorios | ATENDENTE_SVO | query:tipo, query:inicio*, query:fim*, query:veiculoId, query:motoristaId, query:status | — | RespostaRelatorio | 200, 400, 401, 403, 405, 422, 500 | Erro | backend/src/modules/relatorios/relatorios.routes.ts | Sim | Relatório completo até 5000 linhas; sem truncamento. inicio/fim YYYY-MM-DD inclusivos, até 366 dias; query estrita sem duplicatas. Frota: tipo obrigatório exceto svo. SVO: tipo=svo (padrão), exclusivo ATENDENTE_SVO. Exportações do snapshot validado na tela. Veja docs/api/relatorios.md. | COMPROVADO · ver provas de encerramento |
| relatorios_get__api_svo_relatorios_recursos | GET /api/svo/relatorios/recursos | ATENDENTE_SVO | — | — | RecursosRelatorios | 200, 400, 401, 403, 405, 500 | Erro | backend/src/modules/relatorios/relatorios.routes.ts | Sim | Catálogo mínimo de veículo/motorista para filtros; não aceita query. Sem CPF, CNH ou contato. | COMPROVADO · ver provas de encerramento |
| notificacoes_get__api_notificacoes | GET /api/notificacoes | ADM, GESTOR_FROTA, SOLICITANTE_INTERNO, MOTORISTA, ATENDENTE_SVO | query:page, query:limit, query:filtro | — | ListaNotificacoes | 200, 400, 401, 405, 500 | Erro | backend/src/modules/notificacoes/notificacoes.routes.ts | Sim | Caixa individual por sessão atual; ordem criadoEm DESC,id DESC. Query estrita. GET não materializa alertas. | COMPROVADO · ver provas desta rodada |
| notificacoes_post__api_notificacoes_ler_todas | POST /api/notificacoes/ler-todas | ADM, GESTOR_FROTA, SOLICITANTE_INTERNO, MOTORISTA, ATENDENTE_SVO | — | — | NotificacoesAtualizadas | 200, 401, 405, 500 | Erro | backend/src/modules/notificacoes/notificacoes.routes.ts | Sim | Sem corpo; destinatário sempre pela sessão. Leitura idempotente. Sincronizar materializa vencimentos até 30 dias apenas para ADM/Gestor; chave por validade/fase impede duplicatas. | COMPROVADA LOCALMENTE · DTO, pós-estado e respostas aplicáveis cobertos por notificacoes.test.ts. Transição e gate na seção Consolidação de 03/12/2026. |
| notificacoes_post__api_notificacoes_id_ler | POST /api/notificacoes/{id}/ler | ADM, GESTOR_FROTA, SOLICITANTE_INTERNO, MOTORISTA, ATENDENTE_SVO | path:id* | — | NotificacoesAtualizadas | 200, 400, 401, 404, 405, 500 | Erro | backend/src/modules/notificacoes/notificacoes.routes.ts | Sim | Sem corpo; destinatário sempre pela sessão. Leitura idempotente. Sincronizar materializa vencimentos até 30 dias apenas para ADM/Gestor; chave por validade/fase impede duplicatas. | COMPROVADO · ver provas desta rodada |
| notificacoes_post__api_notificacoes_sincronizar | POST /api/notificacoes/sincronizar | ADM, GESTOR_FROTA, SOLICITANTE_INTERNO, MOTORISTA, ATENDENTE_SVO | — | — | NotificacoesAtualizadas | 200, 401, 405, 500 | Erro | backend/src/modules/notificacoes/notificacoes.routes.ts | Sim | Sem corpo; destinatário sempre pela sessão. Leitura idempotente. Sincronizar materializa vencimentos até 30 dias apenas para ADM/Gestor; chave por validade/fase impede duplicatas. | COMPROVADA LOCALMENTE · DTO, pós-estado e respostas aplicáveis cobertos por notificacoes.test.ts. Transição e gate na seção Consolidação de 03/12/2026. |
| solicitacoes_get__api_solicitacoes_viagem_id_ | GET /api/solicitacoes-viagem/{id} | ADM, GESTOR_FROTA, SOLICITANTE_INTERNO | path:id* | — | RespostaDetalheSolicitacaoViagem | 200, 400, 401, 403, 404, 405, 500 | Erro | backend/src/modules/solicitacoes/solicitacoes.routes.ts | Sim | Solicitante acessa somente pedido próprio; ausente/inacessível recebe o mesmo 404. Dados mínimos, finalidade/retorno/recursos legados podem ser null. | COMPROVADO · ver provas desta rodada |
| solicitacoes_get__api_solicitacoes_viagem_id_historico | GET /api/solicitacoes-viagem/{id}/historico | ADM, GESTOR_FROTA, SOLICITANTE_INTERNO | query:page, query:limit, path:id* | — | RespostaHistoricoSolicitacaoViagem | 200, 400, 401, 403, 404, 405, 500 | Erro | backend/src/modules/solicitacoes/solicitacoes.routes.ts | Sim | Vínculo estruturado log_atividade.solicitacao_viagem_id; sem busca textual ou backfill. data_hora ASC NULLS LAST, id ASC. page=1,limit=20 máximo100. Solicitante não recebe responsável interno. Auditoria sem fuso, sem inferência de offset histórico. | COMPROVADO · ver provas desta rodada |
| solicitacoes_get__api_solicitacoes_viagem_agenda | GET /api/solicitacoes-viagem/agenda | ADM, GESTOR_FROTA | query:inicio*, query:fim*, query:page, query:limit | — | RespostaAgendaViagem | 200, 400, 401, 403, 405, 500 | Erro | backend/src/modules/solicitacoes/solicitacoes.routes.ts | Sim | Período inicio/fim ISO com offset, até 31 dias. Só AGENDADA intersectando [inicio,fim). page=1, limit=20 (máximo 100). Dados mínimos e recursos; retorno legado ausente é null, sem fim presumido. | COMPROVADO · ver provas desta rodada |
| solicitacoes_get__api_solicitacoes_viagem_disponibilidade | GET /api/solicitacoes-viagem/disponibilidade | ADM, GESTOR_FROTA | query:inicio*, query:fim* | — | RespostaDisponibilidadeViagem | 200, 400, 401, 403, 405, 500 | Erro | backend/src/modules/solicitacoes/solicitacoes.routes.ts | Sim | inicio/fim ISO com offset, até 31 dias. Recursos DISPONIVEL sem reservas institucionais conflitantes ou SVO ativo. Consulta informativa, não garante reserva. Query estrita; sem paginação. | COMPROVADO · ver provas desta rodada |
| solicitacoes_post__api_solicitacoes_viagem_id_reagendar | POST /api/solicitacoes-viagem/{id}/reagendar | ADM, GESTOR_FROTA | path:id* | ReagendarSolicitacaoViagem | RespostaAgendamentoSolicitacaoViagem | 200, 400, 401, 403, 404, 405, 409, 413, 415, 500 | Erro | backend/src/modules/solicitacoes/solicitacoes.routes.ts | Sim | Somente AGENDADA; exige saída futura e intervalo válido. Corpo completo: saída, retorno, motoristaId e veiculoId. Mantém AGENDADA. Exclui própria reserva; bloqueia recursos antigos/novos ordenados; revalida conflitos e audita atomicamente. | COMPROVADO · ver provas de encerramento |
| solicitacoes_patch__api_solicitacoes_viagem_id_ | PATCH /api/solicitacoes-viagem/{id} | ADM, GESTOR_FROTA | path:id* | EditarSolicitacaoViagem | RespostaSolicitacaoViagem | 200, 400, 401, 403, 404, 405, 409, 413, 415, 500 | Erro | backend/src/modules/solicitacoes/solicitacoes.routes.ts | Sim | PATCH estrito e não vazio: origem, destino, finalidade, dataHoraSaida e qtdPassageiros. PENDENTE permanece PENDENTE; APROVADA retorna a PENDENTE. Outros estados:409. Edição e auditoria atômicas sob bloqueio de linha. Sem cancelamento ou edição de recursos/retorno. | COMPROVADO · ver provas de encerramento |
| solicitacoes_post__api_solicitacoes_viagem_id_agendar | POST /api/solicitacoes-viagem/{id}/agendar | ADM, GESTOR_FROTA | path:id* | AgendarSolicitacaoViagem | RespostaAgendamentoSolicitacaoViagem | 200, 400, 401, 403, 404, 405, 409, 413, 415, 500 | Erro | backend/src/modules/solicitacoes/solicitacoes.routes.ts | Sim | Somente APROVADA → AGENDADA. Saída vem do pedido; retorno posterior normalizado para America/Maceio. Intervalo [saída, retorno), recursos DISPONIVEL e sem conflito institucional/SVO. Reserva e auditoria atômicas. | COMPROVADO · ver provas de encerramento |
| solicitacoes_post__api_solicitacoes_viagem_id_aprovar | POST /api/solicitacoes-viagem/{id}/aprovar | ADM, GESTOR_FROTA | path:id* | — | RespostaDecisaoSolicitacaoViagem | 200, 400, 401, 403, 404, 405, 409, 500 | Erro | backend/src/modules/solicitacoes/solicitacoes.routes.ts | Sim | Sem corpo (conteúdo recebido é ignorado). Somente PENDENTE → APROVADA; decisão e auditoria na mesma transação com bloqueio de linha. Não agenda nem aloca recursos. | COMPROVADO · ver provas de encerramento |
| solicitacoes_post__api_solicitacoes_viagem_id_rejeitar | POST /api/solicitacoes-viagem/{id}/rejeitar | ADM, GESTOR_FROTA | path:id* | RejeitarSolicitacaoViagem | RespostaDecisaoSolicitacaoViagem | 200, 400, 401, 403, 404, 405, 409, 413, 415, 500 | Erro | backend/src/modules/solicitacoes/solicitacoes.routes.ts | Sim | Corpo estrito {motivo}, texto não vazio após trim. Somente PENDENTE → REPROVADA. Motivo persistido; ator pela sessão; auditoria transacional sem motivo privado na descrição. | COMPROVADO · ver provas de encerramento |
| solicitacoes_post__api_solicitacoes_viagem | POST /api/solicitacoes-viagem | SOLICITANTE_INTERNO, GESTOR_FROTA, ADM | — | CriarSolicitacaoViagem | RespostaSolicitacaoViagem | 201, 400, 401, 403, 404, 405, 409, 413, 415, 500 | Erro | backend/src/modules/solicitacoes/solicitacoes.routes.ts | Sim | Corpo estrito; identidade pela sessão; PENDENTE. Código armazenado TRP-n, apresentação #TRP-n. Saída normalizada para America/Maceio sem fuso no banco. Criação e auditoria atômicas. | COMPROVADO · ver provas de encerramento |
| solicitacoes_get__api_solicitacoes_viagem | GET /api/solicitacoes-viagem | SOLICITANTE_INTERNO, GESTOR_FROTA, ADM | query:page, query:limit, query:status | — | ListaSolicitacoesViagem | 200, 400, 401, 403, 405, 500 | Erro | backend/src/modules/solicitacoes/solicitacoes.routes.ts | Sim | Solicitante vê somente seus pedidos; ADM/Gestor veem todos. id DESC. Query estrita, sem duplicatas; page=1, limit=20 (máximo 100). Horários históricos presumidos locais, sem conversão. Finalidade antiga pode ser null. | COMPROVADO · ver provas desta rodada |
| auth_post__api_auth_login | POST /api/auth/login | Pública | — | Credenciais | Login | 200, 400, 401, 405, 413, 415, 429, 500 | Erro | backend/src/modules/auth/auth.routes.ts | Sim | Objeto token/usuario direto; validação manual de entrada. | COMPROVADO · ver provas desta rodada |
| auth_get__api_auth_sessao | GET /api/auth/sessao | ADM, GESTOR_FROTA, ATENDENTE_SVO, MOTORISTA, SOLICITANTE_INTERNO | — | — | Sessao | 200, 401, 405, 500 | Erro | backend/src/modules/auth/auth.routes.ts | Sim | Validação de identidade manual preservada. | COMPROVADO · ver provas desta rodada |
| usuarios_get__api_admin_usuarios | GET /api/admin/usuarios | ADM | — | — | Usuarios | 200, 401, 403, 405, 500 | Erro | backend/src/modules/usuarios/usuarios.routes.ts | Sim | Array direto sem paginação. | COMPROVADO · ver provas desta rodada |
| usuarios_post__api_admin_usuarios | POST /api/admin/usuarios | ADM | — | CriarUsuario | Usuario | 201, 400, 401, 403, 405, 413, 415, 500 | Erro | backend/src/modules/usuarios/usuarios.routes.ts | Sim | Objeto direto; erro string de duplicidade; validador do serviço existente. | COMPROVADO · ver provas finais da SCRUM-206 |
| usuarios_put__api_admin_usuarios_id_ | PUT /api/admin/usuarios/{id} | ADM | path:id* | EditarUsuario | Usuario | 200, 400, 401, 403, 404, 405, 413, 415, 500 | Erro | backend/src/modules/usuarios/usuarios.routes.ts | Sim | PUT parcial, objeto direto, erro string de ausência; barra final opcional. | COMPROVADO · ver provas finais da SCRUM-206 |
| usuarios_patch__api_admin_usuarios_id_status | PATCH /api/admin/usuarios/{id}/status | ADM | path:id* | StatusUsuario | UsuarioStatus | 200, 400, 401, 403, 404, 405, 413, 415, 500 | Erro | backend/src/modules/usuarios/usuarios.routes.ts | Sim | Objeto direto; erro string de ausência; estado explícito da #29. | COMPROVADO · ver provas finais da SCRUM-206 |
| auditoria_get__api_admin_auditoria_logs | GET /api/admin/auditoria/logs | ADM | query:page, query:limit | — | Auditoria | 200, 400, 401, 403, 405, 500 | Erro | backend/src/modules/auditoria/auditoria.routes.ts | Sim | Sem page/limit: array legado com email; paginado: DTO mínimo camelCase. Ambos preservados. | COMPROVADO · ver provas desta rodada |
| dashboard_get__api_dashboard | GET /api/dashboard | ADM, GESTOR_FROTA, ATENDENTE_SVO | query:periodo, query:inicio, query:fim | — | DashboardConsolidado | 200, 400, 401, 403, 405, 500 | Erro | backend/src/modules/dashboard/dashboard.routes.ts | Sim | SCRUM-195: GESTAO para ADM/GESTOR e SVO para ATENDENTE. Gestão: hoje/7d/30d/personalizado, execução por início real e próximas por saída prevista. SVO: hoje/7d/30d/personalizado; inicio/fim ISO com offset e até 31 dias no personalizado. Filas e documentos são estado atual. Abastecimentos por dias civis abrangidos. Documentos a vencer pela janela RF46. Consumo cheio a cheio em km/L. Gestão inclui a contagem provisória de motoristas candidatos. | COMPROVADO · ver provas desta rodada |
| dashboard_get__api_dashboard_graficos | GET /api/dashboard/graficos | ADM, GESTOR_FROTA | query:periodo, query:inicio, query:fim | — | GraficosPeriodo | 200, 400, 401, 403, 405, 500 | Erro | backend/src/modules/dashboard/dashboard.routes.ts | Sim | SCRUM-164: periodo=hoje\|7d\|30d\|personalizado (padrão hoje). Personalizado exige inicio/fim ISO com offset, até 31 dias; demais períodos recusam inicio/fim. Query estrita. Período filtra saída institucional; fila pendente é atual, sem filtro temporal. Datas de auditoria são civis sem offset, não UTC. Motoristas indeterminados sem jornada/escala; nunca contar todos ou retornar zero fictício. | COMPROVADO · ver prova de Dashboard desta rodada |
| dashboard_get__api_dashboard_pendencias | GET /api/dashboard/pendencias | ADM, GESTOR_FROTA | — | — | PendenciasDashboard | 200, 401, 403, 405, 500 | Erro | backend/src/modules/dashboard/dashboard.routes.ts | Sim | Projeções legadas de vencimento, sem paginação. | COMPROVADO · ver prova de Dashboard desta rodada |
| dashboard_get__api_dashboard_gestor | GET /api/dashboard/gestor | ADM, GESTOR_FROTA | query:periodo, query:inicio, query:fim | — | DashboardGestorIndicadores | 200, 400, 401, 403, 405, 500 | Erro | backend/src/modules/dashboard/dashboard.routes.ts | Sim | SCRUM-164: periodo=hoje\|7d\|30d\|personalizado (padrão hoje). Personalizado exige inicio/fim ISO com offset, até 31 dias; demais períodos recusam inicio/fim. Query estrita. Período filtra saída institucional; fila pendente é atual, sem filtro temporal. Datas de auditoria são civis sem offset, não UTC. Motoristas indeterminados sem jornada/escala; nunca contar todos ou retornar zero fictício. | COMPROVADO · ver prova de Dashboard desta rodada |
| svo_get__api_svo_recursos_disponiveis | GET /api/svo/recursos-disponiveis | ATENDENTE_SVO | — | — | RecursosDisponiveisSvo | 200, 400, 401, 403, 405, 500 | Erro | backend/src/modules/svo/svo.routes.ts | Sim | SCRUM-132: candidatos reais com consulta SQL informativa; validação de query no controller e revalidação transacional no despacho. | COMPROVADO · ver provas desta rodada |
| svo_get__api_svo_veiculos_id_ocupacao | GET /api/svo/veiculos/{id}/ocupacao | ATENDENTE_SVO | path:id* | — | OcupacaoSvo | 200, 400, 401, 403, 404, 405, 500 | Erro | backend/src/modules/svo/svo.routes.ts | Sim | SCRUM-147: ocupação agregada real da S10; id e query conferidos no controller, sem validação global de DTO. | COMPROVADO · ver provas desta rodada |
| svo_get__api_svo_ordens_coleta_minhas | GET /api/svo/ordens-coleta/minhas | MOTORISTA | — | — | MinhasOrdensSvo | 200, 400, 401, 403, 405, 500 | Erro | backend/src/modules/svo/svo.routes.ts | Sim | SCRUM-145: lista operacional mínima com escopo definido por motorista.usuario_id da sessão. | COMPROVADO · ver provas de encerramento |
| svo_get__api_svo_ordens_coleta_minhas_id_ | GET /api/svo/ordens-coleta/minhas/{id} | MOTORISTA | path:id* | — | MinhaOrdemSvo | 200, 400, 401, 403, 404, 405, 500 | Erro | backend/src/modules/svo/svo.routes.ts | Sim | SCRUM-145: consulta por ID exige vínculo real do motorista no SQL; 404 indistinguível para ordem alheia. | COMPROVADO · ver provas de encerramento |
| svo_patch__api_svo_ordens_coleta_id_iniciar | PATCH /api/svo/ordens-coleta/{id}/iniciar | MOTORISTA | path:id* | IniciarOrdemSvo | OrdemExecucaoSvo | 200, 400, 401, 403, 404, 405, 409, 413, 415, 500 | Erro | backend/src/modules/svo/svo.routes.ts | Sim | SCRUM-148: corpo e acesso conferidos no controller; resposta direta com transação e auditoria. | COMPROVADO · ver provas de encerramento |
| svo_patch__api_svo_ordens_coleta_id_etapa | PATCH /api/svo/ordens-coleta/{id}/etapa | MOTORISTA | path:id* | — | OrdemExecucaoSvo | 200, 400, 401, 403, 404, 405, 409, 500 | Erro | backend/src/modules/svo/svo.routes.ts | Sim | SCRUM-148: mudança de fase revalidada no SQL e vínculo de motorista; controller sem validação global de resposta. | COMPROVADO · ver provas de encerramento |
| svo_patch__api_svo_ordens_coleta_id_concluir | PATCH /api/svo/ordens-coleta/{id}/concluir | MOTORISTA | path:id* | ConcluirOrdemSvo | OrdemExecucaoSvo | 200, 400, 401, 403, 404, 405, 409, 413, 415, 500 | Erro | backend/src/modules/svo/svo.routes.ts | Sim | SCRUM-148: quilometragem final validada no controller e SQL; auditoria transacional; DTO direto. | COMPROVADO · ver provas de encerramento |
| svo_patch__api_svo_ordens_coleta_id_cancelar | PATCH /api/svo/ordens-coleta/{id}/cancelar | ATENDENTE_SVO | path:id* | CancelarOrdemSvo | OrdemExecucaoSvo | 200, 400, 401, 403, 404, 405, 409, 413, 415, 500 | Erro | backend/src/modules/svo/svo.routes.ts | Sim | SCRUM-148: cancelamento restrito ao atendente, corpo estrito e estado validado em transação. | COMPROVADO · ver provas de encerramento |
| svo_get__api_svo_ordens_coleta | GET /api/svo/ordens-coleta | ATENDENTE_SVO | query:status* | — | OrdensSvo | 200, 400, 401, 403, 405, 500 | Erro | backend/src/modules/svo/svo.routes.ts | Sim | Array snake_case; status público AGUARDANDO_DESPACHO difere do banco PENDENTE_ALOCACAO; erro/erro objeto. | COMPROVADO · ver provas de encerramento |
| svo_get__api_svo_solicitacoes | GET /api/svo/solicitacoes | ATENDENTE_SVO | query:status | — | SolicitacoesSvo | 200, 400, 401, 403, 405, 500 | Erro | backend/src/modules/svo/svo.routes.ts | Sim | Até 20 ocorrências recentes, apenas protocolo, estado e horário; filtro de triagem validado. Paginação/detalhe na SCRUM-146. | COMPROVADO · ver provas de encerramento |
| svo_post__api_svo_solicitacoes | POST /api/svo/solicitacoes | ATENDENTE_SVO | — | CriarSolicitacaoSvo | SolicitacaoSvo | 201, 400, 401, 403, 405, 409, 413, 415, 500 | Erro | backend/src/modules/svo/svo.routes.ts | Sim | Registro telefônico pendente, sem ordem; ID BIGINT string, validado por schema na SCRUM-130. | COMPROVADO · ver provas finais da SCRUM-206 |
| svo_patch__api_svo_solicitacoes_id_triagem | PATCH /api/svo/solicitacoes/{id}/triagem | ATENDENTE_SVO | path:id* | SalvarTriagemParcialSvo | TriagemParcialSvo | 200, 400, 401, 403, 404, 405, 409, 413, 415, 500 | Erro | backend/src/modules/svo/svo.routes.ts | Sim | SCRUM-131: payload de rascunho validado manualmente com Zod no controller; resposta direta ainda não é validada pelo registro global em runtime. | COMPROVADO · ver provas finais da SCRUM-206 |
| svo_post__api_svo_solicitacoes_id_triagem | POST /api/svo/solicitacoes/{id}/triagem | ATENDENTE_SVO | path:id* | FinalizarTriagemSvo | TriagemFinalSvo | 200, 400, 401, 403, 404, 405, 409, 413, 415, 500 | Erro | backend/src/modules/svo/svo.routes.ts | Sim | SCRUM-131: decisão final SVO/IML validada manualmente com Zod no controller; resposta direta, transação e auditoria no módulo, sem validação runtime pelo contrato global. | COMPROVADO · ver provas finais da SCRUM-206 |
| svo_patch__api_svo_ordens_coleta_id_despachar | PATCH /api/svo/ordens-coleta/{id}/despachar | ATENDENTE_SVO | path:id* | DespacharSvo | OrdemDespachada | 200, 400, 401, 403, 404, 405, 409, 413, 415, 500 | Erro | backend/src/modules/svo/svo.routes.ts | Sim | Objeto snake_case direto e IDs Number; erros {erro} ou {error}. | COMPROVADO · ver provas de encerramento |
| svo_get__api_svo_acompanhamento | GET /api/svo/acompanhamento | ADM, GESTOR_FROTA | query:page, query:limit | — | ListaAcompanhamentoSvo | 200, 400, 401, 403, 405, 500 | Erro | backend/src/modules/svo/svo.routes.ts | Sim | RF53: protocolo e estados distintos de triagem e ordem, paginados. Consulta gerencial sem dados pessoais ou clínicos. | COMPROVADO · ver provas desta rodada |
| svo_get__api_svo_solicitacoes_paginadas | GET /api/svo/solicitacoes/paginadas | ATENDENTE_SVO | query:page, query:limit, query:status, query:inicio, query:fim | — | ListaSolicitacoesSvoPaginada | 200, 400, 401, 403, 405, 500 | Erro | backend/src/modules/svo/svo.routes.ts | Sim | SCRUM-146: filtros/paginação validados em Zod no controller, resposta direta; sem validação runtime global do DTO. | COMPROVADO · ver provas de encerramento |
| svo_get__api_svo_solicitacoes_id_ | GET /api/svo/solicitacoes/{id} | ATENDENTE_SVO | path:id* | — | DetalheSolicitacaoSvo | 200, 400, 401, 403, 404, 405, 500 | Erro | backend/src/modules/svo/svo.routes.ts | Sim | SCRUM-146: detalhe autenticado e validado manualmente, preservando legado e dados sensíveis restritos. | COMPROVADO · ver provas de encerramento |
| svo_get__api_svo_solicitacoes_id_historico | GET /api/svo/solicitacoes/{id}/historico | ATENDENTE_SVO | query:page, query:limit, path:id* | — | HistoricoSvo | 200, 400, 401, 403, 404, 405, 500 | Erro | backend/src/modules/svo/svo.routes.ts | Sim | SCRUM-146: histórico de eventos fechados reais, consulta/paginação validadas no controller. | COMPROVADO · ver provas de encerramento |
| svo_get__api_svo_ordens_coleta_paginadas | GET /api/svo/ordens-coleta/paginadas | ATENDENTE_SVO | query:page, query:limit, query:status | — | ListaOrdensSvoPaginada | 200, 400, 401, 403, 405, 500 | Erro | backend/src/modules/svo/svo.routes.ts | Sim | SCRUM-146: consulta paginada validada manualmente; array legado de despacho preservado. | COMPROVADO · ver provas de encerramento |
| svo_get__api_svo_ordens_coleta_id_ | GET /api/svo/ordens-coleta/{id} | ATENDENTE_SVO | path:id* | — | DetalheOrdemSvo | 200, 400, 401, 403, 404, 405, 500 | Erro | backend/src/modules/svo/svo.routes.ts | Sim | SCRUM-146: detalhe operacional autorizado, validado manualmente antes de SQL. | COMPROVADO · ver provas de encerramento |
| svo_get__api_svo_ordens_coleta_id_historico | GET /api/svo/ordens-coleta/{id}/historico | ATENDENTE_SVO | query:page, query:limit, path:id* | — | HistoricoSvo | 200, 400, 401, 403, 404, 405, 500 | Erro | backend/src/modules/svo/svo.routes.ts | Sim | SCRUM-146: timeline parcial ancorada em descrições fechadas reais da auditoria legada. | COMPROVADO · ver provas de encerramento |
| svo_get__api_svo_dashboard | GET /api/svo/dashboard | ATENDENTE_SVO | query:periodo | — | DashboardOperacionalSvo | 200, 400, 401, 403, 405, 500 | Erro | backend/src/modules/svo/svo.routes.ts | Sim | SCRUM-149: indicadores reais SQL agregados, entrada validada em Zod no controller, DTO direto. | COMPROVADO · ver provas de encerramento |
| svo_get__api_svo_dashboard_filas | GET /api/svo/dashboard/filas | ATENDENTE_SVO | — | — | FilasOperacionaisSvo | 200, 400, 401, 403, 405, 500 | Erro | backend/src/modules/svo/svo.routes.ts | Sim | SCRUM-149: filas atuais reais e limites fixos, filtro sem parâmetros; validado no controller. | COMPROVADO · ver provas de encerramento |
| svo_get__api_svo_dashboard_atividades | GET /api/svo/dashboard/atividades | ATENDENTE_SVO | query:limite | — | AtividadesRecentesSvo | 200, 400, 401, 403, 405, 500 | Erro | backend/src/modules/svo/svo.routes.ts | Sim | SCRUM-149: eventos de descrições fechadas em log_atividade, limite validado no controller. | COMPROVADO · ver provas de encerramento |
| veiculos_get__api_veiculos_id_foto | GET /api/veiculos/{id}/foto | ADM, GESTOR_FROTA, ATENDENTE_SVO | path:id* | — | FotoVeiculoResposta | 200, 401, 403, 404, 405, 500, 503 | Erro | backend/src/modules/veiculos/veiculos.routes.ts | Sim | Foto privada JPEG ou PNG, ou null quando ausente. | COMPROVADO · ver provas de encerramento |
| veiculos_put__api_veiculos_id_foto | PUT /api/veiculos/{id}/foto | ADM, GESTOR_FROTA | path:id* | FotoVeiculoEntrada | FotoVeiculoResposta | 200, 400, 401, 403, 404, 405, 413, 415, 500, 503 | Erro | backend/src/modules/veiculos/veiculos.routes.ts | Sim | Substitui foto privada; máximo 1 MiB. | COMPROVADO · ver provas de encerramento |
| veiculos_get__api_veiculos | GET /api/veiculos | ADM, GESTOR_FROTA, ATENDENTE_SVO | — | — | ListaVeiculos | 200, 401, 403, 405, 500 | Erro | backend/src/modules/veiculos/veiculos.routes.ts | Sim | Lista completa id DESC, sem paginação. Piloto validado em runtime. | COMPROVADO · ver provas de encerramento |
| veiculos_post__api_veiculos | POST /api/veiculos | ADM, GESTOR_FROTA | — | CriarVeiculo | RespostaVeiculo | 201, 400, 401, 403, 405, 409, 413, 415, 500 | Erro | backend/src/modules/veiculos/veiculos.routes.ts | Sim | Formato atual preservado; query params não declarados são ignorados. | COMPROVADO · ver provas de encerramento |
| veiculos_put__api_veiculos_id_ | PUT /api/veiculos/{id} | ADM, GESTOR_FROTA | path:id* | EditarVeiculo | RespostaVeiculo | 200, 400, 401, 403, 404, 405, 409, 413, 415, 500 | Erro | backend/src/modules/veiculos/veiculos.routes.ts | Sim | Alteração parcial; campos não suportados ignorados. Sem mudança de estados/disponibilidade. | COMPROVADO · ver provas de encerramento |
| veiculos_patch__api_veiculos_id_ | PATCH /api/veiculos/{id} | ADM, GESTOR_FROTA | path:id* | EditarVeiculo | RespostaVeiculo | 200, 400, 401, 403, 404, 405, 409, 413, 415, 500 | Erro | backend/src/modules/veiculos/veiculos.routes.ts | Sim | Alteração parcial; campos não suportados ignorados. Sem mudança de estados/disponibilidade. | COMPROVADO · ver provas de encerramento |
| veiculos_delete__api_veiculos_id_ | DELETE /api/veiculos/{id} | ADM, GESTOR_FROTA | path:id* | — | ExclusaoVeiculo | 200, 401, 403, 404, 405, 500 | Erro | backend/src/modules/veiculos/veiculos.routes.ts | Sim | 200 com data.success; FK 23503 ainda recebe 500 legado, não 409. | COMPROVADO · ver provas de encerramento |
| motoristas_get__api_motoristas | GET /api/motoristas | ADM, GESTOR_FROTA, ATENDENTE_SVO | — | — | Motoristas | 200, 401, 403, 405, 500 | Erro | backend/src/modules/motoristas/motoristas.routes.ts | Sim | Lista completa snake_case; CPF/telefone retirados somente para SVO. | COMPROVADO · ver provas de encerramento |
| motoristas_post__api_motoristas | POST /api/motoristas | ADM, GESTOR_FROTA | — | CriarMotorista | RespostaMotorista | 201, 400, 401, 403, 404, 405, 409, 413, 415, 500 | Erro | backend/src/modules/motoristas/motoristas.routes.ts | Sim | Validações manuais CPF/data/telefone e normalização existentes, sem migração runtime. | COMPROVADO · ver prova de cadastro de motorista |
| motoristas_put__api_motoristas_id_ | PUT /api/motoristas/{id} | ADM, GESTOR_FROTA | path:id* | EditarMotorista | RespostaMotorista | 200, 400, 401, 403, 404, 405, 409, 413, 415, 500 | Erro | backend/src/modules/motoristas/motoristas.routes.ts | Sim | PUT parcial snake_case; erro FK permanece 500. | COMPROVADO · ver provas de encerramento |
| motoristas_patch__api_motoristas_id_ | PATCH /api/motoristas/{id} | ADM, GESTOR_FROTA | path:id* | EditarMotorista | RespostaMotorista | 200, 400, 401, 403, 404, 405, 409, 413, 415, 500 | Erro | backend/src/modules/motoristas/motoristas.routes.ts | Sim | PATCH igual a PUT; sem nova regra de disponibilidade. | COMPROVADO · ver provas de encerramento |
| motoristas_delete__api_motoristas_id_ | DELETE /api/motoristas/{id} | ADM, GESTOR_FROTA | path:id* | — | Exclusao | 200, 401, 403, 404, 405, 409, 500 | Erro | backend/src/modules/motoristas/motoristas.routes.ts | Sim | 200 data.success, não 204; erro FK permanece 500. | COMPROVADO · ver provas de encerramento |
| motoristas_get__api_motoristas_id_escalas | GET /api/motoristas/{id}/escalas | ADM, GESTOR_FROTA | query:page, query:limit, query:inicio, query:fim, path:id* | — | ListaEscalasMotorista | 200, 400, 401, 403, 404, 405, 500 | Erro | backend/src/modules/motoristas/motoristas.routes.ts | Sim | SCRUM-239. Ordem inicio DESC, id DESC. inicio/fim juntos filtram sobreposição com [inicio,fim). Lacuna entre registros VIGENTES é dado ausente, não folga nem disponibilidade. | COMPROVADO · ver provas de encerramento |
| motoristas_post__api_motoristas_id_escalas | POST /api/motoristas/{id}/escalas | ADM, GESTOR_FROTA | path:id* | CriarEscalaMotorista | RespostaEscalaMotorista | 201, 400, 401, 403, 404, 405, 409, 413, 415, 500 | Erro | backend/src/modules/motoristas/motoristas.routes.ts | Sim | SCRUM-239. Período [inicio,fim) EM_ESCALA/FORA_DE_ESCALA; autor e instante pelo servidor. 409 ESCALA_SOBREPOSTA. | COMPROVADO · ver provas de encerramento |
| motoristas_post__api_motoristas_id_escalas_registroId_cancelamento | POST /api/motoristas/{id}/escalas/{registroId}/cancelamento | ADM, GESTOR_FROTA | path:id*, path:registroId* | CancelarRegistroMotorista | RespostaEscalaMotorista | 200, 400, 401, 403, 404, 405, 409, 413, 415, 500 | Erro | backend/src/modules/motoristas/motoristas.routes.ts | Sim | SCRUM-239. Cancela registro VIGENTE com motivo; não apaga. 409 REGISTRO_JA_CANCELADO. | COMPROVADO · ver provas de encerramento |
| motoristas_get__api_motoristas_id_impedimentos | GET /api/motoristas/{id}/impedimentos | ADM, GESTOR_FROTA | query:page, query:limit, query:inicio, query:fim, path:id* | — | ListaImpedimentosMotorista | 200, 400, 401, 403, 404, 405, 500 | Erro | backend/src/modules/motoristas/motoristas.routes.ts | Sim | SCRUM-239. Ordem inicio DESC, id DESC. inicio/fim juntos filtram sobreposição com [inicio,fim). Lacuna entre registros VIGENTES é dado ausente, não folga nem disponibilidade. | COMPROVADO · ver provas de encerramento |
| motoristas_post__api_motoristas_id_impedimentos | POST /api/motoristas/{id}/impedimentos | ADM, GESTOR_FROTA | path:id* | CriarImpedimentoMotorista | RespostaImpedimentoMotorista | 201, 400, 401, 403, 404, 405, 409, 413, 415, 500 | Erro | backend/src/modules/motoristas/motoristas.routes.ts | Sim | SCRUM-239. FOLGA/AFASTADO, fim nulo = término não informado; sem campo clínico. 409 IMPEDIMENTO_SOBREPOSTO. | COMPROVADO · ver provas de encerramento |
| motoristas_post__api_motoristas_id_impedimentos_registroId_cancelamento | POST /api/motoristas/{id}/impedimentos/{registroId}/cancelamento | ADM, GESTOR_FROTA | path:id*, path:registroId* | CancelarRegistroMotorista | RespostaImpedimentoMotorista | 200, 400, 401, 403, 404, 405, 409, 413, 415, 500 | Erro | backend/src/modules/motoristas/motoristas.routes.ts | Sim | SCRUM-239. Cancela registro VIGENTE com motivo; não apaga. 409 REGISTRO_JA_CANCELADO. | COMPROVADO · ver provas de encerramento |
| motoristas_get__api_motoristas_id_transicoes | GET /api/motoristas/{id}/transicoes | ADM, GESTOR_FROTA | query:page, query:limit, path:id* | — | ListaTransicoesMotorista | 200, 400, 401, 403, 404, 405, 500 | Erro | backend/src/modules/motoristas/motoristas.routes.ts | Sim | SCRUM-239. Histórico append-only em versão DESC; situacao.inativo deriva da última transição. | COMPROVADO · ver provas de encerramento |
| motoristas_post__api_motoristas_id_inativacao | POST /api/motoristas/{id}/inativacao | ADM, GESTOR_FROTA | path:id* | MotivoTransicaoMotorista | RespostaTransicaoMotorista | 201, 400, 401, 403, 404, 405, 409, 413, 415, 500 | Erro | backend/src/modules/motoristas/motoristas.routes.ts | Sim | SCRUM-239. Motivo obrigatório. Não altera conta, status nem reservas existentes; novas alocações são recusadas (MOTORISTA_IMPEDIDO). 409 MOTORISTA_JA_INATIVO. | COMPROVADO · ver provas de encerramento |
| motoristas_post__api_motoristas_id_reativacao | POST /api/motoristas/{id}/reativacao | ADM, GESTOR_FROTA | path:id* | MotivoTransicaoMotorista | RespostaTransicaoMotorista | 201, 400, 401, 403, 404, 405, 409, 413, 415, 500 | Erro | backend/src/modules/motoristas/motoristas.routes.ts | Sim | SCRUM-239. Motivo obrigatório. 409 MOTORISTA_NAO_INATIVO. | COMPROVADO · ver provas de encerramento |
| abastecimentos_get__api_abastecimentos_id_comprovante | GET /api/abastecimentos/{id}/comprovante | ADM, GESTOR_FROTA | path:id* | — | ComprovanteAbastecimento | 200, 401, 403, 404, 405, 500 | Erro | backend/src/modules/abastecimentos/abastecimentos.routes.ts | Sim | Resposta binaria; identidade e identificador conferidos no modulo. | COMPROVADO · ver provas finais da SCRUM-206 |
| abastecimentos_get__api_abastecimentos_indicadores | GET /api/abastecimentos/indicadores | ADM, GESTOR_FROTA | query:veiculoId, query:inicio, query:fim | — | IndicadoresAbastecimentos | 200, 400, 401, 403, 404, 405, 500 | Erro | backend/src/modules/abastecimentos/abastecimentos.routes.ts | Sim | SCRUM-188: agregação de registros reais no período civil inclusivo, com filtro por veículo. Consumo cheio a cheio em km/L, com insuficiência explícita. | COMPROVADO · ver provas desta rodada |
| abastecimentos_get__api_abastecimentos | GET /api/abastecimentos | ADM, GESTOR_FROTA | query:veiculoId, query:inicio, query:fim, query:pagina, query:limit | — | ListaAbastecimentos | 200, 400, 401, 403, 404, 405, 500 | Erro | backend/src/modules/abastecimentos/abastecimentos.routes.ts | Sim | SCRUM-186: sem filtros preserva lista completa por id DESC; filtros reconhecidos ativam paginação por data DESC/id DESC. Período civil inclusivo. Parâmetros desconhecidos continuam ignorados. | COMPROVADO · ver provas dirigidas desta rodada |
| abastecimentos_get__api_abastecimentos_id_ | GET /api/abastecimentos/{id} | ADM, GESTOR_FROTA | path:id* | — | RespostaDetalheAbastecimento | 200, 400, 401, 403, 404, 405, 500 | Erro | backend/src/modules/abastecimentos/abastecimentos.routes.ts | Sim | SCRUM-186: detalhe persistido, sem bytes do comprovante ou autoria inferida. | COMPROVADO · ver provas dirigidas desta rodada |
| abastecimentos_get__api_veiculos_id_abastecimentos | GET /api/veiculos/{id}/abastecimentos | ADM, GESTOR_FROTA | query:veiculoId, query:inicio, query:fim, query:pagina, query:limit, path:id* | — | HistoricoAbastecimentos | 200, 400, 401, 403, 404, 405, 500 | Erro | backend/src/modules/abastecimentos/abastecimentos.routes.ts | Sim | SCRUM-186: histórico de abastecimentos por data ASC/id ASC, paginado, período civil inclusivo. Veículo inexistente retorna 404. | COMPROVADO · ver provas dirigidas desta rodada |
| abastecimentos_post__api_abastecimentos_id_comprovante | POST /api/abastecimentos/{id}/comprovante | ADM, GESTOR_FROTA | path:id* | CriarComprovante | RespostaAnexo | 201, 400, 401, 403, 404, 405, 413, 415, 500 | Erro | backend/src/modules/abastecimentos/abastecimentos.routes.ts | Sim | SCRUM-187: arquivo PDF/JPEG/PNG até 5 MiB; vínculo exclusivamente pelo caminho, infraestrutura compartilhada, auditoria e bytes atômicos. | COMPROVADO · ver provas finais da SCRUM-206 |
| abastecimentos_post__api_abastecimentos | POST /api/abastecimentos | ADM, GESTOR_FROTA | — | CriarAbastecimento | RespostaAbastecimento | 201, 400, 401, 403, 404, 405, 409, 413, 415, 500 | Erro | backend/src/modules/abastecimentos/abastecimentos.routes.ts | Sim | Controller mantém validação técnica legada: motorista/km ausentes ou nulos recebem 400, referência inexistente 404 e conflito de odômetro 409. Schema exige motorista/km e valores positivos na escala NUMERIC(10,2); calendário, limites SQL e comprovante legado são conferidos no controller. | COMPROVADO · ver provas finais da SCRUM-206 |
| anotacoes_post__api_anotacoes | POST /api/anotacoes | ADM, GESTOR_FROTA, ATENDENTE_SVO, SOLICITANTE_INTERNO, MOTORISTA | — | CriarAnotacao | RespostaAnotacao | 201, 400, 401, 403, 404, 405, 413, 415, 500 | Erro | backend/src/modules/anotacoes/anotacoes.routes.ts | Sim | RF48: texto privado de 1–2000 caracteres, vínculo único autorizado, autoria/instante do servidor e auditoria atômica. Texto simples, nunca HTML; não altera decisão/status e não tem edição/exclusão. | COMPROVADO · ver provas desta rodada |
| anotacoes_get__api_anotacoes | GET /api/anotacoes | ADM, GESTOR_FROTA, ATENDENTE_SVO, SOLICITANTE_INTERNO, MOTORISTA | query:tipoRegistro*, query:registroId*, query:page, query:limit | — | ListaAnotacoes | 200, 400, 401, 403, 404, 405, 500 | Erro | backend/src/modules/anotacoes/anotacoes.routes.ts | Sim | Somente registro autorizado, mesma matriz dos anexos; solicitante/equipe só recursos próprios. Query estrita; total e página consistentes. | COMPROVADO · ver provas desta rodada |
| anexos_post__api_anexos | POST /api/anexos | ADM, GESTOR_FROTA, ATENDENTE_SVO, SOLICITANTE_INTERNO, MOTORISTA | — | CriarAnexo | RespostaAnexo | 201, 400, 401, 403, 404, 405, 413, 415, 500 | Erro | backend/src/modules/anexos/anexos.routes.ts | Sim | Arquivo PDF/JPEG/PNG até 5 MiB, campo arquivo e vínculo tipoRegistro/registroId. RBAC e proprietário no servidor. Bytes/metadados/auditoria atômicos. Novo POST cria outro anexo imutável; sem URL pública ou chave de storage no DTO. | COMPROVADO · ver provas desta rodada |
| anexos_get__api_anexos | GET /api/anexos | ADM, GESTOR_FROTA, ATENDENTE_SVO, SOLICITANTE_INTERNO, MOTORISTA | query:tipoRegistro*, query:registroId*, query:page, query:limit | — | ListaAnexos | 200, 400, 401, 403, 404, 405, 500 | Erro | backend/src/modules/anexos/anexos.routes.ts | Sim | Metadados somente do registro autorizado; query estrita. Perfil negado:403; registro alheio/ausente:404. criadoEm DESC,id DESC. | COMPROVADO · ver provas desta rodada |
| anexos_get__api_anexos_id_ | GET /api/anexos/{id} | ADM, GESTOR_FROTA, ATENDENTE_SVO, SOLICITANTE_INTERNO, MOTORISTA | path:id* | — | ArquivoAnexo | 200, 401, 403, 404, 405, 500 | Erro | backend/src/modules/anexos/anexos.routes.ts | Sim | Download autenticado com scoping atual por registro. Bytes privados via streaming; attachment, nosniff, no-store. ID não concede acesso. | COMPROVADO · ver provas desta rodada |
| documentos_get__api_documentos_consulta | GET /api/documentos/consulta | ADM, GESTOR_FROTA | query:tipo, query:veiculoId, query:motoristaId, query:situacao, query:inicio, query:fim, query:page, query:limit | — | ListaDocumental | 200, 400, 401, 403, 405, 500 | Erro | backend/src/modules/documentos/documentos.routes.ts | Sim | SCRUM-193: consulta paginada por tipo/veículo/motorista/validade. Situação vencido/hoje/futuro pela data civil do banco, sem escolher janela RF46. Legado /api/documentos preservado. | COMPROVADO · ver provas desta rodada |
| documentos_get__api_documentos_id_ | GET /api/documentos/{id} | ADM, GESTOR_FROTA | query:tipo, path:id* | — | DetalheDocumental | 200, 400, 401, 403, 404, 405, 500 | Erro | backend/src/modules/documentos/documentos.routes.ts | Sim | Tipo padrão DOCUMENTO_VEICULO; CNH_MOTORISTA identifica cadastro existente. Versão 0 significa ausência de histórico, sem autor retroativo. | COMPROVADO · ver provas desta rodada |
| documentos_get__api_documentos_id_historico | GET /api/documentos/{id}/historico | ADM, GESTOR_FROTA | query:tipo, query:page, query:limit, path:id* | — | HistoricoDocumental | 200, 400, 401, 403, 404, 405, 500 | Erro | backend/src/modules/documentos/documentos.routes.ts | Sim | Snapshots reais append-only com autor/instante; paginação decrescente. Histórico legado vazio não é reconstruído. | COMPROVADO · ver provas desta rodada |
| documentos_patch__api_documentos_id_ | PATCH /api/documentos/{id} | ADM, GESTOR_FROTA | query:tipo, path:id* | AlterarDocumento | DetalheDocumental | 200, 400, 401, 403, 404, 405, 409, 413, 415, 500 | Erro | backend/src/modules/documentos/documentos.routes.ts | Sim | SCRUM-193: versão obrigatória e data civil válida. Lock do cadastro, histórico e auditoria atômicos; 409 versão antiga. Motorista não edita CNH. Anexo opcional deve pertencer ao mesmo documento/motorista. | COMPROVADO · ver provas finais da SCRUM-206 |
| documentos_get__api_documentos | GET /api/documentos | ADM, GESTOR_FROTA | — | — | Documentos | 200, 401, 403, 405, 500 | Erro | backend/src/modules/documentos/documentos.routes.ts | Sim | Lista combinada de documentos/CNH; datas serializadas pelo driver. | COMPROVADO · ver provas finais da SCRUM-206 |
| documentos_get__api_documentos_alertas | GET /api/documentos/alertas | ADM, GESTOR_FROTA | query:tipo, query:page, query:limit | — | AlertasDocumentais | 200, 400, 401, 403, 405, 500 | Erro | backend/src/modules/documentos/documentos.routes.ts | Sim | SCRUM-193 RF46: fases no fuso America/Maceio por mês-calendário, sete dias e dia da validade. Lista paginada com responsável mínimo e vencidos; leitura sem efeitos. | COMPROVADO · ver provas finais da SCRUM-206 |
| documentos_get__api_documentos_pendencias | GET /api/documentos/pendencias | ADM, GESTOR_FROTA | — | — | PendenciasDocumentos | 200, 401, 403, 405, 500 | Erro | backend/src/modules/documentos/documentos.routes.ts | Sim | Lista sem paginação e campos snake_case. | COMPROVADO · ver provas finais da SCRUM-206 |
| documentos_post__api_documentos | POST /api/documentos | ADM, GESTOR_FROTA | — | CriarDocumento | RespostaDocumento | 201, 400, 401, 403, 405, 413, 415, 500 | Erro | backend/src/modules/documentos/documentos.routes.ts | Sim | JSON ou multipart com arquivo; assinatura e limites no validador atual; metadados de arquivo só no cadastro. | COMPROVADO · ver provas finais da SCRUM-206 |
| manutencoes_get__api_manutencoes | GET /api/manutencoes | ADM, GESTOR_FROTA | query:page, query:limit, query:tipo, query:status, query:inicio, query:fim, query:q, query:veiculoId | — | ListaManutencoes | 200, 400, 401, 403, 405, 500 | Erro | backend/src/modules/manutencoes/manutencoes.routes.ts | Sim | Lista paginada por entrada civil inclusiva em America/Maceio. Busca literal por placa, descrição e prestador. | COMPROVADO · ver provas de encerramento |
| manutencoes_post__api_manutencoes | POST /api/manutencoes | ADM, GESTOR_FROTA | — | CadastroManutencao | RespostaManutencao | 201, 400, 401, 403, 404, 405, 409, 413, 415, 500 | Erro | backend/src/modules/manutencoes/manutencoes.routes.ts | Sim | Conflitos de disponibilidade retornam 409 e preservam compromissos existentes. | COMPROVADO · ver provas finais da SCRUM-206 |
| manutencoes_get__api_manutencoes_indicadores | GET /api/manutencoes/indicadores | ADM, GESTOR_FROTA | query:inicio, query:fim, query:veiculoId, query:tipo | — | IndicadoresManutencao | 200, 400, 401, 403, 404, 405, 500 | Erro | backend/src/modules/manutencoes/manutencoes.routes.ts | Sim | Estoque atual e alertas independem do período. Concluídas por conclusão efetiva, custo de não canceladas por entrada planejada. Fuso America/Maceio. | COMPROVADO · ver provas de encerramento |
| manutencoes_get__api_manutencoes_id_ | GET /api/manutencoes/{id} | ADM, GESTOR_FROTA | path:id* | — | RespostaManutencao | 200, 400, 401, 403, 404, 405, 500 | Erro | backend/src/modules/manutencoes/manutencoes.routes.ts | Sim | Detalhe sem autoria, com versão opaca de precisão de microssegundos. | COMPROVADO · ver provas de encerramento |
| manutencoes_patch__api_manutencoes_id_ | PATCH /api/manutencoes/{id} | ADM, GESTOR_FROTA | path:id*, header:If-Match* | EditarManutencao | RespostaManutencao | 200, 400, 401, 403, 404, 405, 409, 413, 415, 500 | Erro | backend/src/modules/manutencoes/manutencoes.routes.ts | Sim | Conflitos de disponibilidade retornam 409 e preservam compromissos existentes. | COMPROVADO · ver provas finais da SCRUM-206 |
| manutencoes_patch__api_manutencoes_id_status | PATCH /api/manutencoes/{id}/status | ADM, GESTOR_FROTA | path:id*, header:If-Match* | TransicaoManutencao | RespostaManutencao | 200, 400, 401, 403, 404, 405, 409, 413, 415, 500 | Erro | backend/src/modules/manutencoes/manutencoes.routes.ts | Sim | Conflitos de disponibilidade retornam 409 e preservam compromissos existentes. | COMPROVADO · ver provas finais da SCRUM-206 |
| manutencoes_get__api_veiculos_id_manutencoes | GET /api/veiculos/{id}/manutencoes | ADM, GESTOR_FROTA | query:page, query:limit, query:tipo, query:status, query:inicio, query:fim, query:q, path:id* | — | ListaManutencoes | 200, 400, 401, 403, 404, 405, 500 | Erro | backend/src/modules/manutencoes/manutencoes.routes.ts | Sim | Ocorrências por veículo. Veículo inexistente retorna 404. | COMPROVADO · ver provas de encerramento |
| manutencoes_get__api_manutencoes_id_historico | GET /api/manutencoes/{id}/historico | ADM, GESTOR_FROTA | query:page, query:limit, path:id* | — | HistoricoManutencao | 200, 400, 401, 403, 404, 405, 500 | Erro | backend/src/modules/manutencoes/manutencoes.routes.ts | Sim | Eventos persistidos em ordem decrescente por data e ID. | COMPROVADO · ver provas de encerramento |

## RBAC — esperado → observado

| Operação | Sem sessão | ADM | GESTOR_FROTA | SOLICITANTE_INTERNO | MOTORISTA | ATENDENTE_SVO | Alcance e lacuna |
| --- | --- | --- | --- | --- | --- | --- | --- |
| viagens_post__api_viagens | 401 | permitido | permitido | 403 | 403 | 403 | PENDENTE no recorte HTTP; ver suíte específica |
| viagens_get__api_viagens_pendentes_validacao | 401 → 401 | permitido → 200 | permitido → 200 | 403 → 403 | 403 → 403 | 403 → 403 | HTTP GET; ID inexistente quando aplicável. Posse própria/alheia pendente neste recorte. |
| viagens_patch__api_viagens_id_encerrar | 401 | 403 | 403 | 403 | permitido | 403 | PENDENTE no recorte HTTP; ver suíte específica |
| viagens_get__api_viagens_id_evidencias | 401 → 401 | permitido → 404 | permitido → 404 | 403 → 403 | permitido → 404 | 403 → 403 | HTTP GET; ID inexistente quando aplicável. Posse própria/alheia pendente neste recorte. |
| viagens_get__api_viagens_evidencias_id_ | 401 → 401 | permitido → 404 | permitido → 404 | 403 → 403 | permitido → 404 | 403 → 403 | HTTP GET; ID inexistente quando aplicável. Posse própria/alheia pendente neste recorte. |
| viagens_get__api_viagens | 401 → 401 | permitido → 200 | permitido → 200 | 403 → 403 | 403 → 403 | 403 → 403 | HTTP GET; ID inexistente quando aplicável. Posse própria/alheia pendente neste recorte. |
| viagens_get__api_viagens_id_ | 401 → 401 | permitido → 404 | permitido → 404 | 403 → 403 | permitido → 404 | 403 → 403 | HTTP GET; ID inexistente quando aplicável. Posse própria/alheia pendente neste recorte. |
| viagens_get__api_viagens_id_historico | 401 → 401 | permitido → 404 | permitido → 404 | 403 → 403 | permitido → 404 | 403 → 403 | HTTP GET; ID inexistente quando aplicável. Posse própria/alheia pendente neste recorte. |
| viagens_patch__api_viagens_id_corrigir_quilometragem | 401 | permitido | permitido | 403 | 403 | 403 | PENDENTE no recorte HTTP; ver suíte específica |
| viagens_get__api_viagens_id_correcoes | 401 → 401 | permitido → 404 | permitido → 404 | 403 → 403 | 403 → 403 | 403 → 403 | HTTP GET; ID inexistente quando aplicável. Posse própria/alheia pendente neste recorte. |
| viagens_patch__api_viagens_id_validar | 401 | permitido | permitido | 403 | 403 | 403 | PENDENTE no recorte HTTP; ver suíte específica |
| viagens_patch__api_viagens_id_iniciar | 401 | 403 | 403 | 403 | permitido | 403 | PENDENTE no recorte HTTP; ver suíte específica |
| viagens_patch__api_viagens_id_concluir | 401 | 403 | 403 | 403 | permitido | 403 | PENDENTE no recorte HTTP; ver suíte específica |
| viagens_get__api_viagens_minhas | 401 → 401 | 403 → 403 | 403 → 403 | 403 → 403 | permitido → 200 | 403 → 403 | HTTP GET; ID inexistente quando aplicável. Posse própria/alheia pendente neste recorte. |
| notificacoes_get__api_motorista_notificacoes | 401 → 401 | 403 → 403 | 403 → 403 | 403 → 403 | permitido → 200 | 403 → 403 | HTTP GET; ID inexistente quando aplicável. Posse própria/alheia pendente neste recorte. |
| notificacoes_patch__api_motorista_notificacoes_id_lida | 401 | 403 | 403 | 403 | permitido | 403 | PENDENTE no recorte HTTP; ver suíte específica |
| relatorios_get__api_relatorios | 401 → 401 | permitido → 400 | permitido → 400 | 403 → 403 | 403 → 403 | 403 → 403 | HTTP GET; ID inexistente quando aplicável. Posse própria/alheia pendente neste recorte. |
| relatorios_get__api_relatorios_recursos | 401 → 401 | permitido → 200 | permitido → 200 | 403 → 403 | 403 → 403 | 403 → 403 | HTTP GET; ID inexistente quando aplicável. Posse própria/alheia pendente neste recorte. |
| relatorios_get__api_svo_relatorios | 401 → 401 | 403 → 403 | 403 → 403 | 403 → 403 | 403 → 403 | permitido → 400 | HTTP GET; ID inexistente quando aplicável. Posse própria/alheia pendente neste recorte. |
| relatorios_get__api_svo_relatorios_recursos | 401 → 401 | 403 → 403 | 403 → 403 | 403 → 403 | 403 → 403 | permitido → 200 | HTTP GET; ID inexistente quando aplicável. Posse própria/alheia pendente neste recorte. |
| notificacoes_get__api_notificacoes | 401 → 401 | permitido → 200 | permitido → 200 | permitido → 200 | permitido → 200 | permitido → 200 | HTTP GET; ID inexistente quando aplicável. Posse própria/alheia pendente neste recorte. |
| notificacoes_post__api_notificacoes_ler_todas | 401 | permitido | permitido | permitido | permitido | permitido | PENDENTE no recorte HTTP; ver suíte específica |
| notificacoes_post__api_notificacoes_id_ler | 401 | permitido | permitido | permitido | permitido | permitido | PENDENTE no recorte HTTP; ver suíte específica |
| notificacoes_post__api_notificacoes_sincronizar | 401 | permitido | permitido | permitido | permitido | permitido | PENDENTE no recorte HTTP; ver suíte específica |
| solicitacoes_get__api_solicitacoes_viagem_id_ | 401 → 401 | permitido → 404 | permitido → 404 | permitido → 404 | 403 → 403 | 403 → 403 | HTTP GET; ID inexistente quando aplicável. Posse própria/alheia pendente neste recorte. |
| solicitacoes_get__api_solicitacoes_viagem_id_historico | 401 → 401 | permitido → 404 | permitido → 404 | permitido → 404 | 403 → 403 | 403 → 403 | HTTP GET; ID inexistente quando aplicável. Posse própria/alheia pendente neste recorte. |
| solicitacoes_get__api_solicitacoes_viagem_agenda | 401 → 401 | permitido → 400 | permitido → 400 | 403 → 403 | 403 → 403 | 403 → 403 | HTTP GET; ID inexistente quando aplicável. Posse própria/alheia pendente neste recorte. |
| solicitacoes_get__api_solicitacoes_viagem_disponibilidade | 401 → 401 | permitido → 400 | permitido → 400 | 403 → 403 | 403 → 403 | 403 → 403 | HTTP GET; ID inexistente quando aplicável. Posse própria/alheia pendente neste recorte. |
| solicitacoes_post__api_solicitacoes_viagem_id_reagendar | 401 | permitido | permitido | 403 | 403 | 403 | PENDENTE no recorte HTTP; ver suíte específica |
| solicitacoes_patch__api_solicitacoes_viagem_id_ | 401 | permitido | permitido | 403 | 403 | 403 | PENDENTE no recorte HTTP; ver suíte específica |
| solicitacoes_post__api_solicitacoes_viagem_id_agendar | 401 | permitido | permitido | 403 | 403 | 403 | PENDENTE no recorte HTTP; ver suíte específica |
| solicitacoes_post__api_solicitacoes_viagem_id_aprovar | 401 | permitido | permitido | 403 | 403 | 403 | PENDENTE no recorte HTTP; ver suíte específica |
| solicitacoes_post__api_solicitacoes_viagem_id_rejeitar | 401 | permitido | permitido | 403 | 403 | 403 | PENDENTE no recorte HTTP; ver suíte específica |
| solicitacoes_post__api_solicitacoes_viagem | 401 | permitido | permitido | permitido | 403 | 403 | PENDENTE no recorte HTTP; ver suíte específica |
| solicitacoes_get__api_solicitacoes_viagem | 401 → 401 | permitido → 200 | permitido → 200 | permitido → 200 | 403 → 403 | 403 → 403 | HTTP GET; ID inexistente quando aplicável. Posse própria/alheia pendente neste recorte. |
| auth_post__api_auth_login | Pública | — | — | — | — | — | PENDENTE no recorte HTTP; ver suíte específica |
| auth_get__api_auth_sessao | 401 → 401 | permitido → 200 | permitido → 200 | permitido → 200 | permitido → 200 | permitido → 200 | HTTP GET; ID inexistente quando aplicável. Posse própria/alheia pendente neste recorte. |
| usuarios_get__api_admin_usuarios | 401 → 401 | permitido → 200 | 403 → 403 | 403 → 403 | 403 → 403 | 403 → 403 | HTTP GET; ID inexistente quando aplicável. Posse própria/alheia pendente neste recorte. |
| usuarios_post__api_admin_usuarios | 401 | permitido | 403 | 403 | 403 | 403 | PENDENTE no recorte HTTP; ver suíte específica |
| usuarios_put__api_admin_usuarios_id_ | 401 | permitido | 403 | 403 | 403 | 403 | PENDENTE no recorte HTTP; ver suíte específica |
| usuarios_patch__api_admin_usuarios_id_status | 401 | permitido | 403 | 403 | 403 | 403 | PENDENTE no recorte HTTP; ver suíte específica |
| auditoria_get__api_admin_auditoria_logs | 401 → 401 | permitido → 200 | 403 → 403 | 403 → 403 | 403 → 403 | 403 → 403 | HTTP GET; ID inexistente quando aplicável. Posse própria/alheia pendente neste recorte. |
| dashboard_get__api_dashboard | 401 → 401 | permitido → 200 | permitido → 200 | 403 → 403 | 403 → 403 | permitido → 200 | HTTP GET; ID inexistente quando aplicável. Posse própria/alheia pendente neste recorte. |
| dashboard_get__api_dashboard_graficos | 401 → 401 | permitido → 200 | permitido → 200 | 403 → 403 | 403 → 403 | 403 → 403 | HTTP GET; ID inexistente quando aplicável. Posse própria/alheia pendente neste recorte. |
| dashboard_get__api_dashboard_pendencias | 401 → 401 | permitido → 200 | permitido → 200 | 403 → 403 | 403 → 403 | 403 → 403 | HTTP GET; ID inexistente quando aplicável. Posse própria/alheia pendente neste recorte. |
| dashboard_get__api_dashboard_gestor | 401 → 401 | permitido → 200 | permitido → 200 | 403 → 403 | 403 → 403 | 403 → 403 | HTTP GET; ID inexistente quando aplicável. Posse própria/alheia pendente neste recorte. |
| svo_get__api_svo_recursos_disponiveis | 401 → 401 | 403 → 403 | 403 → 403 | 403 → 403 | 403 → 401 | permitido → 401 | HTTP GET; ID inexistente quando aplicável. Posse própria/alheia pendente neste recorte. |
| svo_get__api_svo_veiculos_id_ocupacao | 401 → 401 | 403 → 403 | 403 → 403 | 403 → 403 | 403 → 401 | permitido → 401 | HTTP GET; ID inexistente quando aplicável. Posse própria/alheia pendente neste recorte. |
| svo_get__api_svo_ordens_coleta_minhas | 401 → 401 | 403 → 403 | 403 → 403 | 403 → 403 | permitido → 401 | 403 → 401 | HTTP GET; ID inexistente quando aplicável. Posse própria/alheia pendente neste recorte. |
| svo_get__api_svo_ordens_coleta_minhas_id_ | 401 → 401 | 403 → 403 | 403 → 403 | 403 → 403 | permitido → 401 | 403 → 401 | HTTP GET; ID inexistente quando aplicável. Posse própria/alheia pendente neste recorte. |
| svo_patch__api_svo_ordens_coleta_id_iniciar | 401 | 403 | 403 | 403 | permitido | 403 | PENDENTE no recorte HTTP; ver suíte específica |
| svo_patch__api_svo_ordens_coleta_id_etapa | 401 | 403 | 403 | 403 | permitido | 403 | PENDENTE no recorte HTTP; ver suíte específica |
| svo_patch__api_svo_ordens_coleta_id_concluir | 401 | 403 | 403 | 403 | permitido | 403 | PENDENTE no recorte HTTP; ver suíte específica |
| svo_patch__api_svo_ordens_coleta_id_cancelar | 401 | 403 | 403 | 403 | 403 | permitido | PENDENTE no recorte HTTP; ver suíte específica |
| svo_get__api_svo_ordens_coleta | 401 → 401 | 403 → 403 | 403 → 403 | 403 → 403 | 403 → 401 | permitido → 401 | HTTP GET; ID inexistente quando aplicável. Posse própria/alheia pendente neste recorte. |
| svo_get__api_svo_solicitacoes | 401 → 401 | 403 → 403 | 403 → 403 | 403 → 403 | 403 → 401 | permitido → 401 | HTTP GET; ID inexistente quando aplicável. Posse própria/alheia pendente neste recorte. |
| svo_post__api_svo_solicitacoes | 401 | 403 | 403 | 403 | 403 | permitido | PENDENTE no recorte HTTP; ver suíte específica |
| svo_patch__api_svo_solicitacoes_id_triagem | 401 | 403 | 403 | 403 | 403 | permitido | PENDENTE no recorte HTTP; ver suíte específica |
| svo_post__api_svo_solicitacoes_id_triagem | 401 | 403 | 403 | 403 | 403 | permitido | PENDENTE no recorte HTTP; ver suíte específica |
| svo_patch__api_svo_ordens_coleta_id_despachar | 401 | 403 | 403 | 403 | 403 | permitido | PENDENTE no recorte HTTP; ver suíte específica |
| svo_get__api_svo_acompanhamento | 401 → 401 | permitido → 200 | permitido → 200 | 403 → 403 | 403 → 403 | 403 → 403 | HTTP GET; ID inexistente quando aplicável. Posse própria/alheia pendente neste recorte. |
| svo_get__api_svo_solicitacoes_paginadas | 401 → 401 | 403 → 403 | 403 → 403 | 403 → 403 | 403 → 401 | permitido → 401 | HTTP GET; ID inexistente quando aplicável. Posse própria/alheia pendente neste recorte. |
| svo_get__api_svo_solicitacoes_id_ | 401 → 401 | 403 → 403 | 403 → 403 | 403 → 403 | 403 → 401 | permitido → 401 | HTTP GET; ID inexistente quando aplicável. Posse própria/alheia pendente neste recorte. |
| svo_get__api_svo_solicitacoes_id_historico | 401 → 401 | 403 → 403 | 403 → 403 | 403 → 403 | 403 → 401 | permitido → 401 | HTTP GET; ID inexistente quando aplicável. Posse própria/alheia pendente neste recorte. |
| svo_get__api_svo_ordens_coleta_paginadas | 401 → 401 | 403 → 403 | 403 → 403 | 403 → 403 | 403 → 401 | permitido → 401 | HTTP GET; ID inexistente quando aplicável. Posse própria/alheia pendente neste recorte. |
| svo_get__api_svo_ordens_coleta_id_ | 401 → 401 | 403 → 403 | 403 → 403 | 403 → 403 | 403 → 401 | permitido → 401 | HTTP GET; ID inexistente quando aplicável. Posse própria/alheia pendente neste recorte. |
| svo_get__api_svo_ordens_coleta_id_historico | 401 → 401 | 403 → 403 | 403 → 403 | 403 → 403 | 403 → 401 | permitido → 401 | HTTP GET; ID inexistente quando aplicável. Posse própria/alheia pendente neste recorte. |
| svo_get__api_svo_dashboard | 401 → 401 | 403 → 403 | 403 → 403 | 403 → 403 | 403 → 401 | permitido → 401 | HTTP GET; ID inexistente quando aplicável. Posse própria/alheia pendente neste recorte. |
| svo_get__api_svo_dashboard_filas | 401 → 401 | 403 → 403 | 403 → 403 | 403 → 403 | 403 → 401 | permitido → 401 | HTTP GET; ID inexistente quando aplicável. Posse própria/alheia pendente neste recorte. |
| svo_get__api_svo_dashboard_atividades | 401 → 401 | 403 → 403 | 403 → 403 | 403 → 403 | 403 → 401 | permitido → 401 | HTTP GET; ID inexistente quando aplicável. Posse própria/alheia pendente neste recorte. |
| veiculos_get__api_veiculos_id_foto | 401 → 401 | permitido → 404 | permitido → 404 | 403 → 403 | 403 → 403 | permitido → 404 | HTTP GET; ID inexistente quando aplicável. Posse própria/alheia pendente neste recorte. |
| veiculos_put__api_veiculos_id_foto | 401 | permitido | permitido | 403 | 403 | 403 | PENDENTE no recorte HTTP; ver suíte específica |
| veiculos_get__api_veiculos | 401 → 401 | permitido → 200 | permitido → 200 | 403 → 403 | 403 → 403 | permitido → 200 | HTTP GET; ID inexistente quando aplicável. Posse própria/alheia pendente neste recorte. |
| veiculos_post__api_veiculos | 401 | permitido | permitido | 403 | 403 | 403 | PENDENTE no recorte HTTP; ver suíte específica |
| veiculos_put__api_veiculos_id_ | 401 | permitido | permitido | 403 | 403 | 403 | PENDENTE no recorte HTTP; ver suíte específica |
| veiculos_patch__api_veiculos_id_ | 401 | permitido | permitido | 403 | 403 | 403 | PENDENTE no recorte HTTP; ver suíte específica |
| veiculos_delete__api_veiculos_id_ | 401 | permitido | permitido | 403 | 403 | 403 | PENDENTE no recorte HTTP; ver suíte específica |
| motoristas_get__api_motoristas | 401 → 401 | permitido → 200 | permitido → 200 | 403 → 403 | 403 → 403 | permitido → 200 | HTTP GET; ID inexistente quando aplicável. Posse própria/alheia pendente neste recorte. |
| motoristas_post__api_motoristas | 401 | permitido | permitido | 403 | 403 | 403 | PENDENTE no recorte HTTP; ver suíte específica |
| motoristas_put__api_motoristas_id_ | 401 | permitido | permitido | 403 | 403 | 403 | PENDENTE no recorte HTTP; ver suíte específica |
| motoristas_patch__api_motoristas_id_ | 401 | permitido | permitido | 403 | 403 | 403 | PENDENTE no recorte HTTP; ver suíte específica |
| motoristas_delete__api_motoristas_id_ | 401 | permitido | permitido | 403 | 403 | 403 | PENDENTE no recorte HTTP; ver suíte específica |
| motoristas_get__api_motoristas_id_escalas | 401 → 401 | permitido → 404 | permitido → 404 | 403 → 403 | 403 → 403 | 403 → 403 | HTTP GET; ID inexistente quando aplicável. Posse própria/alheia pendente neste recorte. |
| motoristas_post__api_motoristas_id_escalas | 401 | permitido | permitido | 403 | 403 | 403 | PENDENTE no recorte HTTP; ver suíte específica |
| motoristas_post__api_motoristas_id_escalas_registroId_cancelamento | 401 | permitido | permitido | 403 | 403 | 403 | PENDENTE no recorte HTTP; ver suíte específica |
| motoristas_get__api_motoristas_id_impedimentos | 401 → 401 | permitido → 404 | permitido → 404 | 403 → 403 | 403 → 403 | 403 → 403 | HTTP GET; ID inexistente quando aplicável. Posse própria/alheia pendente neste recorte. |
| motoristas_post__api_motoristas_id_impedimentos | 401 | permitido | permitido | 403 | 403 | 403 | PENDENTE no recorte HTTP; ver suíte específica |
| motoristas_post__api_motoristas_id_impedimentos_registroId_cancelamento | 401 | permitido | permitido | 403 | 403 | 403 | PENDENTE no recorte HTTP; ver suíte específica |
| motoristas_get__api_motoristas_id_transicoes | 401 → 401 | permitido → 404 | permitido → 404 | 403 → 403 | 403 → 403 | 403 → 403 | HTTP GET; ID inexistente quando aplicável. Posse própria/alheia pendente neste recorte. |
| motoristas_post__api_motoristas_id_inativacao | 401 | permitido | permitido | 403 | 403 | 403 | PENDENTE no recorte HTTP; ver suíte específica |
| motoristas_post__api_motoristas_id_reativacao | 401 | permitido | permitido | 403 | 403 | 403 | PENDENTE no recorte HTTP; ver suíte específica |
| abastecimentos_get__api_abastecimentos_id_comprovante | 401 → 401 | permitido → 404 | permitido → 404 | 403 → 403 | 403 → 403 | 403 → 403 | HTTP GET; ID inexistente quando aplicável. Posse própria/alheia pendente neste recorte. |
| abastecimentos_get__api_abastecimentos_indicadores | 401 → 401 | permitido → 200 | permitido → 200 | 403 → 403 | 403 → 403 | 403 → 403 | HTTP GET; ID inexistente quando aplicável. Posse própria/alheia pendente neste recorte. |
| abastecimentos_get__api_abastecimentos | 401 → 401 | permitido → 200 | permitido → 200 | 403 → 403 | 403 → 403 | 403 → 403 | HTTP GET; ID inexistente quando aplicável. Posse própria/alheia pendente neste recorte. |
| abastecimentos_get__api_abastecimentos_id_ | 401 → 401 | permitido → 404 | permitido → 404 | 403 → 403 | 403 → 403 | 403 → 403 | HTTP GET; ID inexistente quando aplicável. Posse própria/alheia pendente neste recorte. |
| abastecimentos_get__api_veiculos_id_abastecimentos | 401 → 401 | permitido → 404 | permitido → 404 | 403 → 403 | 403 → 403 | 403 → 403 | HTTP GET; ID inexistente quando aplicável. Posse própria/alheia pendente neste recorte. |
| abastecimentos_post__api_abastecimentos_id_comprovante | 401 | permitido | permitido | 403 | 403 | 403 | PENDENTE no recorte HTTP; ver suíte específica |
| abastecimentos_post__api_abastecimentos | 401 | permitido | permitido | 403 | 403 | 403 | PENDENTE no recorte HTTP; ver suíte específica |
| anotacoes_post__api_anotacoes | 401 | permitido | permitido | permitido | permitido | permitido | PENDENTE no recorte HTTP; ver suíte específica |
| anotacoes_get__api_anotacoes | 401 → 401 | permitido → 400 | permitido → 400 | permitido → 400 | permitido → 400 | permitido → 400 | HTTP GET; ID inexistente quando aplicável. Posse própria/alheia pendente neste recorte. |
| anexos_post__api_anexos | 401 | permitido | permitido | permitido | permitido | permitido | PENDENTE no recorte HTTP; ver suíte específica |
| anexos_get__api_anexos | 401 → 401 | permitido → 400 | permitido → 400 | permitido → 400 | permitido → 400 | permitido → 400 | HTTP GET; ID inexistente quando aplicável. Posse própria/alheia pendente neste recorte. |
| anexos_get__api_anexos_id_ | 401 → 401 | permitido → 404 | permitido → 404 | permitido → 404 | permitido → 404 | permitido → 404 | HTTP GET; ID inexistente quando aplicável. Posse própria/alheia pendente neste recorte. |
| documentos_get__api_documentos_consulta | 401 → 401 | permitido → 200 | permitido → 200 | 403 → 403 | 403 → 403 | 403 → 403 | HTTP GET; ID inexistente quando aplicável. Posse própria/alheia pendente neste recorte. |
| documentos_get__api_documentos_id_ | 401 → 401 | permitido → 404 | permitido → 404 | 403 → 403 | 403 → 403 | 403 → 403 | HTTP GET; ID inexistente quando aplicável. Posse própria/alheia pendente neste recorte. |
| documentos_get__api_documentos_id_historico | 401 → 401 | permitido → 404 | permitido → 404 | 403 → 403 | 403 → 403 | 403 → 403 | HTTP GET; ID inexistente quando aplicável. Posse própria/alheia pendente neste recorte. |
| documentos_patch__api_documentos_id_ | 401 | permitido | permitido | 403 | 403 | 403 | PENDENTE no recorte HTTP; ver suíte específica |
| documentos_get__api_documentos | 401 → 401 | permitido → 200 | permitido → 200 | 403 → 403 | 403 → 403 | 403 → 403 | HTTP GET; ID inexistente quando aplicável. Posse própria/alheia pendente neste recorte. |
| documentos_get__api_documentos_alertas | 401 → 401 | permitido → 200 | permitido → 200 | 403 → 403 | 403 → 403 | 403 → 403 | HTTP GET; ID inexistente quando aplicável. Posse própria/alheia pendente neste recorte. |
| documentos_get__api_documentos_pendencias | 401 → 401 | permitido → 200 | permitido → 200 | 403 → 403 | 403 → 403 | 403 → 403 | HTTP GET; ID inexistente quando aplicável. Posse própria/alheia pendente neste recorte. |
| documentos_post__api_documentos | 401 | permitido | permitido | 403 | 403 | 403 | PENDENTE no recorte HTTP; ver suíte específica |
| manutencoes_get__api_manutencoes | 401 → 401 | permitido → 200 | permitido → 200 | 403 → 403 | 403 → 403 | 403 → 403 | HTTP GET; ID inexistente quando aplicável. Posse própria/alheia pendente neste recorte. |
| manutencoes_post__api_manutencoes | 401 | permitido | permitido | 403 | 403 | 403 | PENDENTE no recorte HTTP; ver suíte específica |
| manutencoes_get__api_manutencoes_indicadores | 401 → 401 | permitido → 200 | permitido → 200 | 403 → 403 | 403 → 403 | 403 → 403 | HTTP GET; ID inexistente quando aplicável. Posse própria/alheia pendente neste recorte. |
| manutencoes_get__api_manutencoes_id_ | 401 → 401 | permitido → 404 | permitido → 404 | 403 → 403 | 403 → 403 | 403 → 403 | HTTP GET; ID inexistente quando aplicável. Posse própria/alheia pendente neste recorte. |
| manutencoes_patch__api_manutencoes_id_ | 401 | permitido | permitido | 403 | 403 | 403 | PENDENTE no recorte HTTP; ver suíte específica |
| manutencoes_patch__api_manutencoes_id_status | 401 | permitido | permitido | 403 | 403 | 403 | PENDENTE no recorte HTTP; ver suíte específica |
| manutencoes_get__api_veiculos_id_manutencoes | 401 → 401 | permitido → 404 | permitido → 404 | 403 → 403 | 403 → 403 | 403 → 403 | HTTP GET; ID inexistente quando aplicável. Posse própria/alheia pendente neste recorte. |
| manutencoes_get__api_manutencoes_id_historico | 401 → 401 | permitido → 404 | permitido → 404 | 403 → 403 | 403 → 403 | 403 → 403 | HTTP GET; ID inexistente quando aplicável. Posse própria/alheia pendente neste recorte. |

## Retornos diferentes da expectativa inicial na triagem

- svo_get__api_svo_recursos_disponiveis: MOTORISTA -> 401
- svo_get__api_svo_veiculos_id_ocupacao: MOTORISTA -> 401
- svo_get__api_svo_ordens_coleta_minhas: ATENDENTE_SVO -> 401
- svo_get__api_svo_ordens_coleta_minhas_id_: ATENDENTE_SVO -> 401
- svo_get__api_svo_ordens_coleta: MOTORISTA -> 401
- svo_get__api_svo_solicitacoes: MOTORISTA -> 401
- svo_get__api_svo_solicitacoes_paginadas: MOTORISTA -> 401
- svo_get__api_svo_solicitacoes_id_: MOTORISTA -> 401
- svo_get__api_svo_solicitacoes_id_historico: MOTORISTA -> 401
- svo_get__api_svo_ordens_coleta_paginadas: MOTORISTA -> 401
- svo_get__api_svo_ordens_coleta_id_: MOTORISTA -> 401
- svo_get__api_svo_ordens_coleta_id_historico: MOTORISTA -> 401
- svo_get__api_svo_dashboard: MOTORISTA -> 401
- svo_get__api_svo_dashboard_filas: MOTORISTA -> 401
- svo_get__api_svo_dashboard_atividades: MOTORISTA -> 401

## Evidência e pendências

- Provas de posse, DTO, comandos de escrita, aliases e cobertura de erros por operação exigem cenários com fixtures específicas. Para a propriedade, somente o contrato do recurso decide se o resultado → 403 ou 404.
- A execução desta matriz não substitui os testes de contrato e de integração. Os testes de sessão, anexos, erros HTTP e observabilidade estão em backend/tests/security, backend/tests/contract e backend/tests/integration.

### Interpretação dos 401 do SVO

Os 15 desvios acima usam fixtures com ID negativo. O handler SVO autentica a
sessão, admite Motorista ou Atendente na entrada e exige ID positivo antes da
autorização específica da rota. Assim o 401 observado é da guarda de identidade,
e a matriz com IDs negativos não estabelece o resultado por perfil operacional.
As fixtures positivas de `backend/tests/integration/svo-operacional.fixture.ts`
foram usadas na rechecagem abaixo. Os 15 casos retornaram 403 com a identidade válida. A suíte operacional passou 4/4 e inclui ordens próprias e alheias.

## Roteiro manual local — SCRUM-206

Inicie a API apenas pelo bootstrap oficial de teste, com
`FSPH_TEST_PROFILE=s11-backend`. Use a variável local `base` com o endereço
loopback http://127.0.0.1:5173 encaminhado pelo bootstrap oficial. Use `Accept: application/json` em consultas,
`Content-Type: application/json` em corpos JSON, e
`Authorization: Bearer {{jwt}}` quando a linha pedir sessão. Guarde o JWT
somente na sessão local da ferramenta. Defina `emailFixture` e `senhaFixture`
com as fixtures sintéticas autorizadas. Descarte os tokens ao encerrar.

| Cenário | Requisição e conteúdo | Identidade | HTTP esperado | Conferência de persistência |
| --- | --- | --- | --- | --- |
| Login de fixture ativa | POST {{base}}/api/auth/login, JSON {"email":"{{emailFixture}}","senha":"{{senhaFixture}}"} | Sem JWT | 200, token e usuário, sem hash | Cadastro inalterado |
| Login com corpo inválido | POST {{base}}/api/auth/login, JSON {} | Sem JWT | 400, envelope de erro | Nenhum usuário ou sessão persistida |
| Mídia incompatível | POST {{base}}/api/auth/login, Content-Type text/plain, corpo {} | Sem JWT | 415 | Sem alterações |
| Corpo excessivo | POST {{base}}/api/auth/login, arquivo JSON sintético acima do limite do handler | Sem JWT | 413 | Sem alterações |
| Sessão ausente | GET {{base}}/api/auth/sessao | Sem JWT | 401 | Sem alterações |
| Sessão efetiva | GET {{base}}/api/auth/sessao | JWT da fixture ativa | 200, perfil atual e sem hash | Sem alterações |
| Sessão após inativação | GET {{base}}/api/auth/sessao | JWT emitido antes de inativar fixture descartável | 401 | Apenas a inativação de preparação prevista |
| Perfil indevido | GET {{base}}/api/abastecimentos/indicadores | Solicitante, Motorista ou Atendente SVO | 403 | Sem alterações |
| Perfil permitido | GET {{base}}/api/abastecimentos/indicadores?inicio=2026-01-15&fim=2026-01-15 | ADM ou Gestor | 200, DTO do recorte | Sem alterações |
| Recurso inexistente | GET {{base}}/api/abastecimentos/indicadores?veiculoId=2147483647 | ADM ou Gestor | 404, após confirmar ausência do ID | Sem alterações |
| Data invertida | GET {{base}}/api/abastecimentos/indicadores?inicio=2026-01-16&fim=2026-01-15 | ADM ou Gestor | 400 | Sem alterações |
| Método não permitido | DELETE {{base}}/api/auth/sessao | Sem JWT | 405, Allow: GET e X-Request-Id | Sem alterações |
| Caixa própria | GET {{base}}/api/notificacoes?page=1&limit=20&filtro=todas | Fixture autenticada | 200, somente a caixa do titular | Sem alterações |
| Ordem própria ou alheia | GET {{base}}/api/svo/ordens-coleta/minhas/{{ordemId}} | Motorista de fixture SVO com ID positivo | 200 para própria; 404 para alheia | Ordem e histórico inalterados |
| Download privado | GET {{base}}/api/abastecimentos/{{abastecimentoId}}/comprovante | ADM/Gestor autorizado e perfil externo em requisições separadas | 200 para comprovante acessível; 403 para perfil externo | Comprovante inalterado |
| Concorrência otimista | PATCH {{base}}/api/manutencoes/{{manutencaoId}}, If-Match com ETag anterior, JSON {"custo":"1.00"} | ADM ou Gestor | 409 VERSAO_DESATUALIZADA | Custo, auditoria e histórico sem novo registro |
| Falha técnica controlada | Reusar a fixture de falha em backend/tests/integration/http-errors.test.ts | Conforme fixture | 500 genérico, ID correlacionável e serviço saudável na requisição seguinte | Conferir pós-estado conforme fixture |
| Limite de tentativas | Reusar limite baixo no processo isolado e POST {{base}}/api/auth/login com fixture de credencial inválida | Sem JWT | 429 ao atingir o limite, Retry-After | Sem alterações |

A preparação de ID próprio/alheio, mudança de perfil, inativação ou ETag anterior
exige os registros descartáveis do teste correspondente. Este roteiro cobre
exemplos operacionais. A cobertura manual por operação e os casos de segurança
transversal restantes continuam pendentes.

## Rechecagem SVO com identidades positivas

| GET | Perfil indevido | Esperado | Observado |
| --- | --- | --- | --- |
| /api/svo/recursos-disponiveis | MOTORISTA | 403 | 403 |
| /api/svo/veiculos/{id}/ocupacao | MOTORISTA | 403 | 403 |
| /api/svo/ordens-coleta/minhas | ATENDENTE_SVO | 403 | 403 |
| /api/svo/ordens-coleta/minhas/{id} | ATENDENTE_SVO | 403 | 403 |
| /api/svo/ordens-coleta | MOTORISTA | 403 | 403 |
| /api/svo/solicitacoes | MOTORISTA | 403 | 403 |
| /api/svo/solicitacoes/paginadas | MOTORISTA | 403 | 403 |
| /api/svo/solicitacoes/{id} | MOTORISTA | 403 | 403 |
| /api/svo/solicitacoes/{id}/historico | MOTORISTA | 403 | 403 |
| /api/svo/ordens-coleta/paginadas | MOTORISTA | 403 | 403 |
| /api/svo/ordens-coleta/{id} | MOTORISTA | 403 | 403 |
| /api/svo/ordens-coleta/{id}/historico | MOTORISTA | 403 | 403 |
| /api/svo/dashboard | MOTORISTA | 403 | 403 |
| /api/svo/dashboard/filas | MOTORISTA | 403 | 403 |
| /api/svo/dashboard/atividades | MOTORISTA | 403 | 403 |

Comandos de regressão no perfil s11-backend e com o manifesto verificado.

| Comando npm.cmd exec -- vitest run, com os arquivos abaixo | Observado | Exit |
| --- | --- | --- |
| backend/tests/unit/http-infrastructure.test.ts frontend/src/features/relatorios/exportar.test.ts | 16/16 | 0 |
| backend/tests/integration/svo-operacional.test.ts | 4/4 | 0 |
| backend/tests/integration/anexos-s9.test.ts backend/tests/integration/documentos-s9.test.ts backend/tests/integration/viagens-evidencias-http.test.ts backend/tests/integration/notificacoes.test.ts backend/tests/integration/anotacoes-s9.test.ts backend/tests/unit/veiculos-foto.test.ts | 59/59 | 0 |

Os testes de foto usam um substituto de Storage controlado. A integração de
anotações verifica o transporte como JSON e a ausência de texto na auditoria.
A comprovação transversal do DOM, TLS e CORS na publicação, e da propriedade
em todas as operações continua pendente. O CI anterior e as suítes já
aprovadas permanecem referenciados na auditoria da base.

## Mutações — triagem de sessão e perfil

Requisições sem corpo e sem ID existente. Este recorte verifica a precedência de autorização. A guarda SVO recusa IDs negativos antes da autorização específica. Casos permitidos exigem fixtures válidas e prova de persistência.

| Operação | Sem sessão | ADM | Gestor | Solicitante | Motorista | Atendente |
| --- | --- | --- | --- | --- | --- | --- |
| POST /api/viagens | 401 → 401 | PENDENTE — cenário válido | PENDENTE — cenário válido | 403 → 403 | 403 → 403 | 403 → 403 |
| PATCH /api/viagens/{id}/encerrar | 401 → 401 | 403 → 403 | 403 → 403 | 403 → 403 | PENDENTE — cenário válido | 403 → 403 |
| PATCH /api/viagens/{id}/corrigir-quilometragem | 401 → 401 | PENDENTE — cenário válido | PENDENTE — cenário válido | 403 → 403 | 403 → 403 | 403 → 403 |
| PATCH /api/viagens/{id}/validar | 401 → 401 | PENDENTE — cenário válido | PENDENTE — cenário válido | 403 → 403 | 403 → 403 | 403 → 403 |
| PATCH /api/viagens/{id}/iniciar | 401 → 401 | 403 → 403 | 403 → 403 | 403 → 403 | PENDENTE — cenário válido | 403 → 403 |
| PATCH /api/viagens/{id}/concluir | 401 → 401 | 403 → 403 | 403 → 403 | 403 → 403 | PENDENTE — cenário válido | 403 → 403 |
| PATCH /api/motorista/notificacoes/{id}/lida | 401 → 401 | 403 → 403 | 403 → 403 | 403 → 403 | PENDENTE — cenário válido | 403 → 403 |
| POST /api/notificacoes/ler-todas | 401 → 401 | PENDENTE — cenário válido | PENDENTE — cenário válido | PENDENTE — cenário válido | PENDENTE — cenário válido | PENDENTE — cenário válido |
| POST /api/notificacoes/{id}/ler | 401 → 401 | PENDENTE — cenário válido | PENDENTE — cenário válido | PENDENTE — cenário válido | PENDENTE — cenário válido | PENDENTE — cenário válido |
| POST /api/notificacoes/sincronizar | 401 → 401 | PENDENTE — cenário válido | PENDENTE — cenário válido | PENDENTE — cenário válido | PENDENTE — cenário válido | PENDENTE — cenário válido |
| POST /api/solicitacoes-viagem/{id}/reagendar | 401 → 401 | PENDENTE — cenário válido | PENDENTE — cenário válido | 403 → 403 | 403 → 403 | 403 → 403 |
| PATCH /api/solicitacoes-viagem/{id} | 401 → 401 | PENDENTE — cenário válido | PENDENTE — cenário válido | 403 → 403 | 403 → 403 | 403 → 403 |
| POST /api/solicitacoes-viagem/{id}/agendar | 401 → 401 | PENDENTE — cenário válido | PENDENTE — cenário válido | 403 → 403 | 403 → 403 | 403 → 403 |
| POST /api/solicitacoes-viagem/{id}/aprovar | 401 → 401 | PENDENTE — cenário válido | PENDENTE — cenário válido | 403 → 403 | 403 → 403 | 403 → 403 |
| POST /api/solicitacoes-viagem/{id}/rejeitar | 401 → 401 | PENDENTE — cenário válido | PENDENTE — cenário válido | 403 → 403 | 403 → 403 | 403 → 403 |
| POST /api/solicitacoes-viagem | 401 → 401 | PENDENTE — cenário válido | PENDENTE — cenário válido | PENDENTE — cenário válido | 403 → 403 | 403 → 403 |
| POST /api/admin/usuarios | 401 → 401 | PENDENTE — cenário válido | 403 → 403 | 403 → 403 | 403 → 403 | 403 → 403 |
| PUT /api/admin/usuarios/{id} | 401 → 401 | PENDENTE — cenário válido | 403 → 403 | 403 → 403 | 403 → 403 | 403 → 403 |
| PATCH /api/admin/usuarios/{id}/status | 401 → 401 | PENDENTE — cenário válido | 403 → 403 | 403 → 403 | 403 → 403 | 403 → 403 |
| PATCH /api/svo/ordens-coleta/{id}/iniciar | 401 → 401 | 403 → 403 | 403 → 403 | 403 → 403 | PENDENTE — cenário válido | 403 → 401 |
| PATCH /api/svo/ordens-coleta/{id}/etapa | 401 → 401 | 403 → 403 | 403 → 403 | 403 → 403 | PENDENTE — cenário válido | 403 → 401 |
| PATCH /api/svo/ordens-coleta/{id}/concluir | 401 → 401 | 403 → 403 | 403 → 403 | 403 → 403 | PENDENTE — cenário válido | 403 → 401 |
| PATCH /api/svo/ordens-coleta/{id}/cancelar | 401 → 401 | 403 → 403 | 403 → 403 | 403 → 403 | 403 → 401 | PENDENTE — cenário válido |
| POST /api/svo/solicitacoes | 401 → 401 | 403 → 403 | 403 → 403 | 403 → 403 | 403 → 401 | PENDENTE — cenário válido |
| PATCH /api/svo/solicitacoes/{id}/triagem | 401 → 401 | 403 → 403 | 403 → 403 | 403 → 403 | 403 → 401 | PENDENTE — cenário válido |
| POST /api/svo/solicitacoes/{id}/triagem | 401 → 401 | 403 → 403 | 403 → 403 | 403 → 403 | 403 → 401 | PENDENTE — cenário válido |
| PATCH /api/svo/ordens-coleta/{id}/despachar | 401 → 401 | 403 → 403 | 403 → 403 | 403 → 403 | 403 → 401 | PENDENTE — cenário válido |
| PUT /api/veiculos/{id}/foto | 401 → 401 | PENDENTE — cenário válido | PENDENTE — cenário válido | 403 → 403 | 403 → 403 | 403 → 403 |
| POST /api/veiculos | 401 → 401 | PENDENTE — cenário válido | PENDENTE — cenário válido | 403 → 403 | 403 → 403 | 403 → 403 |
| PUT /api/veiculos/{id} | 401 → 401 | PENDENTE — cenário válido | PENDENTE — cenário válido | 403 → 403 | 403 → 403 | 403 → 403 |
| PATCH /api/veiculos/{id} | 401 → 401 | PENDENTE — cenário válido | PENDENTE — cenário válido | 403 → 403 | 403 → 403 | 403 → 403 |
| DELETE /api/veiculos/{id} | 401 → 401 | PENDENTE — cenário válido | PENDENTE — cenário válido | 403 → 403 | 403 → 403 | 403 → 403 |
| POST /api/motoristas | 401 → 401 | PENDENTE — cenário válido | PENDENTE — cenário válido | 403 → 403 | 403 → 403 | 403 → 403 |
| PUT /api/motoristas/{id} | 401 → 401 | PENDENTE — cenário válido | PENDENTE — cenário válido | 403 → 403 | 403 → 403 | 403 → 403 |
| PATCH /api/motoristas/{id} | 401 → 401 | PENDENTE — cenário válido | PENDENTE — cenário válido | 403 → 403 | 403 → 403 | 403 → 403 |
| DELETE /api/motoristas/{id} | 401 → 401 | PENDENTE — cenário válido | PENDENTE — cenário válido | 403 → 403 | 403 → 403 | 403 → 403 |
| POST /api/motoristas/{id}/escalas | 401 → 401 | PENDENTE — cenário válido | PENDENTE — cenário válido | 403 → 403 | 403 → 403 | 403 → 403 |
| POST /api/motoristas/{id}/escalas/{registroId}/cancelamento | 401 → 401 | PENDENTE — cenário válido | PENDENTE — cenário válido | 403 → 403 | 403 → 403 | 403 → 403 |
| POST /api/motoristas/{id}/impedimentos | 401 → 401 | PENDENTE — cenário válido | PENDENTE — cenário válido | 403 → 403 | 403 → 403 | 403 → 403 |
| POST /api/motoristas/{id}/impedimentos/{registroId}/cancelamento | 401 → 401 | PENDENTE — cenário válido | PENDENTE — cenário válido | 403 → 403 | 403 → 403 | 403 → 403 |
| POST /api/motoristas/{id}/inativacao | 401 → 401 | PENDENTE — cenário válido | PENDENTE — cenário válido | 403 → 403 | 403 → 403 | 403 → 403 |
| POST /api/motoristas/{id}/reativacao | 401 → 401 | PENDENTE — cenário válido | PENDENTE — cenário válido | 403 → 403 | 403 → 403 | 403 → 403 |
| POST /api/abastecimentos/{id}/comprovante | 401 → 401 | PENDENTE — cenário válido | PENDENTE — cenário válido | 403 → 403 | 403 → 403 | 403 → 403 |
| POST /api/abastecimentos | 401 → 401 | PENDENTE — cenário válido | PENDENTE — cenário válido | 403 → 403 | 403 → 403 | 403 → 403 |
| POST /api/anotacoes | 401 → 401 | PENDENTE — cenário válido | PENDENTE — cenário válido | PENDENTE — cenário válido | PENDENTE — cenário válido | PENDENTE — cenário válido |
| POST /api/anexos | 401 → 401 | PENDENTE — cenário válido | PENDENTE — cenário válido | PENDENTE — cenário válido | PENDENTE — cenário válido | PENDENTE — cenário válido |
| PATCH /api/documentos/{id} | 401 → 401 | PENDENTE — cenário válido | PENDENTE — cenário válido | 403 → 403 | 403 → 403 | 403 → 403 |
| POST /api/documentos | 401 → 401 | PENDENTE — cenário válido | PENDENTE — cenário válido | 403 → 403 | 403 → 403 | 403 → 403 |
| POST /api/manutencoes | 401 → 401 | PENDENTE — cenário válido | PENDENTE — cenário válido | 403 → 403 | 403 → 403 | 403 → 403 |
| PATCH /api/manutencoes/{id} | 401 → 401 | PENDENTE — cenário válido | PENDENTE — cenário válido | 403 → 403 | 403 → 403 | 403 → 403 |
| PATCH /api/manutencoes/{id}/status | 401 → 401 | PENDENTE — cenário válido | PENDENTE — cenário válido | 403 → 403 | 403 → 403 | 403 → 403 |

### Resultado da rodada de mutações

As 51 operações protegidas de mutação receberam 203 requisições negativas.
Oito respostas foram 401 onde a expectativa inicial era 403. Todos os oito
casos são de SVO com identidade de fixture negativa, barrada pela guarda de ID
positivo antes da autorização específica da rota. A rechecagem com IDs
positivos registrada acima cobre GET. As oito mutações foram rechecadas abaixo com identidades positivas, com 403 em todos os casos.

| Requisito | Teste executado | Resultado esperado e observado | Status |
| --- | --- | --- | --- |
| Acesso, propriedade e erros no fluxo institucional | backend/tests/integration/solicitacoes-http.test.ts | Criação, edição, aprovação, recusa, reserva, 401/403/404 e reversão da auditoria aprovados | VALIDADO no recorte |
| Preservação de reserva e concorrência entre fluxos | backend/tests/integration/solicitacoes-aceite.test.ts | Reagendamento conflitante preserva a reserva anterior; despacho e agenda têm um vencedor | VALIDADO no recorte |
| SVO e IML com fixtures operacionais | backend/tests/integration/svo-triagem.test.ts e svo-operacional.test.ts | Rascunho, decisão, ordem única, capacidade, vínculo e transições aprovados | VALIDADO no recorte |
| Criação única e execução da viagem | backend/tests/integration/viagens-agendamento-http.test.ts, viagens-execucao-http.test.ts e viagens-validacao-http.test.ts | Uma viagem por pedido, corrida entre concluir e encerrar, rollback de evidência, autoria e validação | VALIDADO no recorte |
| Alterações concorrentes de documentos | backend/tests/integration/documentos-s9.test.ts | Uma alteração e um 409 para a mesma versão | VALIDADO no recorte |
| Perfil real, inativação e campos internos | backend/tests/integration/usuarios-sessao.test.ts | Perfil do banco, 401 após inativação, rejeições sem alteração e resposta sem hash | VALIDADO no recorte |
| Sucesso e propriedade por operação | Matriz e testes específicos acima | As sondagens negativas não comprovam sucesso com registros válidos; faltam casos por operação | PENDENTE |
| Conteúdo persistido e DOM | anotacoes-s9.test.ts e anotacoes-scrum-206.spec.ts | JSON, PostgreSQL, renderização literal, recarga e limpeza comprovados | VALIDADO no recorte |
| CORS, HTTPS e cabeçalhos de publicação | Testes locais de TLS e inspeção de cabeçalhos | A configuração efetiva de staging exige ambiente e acesso autorizados | BLOQUEADO em staging |

Comando comum: npm.cmd exec -- vitest run, seguido dos nove caminhos da tabela
(sem repetir arquivos listados em mais de uma linha). Perfil s11-backend.
Nove arquivos, 70 testes aprovados, exit 0. As 203 sondagens HTTP são requisições
individuais e não integram o total do Vitest.

### Rechecagem das mutações SVO com identidades positivas

| Operação | Perfil indevido | Esperado | Observado |
| --- | --- | --- | --- |
| PATCH /api/svo/ordens-coleta/{id}/iniciar | ATENDENTE_SVO | 403 | 403 |
| PATCH /api/svo/ordens-coleta/{id}/etapa | ATENDENTE_SVO | 403 | 403 |
| PATCH /api/svo/ordens-coleta/{id}/concluir | ATENDENTE_SVO | 403 | 403 |
| PATCH /api/svo/ordens-coleta/{id}/cancelar | MOTORISTA | 403 | 403 |
| POST /api/svo/solicitacoes | MOTORISTA | 403 | 403 |
| PATCH /api/svo/solicitacoes/{id}/triagem | MOTORISTA | 403 | 403 |
| POST /api/svo/solicitacoes/{id}/triagem | MOTORISTA | 403 | 403 |
| PATCH /api/svo/ordens-coleta/{id}/despachar | MOTORISTA | 403 | 403 |

## Verificações manuais e controles HTTP

O recorte importável para Postman está em
[coleção local](./scrum-206.postman_collection.json). Para Thunder Client,
reproduza método, caminho, autenticação e estado da matriz acima. Use somente
tokens de fixtures em variáveis locais e confira o perfil antes de executar.
A coleção cobre seis casos iniciais. A preparação de vínculos próprios e
alheios e a comparação persistida dos pós-estados pertencem ao roteiro da matriz.

Os testes backend/tests/integration/http-errors.test.ts e
backend/tests/integration/http-infrastructure.test.ts contêm provas de
Allow, erro 500 genérico com correlação, continuidade, 413, 415 e 429 com
Retry-After. As provas se aplicam às rotas exercitadas por esses testes.
O teste de anotações confirma transporte como JSON e ausência de texto no log.
A interpolação como texto no frontend é evidência estática. A prova no DOM está registrada abaixo. HTTPS e cabeçalhos no contexto servido ainda exigem verificação.

## Dependências e risco residual

A última auditoria registrada retornou código 1, com duas entradas moderadas
e zero críticas. O npm ls confirmou ESLint 10.15.0 com cross-spawn 7.1.2 e
typescript-eslint 8.74.0. ExcelJS 4.4.0 é dependência direta de produção do
frontend e carrega UUID 8.3.2 transitivamente. A exportação de relatórios
carrega ExcelJS sob demanda. A inspeção do ExcelJS instalado encontrou uso de
UUID v4 em cf-rule-ext-xform.js. A aplicação usa a biblioteca para gerar
planilhas de relatório. O teste exportar.test.ts relê a planilha gerada.
Não foi demonstrado caminho da aplicação que acione as variantes afetadas
pelo alerta. Mantenha exportação restrita aos fluxos autorizados e reavalie
quando houver atualização compatível. Downgrade ou override major requer
decisão explícita e nova prova de exportação e leitura. O risco residual
precisa de aceite técnico no fechamento da SCRUM-206.

## Prova no DOM com persistência real

O Playwright executou tests/e2e/anotacoes-scrum-206.spec.ts no perfil
s11-backend. A nota de fixture com marcação inofensiva foi gravada pela
API, comparada no PostgreSQL e exibida literalmente na interface antes
e depois de recarregar. O texto não gerou um elemento strong no parágrafo.
O teste passou 1/1 com código 0. A consulta final confirmou zero veículos
e zero notas com os marcadores da prova.

### Advisory residual

[GHSA-w5hq-g745-h8pq / CVE-2026-41907](https://github.com/uuidjs/uuid/security/advisories/GHSA-w5hq-g745-h8pq)
registra falta de validação dos limites em v3, v5 e v6 quando recebem
buffer de saída. A cadeia de produção observada é frontend → ExcelJS 4.4.0 →
UUID 8.3.2. A exportação carrega ExcelJS sob demanda; no pacote instalado,
a formatação condicional importa v4 sem buffer fornecido pela aplicação.
O advisory distingue v4 das variantes afetadas. Nas rotas examinadas,
não foi demonstrado caminho atingível para as variantes vulneráveis.
Mantenha exportação restrita aos perfis autorizados e reavalie atualização
compatível com releitura XLSX. Registre o aceite formal das duas entradas
moderadas antes da entrega da auditoria.

No Thunder Client, use a mesma URL base loopback e crie variáveis locais
para token e IDs de fixture. Copie método, caminho e Bearer da coleção.
Confira a existência e a propriedade dos pares de viagem/anexo antes de
comparar 200 e 404. Registre códigos e campos mínimos sem exportar tokens
ou bytes dos anexos. A coleção foi verificada como JSON e sua execução
manual permanece pendente. As provas automatizadas dos cenários de
arquivo e sessão são registradas separadamente.

### Provas dirigidas após a revisão

| Método e rota | Prova vinculada | Limite da cobertura |
| --- | --- | --- |
| POST /api/admin/usuarios; PUT /api/admin/usuarios/{id} | usuarios-sessao.test.ts: sete caracteres e 74 bytes UTF-8 retornam 400. Criação recusada, hash preexistente e auditoria inalterados. O caso positivo verifica perfil e DTO sem hash. | Os limites testados comprimem os casos negativos sem afirmar teste de cada valor de borda possível. |
| GET /api/admin/usuarios | usuarios-sessao.test.ts: perfil efetivo e 200/403; coleção contém asserção manual de minimização. | Execução da coleção pendente. |
| POST /api/anotacoes; GET /api/anotacoes | anotacoes-s9.test.ts: vínculo, tamanho e campos extras, proprietário, persistência e rollback de auditoria. anotacoes-scrum-206.spec.ts: renderização literal e recarga. | Prova restrita aos vínculos exercitados. |
| POST /api/anexos; GET /api/anexos; GET /api/anexos/{id} | anexos-s9.test.ts: proprietário e reatribuição, MIME, tamanho, caminho, erro seguro e ausência de órfãos. | Destino e headers publicados exigem staging. |
| POST /api/auth/login | http-infrastructure.test.ts: 400, 413, 415, 429, Retry-After e continuidade. | TLS e infraestrutura publicada exigem verificação própria. |
| GET /api/auth/sessao | usuarios-sessao.test.ts: sessão efetiva e usuário inativo com 401. | A prova cobre a sessão local. |

A rodada transversal executou cinco arquivos, 51/51, saída 0.
O reteste após a asserção de senha executou usuarios-sessao.test.ts,
7/7, saída 0, com sobreposição. O inventário acima conserva método e
rota das 119 operações, mas continua faltando conciliar, por operação,
todos os caminhos felizes, erros, variantes legadas, DTOs, propriedade
e pós-estados com a evidência correspondente. Os testes de parametrização
cobrem as rotas e entradas exercitadas, sem comprovar todos os parâmetros.

## Fechamento por operação nesta rodada

### GET /api/auth/sessao — COMPROVADO no escopo local

- Método, rota e handler: GET /api/auth/sessao, authRoute em
  backend/src/modules/auth/auth.routes.ts, despachado pelo grupo auth em app.ts.
- Contrato: operação auth_get__api_auth_sessao, resposta Sessao. Binding em
  frontend/src/shared/api/generated/operations.ts. Consumidor
  frontend/src/shared/services/auth.service.ts usa o schema Sessao.
- Perfis: os cinco perfis ativos da matriz. O teste
  usuários inativo/inexistente é 401 e perfil efetivo muda acesso sem novo JWT
  (nome exato no arquivo: usuário inativo/inexistente é 401 e perfil efetivo
  muda acesso sem novo JWT), em usuarios-sessao.test.ts, obtém 200 real com
  conta existente e perfil atual. GET com id alheio na query preserva o
  sujeito autenticado. Este endpoint fornece a própria identidade, sem
  buscar recurso por proprietário informado pelo cliente.
- DTO: o mesmo teste compara objeto exato, faz parse pelo schema e confirma
  apenas id, nome, email e perfil. Senha, hash e campos internos ficam fora.
- Erros: 401 para sessão ausente, inativa ou inexistente em
  usuarios-sessao.test.ts. 405 e Allow em
  métodos inválidos de todas as famílias retornam 405/Allow.
  O 500 é exercitado em sessão com falha de identidade responde 500 seguro e
  a consulta seguinte funciona, em http-errors.test.ts. A falha de
  identidade é simulada no limite do repositório, com HTTP real.
- Pós-estado: NÃO APLICÁVEL, consulta de identidade sem escrita.
- DEPENDÊNCIA EXTERNA: observar TLS e headers no deploy autorizado.
  A prova acima é independente da configuração do deploy.

As duas suítes afetadas passaram 11/11, saída 0. O status de fechamento
criterial é uma contagem conservadora: 1 operação integralmente comprovada
no escopo local, 118 com pelo menos inventário e evidência parcial, 0
bloqueadas integralmente por dependência externa. HTTPS, CORS e headers
continuam requisitos transversais de publicação. As 118 operações
possuem graus distintos de cobertura. Casos ainda sem vínculo explícito
continuam como lacuna local, sem inferência a partir de RBAC genérico.

## Provas desta rodada, por módulo fechado em parte

Contagem durante a primeira passagem: 13/119 comprovadas, 106 parciais e zero
integralmente bloqueadas por dependência externa. Cada operação restante
está marcada na coluna Fechamento local. As marcações de lacuna indicam
conciliação pendente e não pressupõem inexistência de teste. Os resultados
de 402 GETs e 203 mutações negativas continuam associados à matriz
original. As provas de sucesso abaixo foram verificadas separadamente.

### Autenticação e usuários

GET /api/auth/sessao conserva o fechamento descrito acima. POST
/api/auth/login usa authRoute e o contrato Login, com binding em
frontend/src/shared/api/generated/operations.ts. A rota é pública.
Propriedade de um recurso alheio é inaplicável: a prova de identidade vem
da credencial do titular. Em usuarios-sessao.test.ts, "login real confirma
o DTO, nega senha incorreta e não grava sessão ou auditoria" confirma 200,
o schema do contrato e a resposta exata, 401 indistinguível e a sessão
emitida. O hash da conta e a contagem de auditoria permanecem iguais.
http-infrastructure.test.ts cobre 400, 413, 415, 429 e Retry-After.
http-errors.test.ts cobre 405 com Allow e 500 sanitizado. As quatro
operações administrativas de usuário seguem parciais. As provas de
cadastro, edição, política de senha e status permanecem referenciadas.

### Solicitações institucionais

As cinco consultas fechadas usam solicitacoesRoute e seus controllers:
listarSolicitacoes, detalharPedido, historicoPedido e consultarAgendaPedido
(agenda e disponibilidade). Confira o identificador OpenAPI e o binding
gerado na linha nominal da matriz. Os testes são as cinco expansões de
"consulta institucional $nome conserva DTO e classifica os erros declarados"
em solicitacoes-http.test.ts. Comparam o envelope completo com o schema,
fixture válida, 400, 401, 403, 405/Allow e 500 sanitizado. Detalhe e
histórico comparam 404 de pedido alheio e ausente. A listagem verifica
escopo no caso "isolamento HTTP aplica escopo, 404 indistinguível e
finalidade legada null". O solicitante não recebe o responsável interno
no histórico. Agenda e disponibilidade são consultas globais, restritas
à Gestão, sem propriedade individual. Nenhuma das cinco consultas grava.

As seis mutações ainda exigem conciliação completa do contrato. Em
solicitacoes-http.test.ts, "falha real da auditoria reverte as seis
operações institucionais integralmente" é prova direta de rollback.
As decisões concorrentes, agendamento, edição e reagendamento têm provas
isoladas no mesmo arquivo e em solicitacoes-aceite.test.ts.

### Abastecimentos

GET /api/abastecimentos/indicadores é atendido por abastecimentosRoute,
com IndicadoresAbastecimentos em OpenAPI e cliente. Gestão consulta a
frota, sem propriedade individual ou persistência do GET. Em
abastecimentos-indicadores-s9.test.ts, "agrega 0, 1 e 3 registros SVO em
datas civis, sem inferir distância de km repetidos ou regressivos" confirma
o schema, agregado em SQL e filtros com fixture. "rejeita sessão
ausente, perfis externos, datas inválidas, parâmetros duplicados e
veículo inexistente" confirma 400/401/403/404. "indicadores classificam
método indevido e falha de fonte sem inventar totais" confirma 405/Allow,
500 sem dados falsos e recuperação. As demais seis operações
permanecem parciais.

### Auditoria e notificações

GET /api/admin/auditoria/logs usa auditoriaRoute e contrato Auditoria.
Em auditoria.test.ts, os casos "consulta exige sessão ativa e perfil ADM
atual", "paginação ordena empates por id, põe hora nula no fim e projeta
DTO mínimo", "valida paginação sem coerção e encerra método/caminho
desconhecido", "adaptador sem paginação preserva array e campos explícitos
legados" e "erro de consulta não revela SQL, dados ou sentinelas no
HTTP/logger" comprovam o recorte. A leitura ADM é global e sem escrita.
O DTO legado mantém o e-mail previsto; o paginado usa a projeção mínima.

As duas caixas GET e os dois endpoints de leitura individual usam
notificacoesRoute e os schemas ListaNotificacoes/NotificacoesAtualizadas.
Em notificacoes.test.ts, "GET $rota restringe a caixa ao titular e
protege os erros declarados" confirma o filtro próprio, DTO, autorização,
erros e ausência de escrita. "$method $rota preserva a primeira leitura
e a caixa alheia" confirma propriedade, 400/401, 403 no alias de motorista,
404 equivalente, 405/Allow, 500 sanitizado, a primeira leitura e
repetição sem sobrescrever, com nenhum efeito alheio. As operações
ler-todas e sincronizar permanecem parciais.

### Demais módulos com prova direta reaproveitada

- SVO/IML: svo-triagem.test.ts, "POST confirma SVO, cria exatamente uma
  ordem e impede repetição" e "POST encaminha ao IML sem criar ordem e
  preserva a decisão", vinculados às rotas de triagem. svo-operacional.test.ts,
  "SCRUM-132/147 despacha 3/4 e 4/4, bloqueia quinta unidade e preserva SQL"
  cobre as rotas de recursos, ocupação e despacho.
- Viagens: viagens-execucao-http.test.ts, "início concorrente, ocupação após
  retorno e conclusão com auditoria" cobre iniciar, concluir e encerrar.
  viagens-agendamento-http.test.ts, "agendamento concorrente cria uma viagem
  e repetições ou conflitos não duplicam", preserva vínculo único.
- Veículos/motoristas: veiculos-contract.test.ts cobre o contrato dos
  veículos e motoristas-disponibilidade-s10.test.ts, os impedimentos
  de motorista. Os pós-estados por mutação ainda exigem associação nominal.
- Documentos/alertas: documentos-s9.test.ts, "filtros por veículo SVO, CNH,
  situação e período civil inclusivo usam registros reais" e "401/403/404
  protegem listagem, detalhe/histórico e edição". Cobertura de concorrência
  documental preservada.
- Dashboard: dashboard-consolidado-s9.test.ts para o consolidado. A
  aprovação desse arquivo não transfere automaticamente o resultado aos
  demais endpoints de dashboard.
- Anexos/anotações: anexos-s9.test.ts e anotacoes-s9.test.ts, com 404
  cruzado, ausência de órfãos no caso dirigido e preservação de histórico.
  A prova Playwright do DOM permanece preservada.
- Relatórios e Manutenções: mantêm o inventário e sondas anteriores.
  As provas completas por operação não foram conciliadas nesta rodada.

As falhas 500 dirigidas usam injeção controlada no limite interno, sem
interromper o PostgreSQL. A evidência de sucesso e pós-estado usa
PostgreSQL real do harness. Regressões de contrato e cliente passaram
com saída 0. O risco residual ExcelJS/UUID permanece sem alteração.

### Consultas e operações fechadas na segunda passagem

Em cada linha da matriz nominal constam método, caminho, grupo do handler,
OpenAPI, binding gerado, perfis, DTO e erros. As provas abaixo completam
a vinculação dos marcadores COMPROVADO. 405 vem do despachante comum,
testado explicitamente. 500 é uma falha controlada, com SQL real nos
caminhos positivos e na verificação dos pós-estados.

| Operações | Arquivo e nomes exatos das provas principais | Escopo e pós-estado |
| --- | --- | --- |
| GET /api/admin/usuarios | usuarios-sessao.test.ts, "usuário inativo/inexistente é 401 e perfil efetivo muda acesso sem novo JWT"; http-errors.test.ts, "listagem administrativa propaga falha SQL sem minar a sessão seguinte" e "métodos inválidos de todas as famílias retornam 405/Allow" | Perfil efetivo ADM; lista global com identificação mínima e sem hash, sem escrita. |
| GET /api/svo/acompanhamento | svo-acompanhamento.test.ts, "RF53 publica protocolo e estados paginados para %s", "protege a consulta e preserva o acesso operacional da SCRUM-145", "rejeita paginação ambígua ou fora dos limites" e "acompanhamento preserva erro de fonte sanitizado e permite nova consulta" | ADM e Gestor, somente protocolo e estados; sem dados pessoais, propriedade individual ou gravação. |
| GET /api/svo/recursos-disponiveis; GET /api/svo/veiculos/{id}/ocupacao | svo-operacional.test.ts, "GET $rota usa DTO operacional e trata erros declarados" e "SCRUM-132/147 despacha 3/4 e 4/4, bloqueia quinta unidade e preserva SQL" | Só Atendente efetivo, veículo elegível real e 404 de ausente na ocupação. Leitura de frota operacional, sem propriedade individual ou escrita. |
| GET /api/documentos/consulta; GET /api/documentos/{id}; GET /api/documentos/{id}/historico | documentos-s9.test.ts, "consulta documental $path confirma DTO, validação e erros técnicos", "401/403/404 protegem listagem, detalhe/histórico e edição", "filtros por veículo SVO, CNH, situação e período civil inclusivo usam registros reais" e "edição %s guarda versão/autor/instante reais e persiste após reload" | Gestão, escopo documental global; consultas não editam a versão. ID acima de BIGINT teve 404 do roteamento. O 400 declarado é exercitado com tipo não permitido ou paginação inválida. |
| GET /api/dashboard | dashboard-consolidado-s9.test.ts, "IND-02 usa início real e IND-08 usa saída prevista de viagem agendada", "SVO reutiliza SCRUM-149, não expõe gestão/documentos/CNH e não amplia outros endpoints", "400/401/403 seguem contratos reais sem responder sucesso vazio" e "dashboard consolidado classifica método e erro sem publicar indicadores falsos" | Projeção por perfil, com dados reais, escopo de Gestão/SVO e sem alteração persistida. |
| GET /api/viagens; GET /api/viagens/pendentes-validacao; GET /api/viagens/{id}; GET /api/viagens/{id}/historico | viagens-consultas-http.test.ts, "GET viagens$path confirma DTO, escopo e erros da consulta", "listagem administrativa filtra período, status e paginação com ordem estável", "fila de validacao exige gestao, pagina e retorna apenas pendentes reais" e "detalhes e histórico isolam motoristas e expõem apenas eventos reais" | Lista/fila restritas à Gestão. Detalhe e histórico verificam a própria viagem e equiparam 404 alheio e ausente. Sem escrita. |
| GET e POST /api/anotacoes | anotacoes-s9.test.ts, "nota %s persiste com ator/instante reais sem alterar estado", "401/403/404 protegem lista e inclusão; não há edição/exclusão", "400 valida limite, controles, vínculo, autor injetado e campos extras", "falha transacional não confirma nota; retry posterior confirma uma nota real" e "anotações mantêm DTO mínimo e distinguem falha de consulta, método, mídia e limite de corpo" | Propriedade por vínculo, DTO exato e 405/413/415. Autor/instante e rollback da criação comprovados. GET e requisições rejeitadas preservam linhas. |
| GET e POST /api/anexos; GET /api/anexos/{id} | anexos-s9.test.ts, "IDs cruzados são ocultos; download revalida proprietário: %s", "MIME %s validado por assinatura real", "404 não grava arquivo órfão; vínculo desconhecido/múltiplo/overflow recebe 400", "falha real da auditoria reverte bytes e metadados; nenhum conteúdo privado entra no erro/log" e "anexos preservam método e erro seguro em listagem e download" | DTO sem dados/chaves, streaming com cabeçalhos privados, bytes equivalentes, autorização cruzada e reatribuição. Persistência e auditoria do POST e ausência de órfãos verificadas; leituras sem escrita. |

Resultado histórico da rodada anterior: 30 operações comprovadas no escopo local,
89 parciais e zero bloqueadas integralmente por dependência externa.
O campo Fechamento local continua sendo a referência nominal para as
operações parciais. As pendências de TLS, CORS efetivo e cabeçalhos em
ambiente publicado são transversais. A contagem não foi inferida de
requisições genéricas de RBAC.

## Critérios de encerramento local da SCRUM-206

Fonte consultada: autorização original "SPRINT 11 FSPH — INÍCIO DA
EXECUÇÃO FUNCIONAL DAS SCRUM-206 E SCRUM-275", Parte A, seções A1–A7.
O repositório contém a matriz e o contrato versionado. A descrição oficial
do card no Jira não foi recuperada nesta rodada. Esta classificação mantém
todas as exigências explícitas do texto disponibilizado pelo responsável.

| Critério | Como decidir aplicabilidade | Evidência e limite |
| --- | --- | --- |
| A1 · paridade | Obrigatório por operação: parâmetros, transporte, DTO, erros, perfis, aliases e OpenAPI/cliente | Inventário com 119 operações e gerados conferidos; os marcadores da matriz distinguem prova semântica e pendência. api:check e client:check sozinhos verificam consistência dos gerados. |
| A2 · sessão efetiva | Obrigatório transversal em operações protegidas | app encaminha ao módulo, que invoca autenticarRequisicao. A suíte veiculos-contract.test.ts percorre as operações protegidas do registro e confirma 401 e Request ID. usuarios-sessao.test.ts comprova identidade atual, inativação, alteração de perfil, JWT malformado, expirado ou com assinatura adulterada e DTO sem segredo. Os testes usam PostgreSQL isolado. O login público é o emissor de JWT. |
| A3 · RBAC e propriedade | Perfil efetivo é obrigatório nas rotas protegidas. Propriedade incide somente quando a regra do recurso vincula o acesso à sessão. | Consultas administrativas globais de frota e disponibilidade usam escopo de função, não de dono. Recursos próprios de viagens, anexos, notas e avisos têm provas específicas. Listar IDs inexistentes não comprova o caminho autorizado. |
| A4 · entradas, saídas e persistência | Obrigatório conforme a superfície. A restrição de mídia/tamanho incide onde há parser de corpo. Pós-estado incide nas mutações e efeitos declarados de leituras. | Testes de senha, campos internos, XSS persistido e renderização, limite, arquivos e downloads privados já vinculados. A cobertura de parâmetros e variantes dos módulos parciais ainda exige associação. HTTPS, CORS e headers efetivos no ambiente servido são dependências externas. |
| A5 · erro e observabilidade | A redação pede verificar cada status apenas quando aplicável à operação. | app.ts envolve todas as rotas com comRequestId e classifica 405 e Allow com os métodos do registro antes da autenticação. http-errors.test.ts cobre o mecanismo. A proteção 429 e Retry-After é específica de login, comprovada em http-infrastructure.test.ts. O 400 de negócio, 404 de escopo, 409 e formatos legados exigem prova dirigida, assim como 500 quando o handler trata a falha internamente. |
| A6 · dependências | Obrigatório avaliar cadeia, aplicabilidade e correção compatível | Risco ExcelJS/UUID documentado separadamente e pendente de aceite formal. Sem nova troca de versão. |
| A7 · testes e documentação | Integração local, contrato/cliente e roteiro manual | Retestes dirigidos e artefatos oficiais; roteiro Thunder Client e coleção Postman preservados. Execução manual e staging permanecem separados. |

Repetir um teste idêntico de Request ID, introduzir 429 em rota que não usa
limitador ou simular escrita em GET puramente consultivo são verificações
adicionais sem fundamento para bloquear o aceite. A justificativa depende
da inspeção de escopo e do fluxo real. Não se elimina prova de um
comportamento próprio do handler por ele compartilhar o dispatcher.

### Divergência comprovada: POST /api/motoristas

O controller criarMotorista aceita o e-mail opcional de vínculo. Se não
encontra a conta, retorna 404 USUARIO_NAO_ENCONTRADO. O teste
"cadastro com conta de motorista inexistente retorna 404 legado e não
altera os dados" confirma o resultado e ausência de motorista e auditoria
novos. O registry.ts declara 400, 401, 403, 409, 413, 415 e 500 nessa
operação, mas omite o 404 do vínculo inexistente. A rota permanece parcial.
A correção proposta é documentar esse status no registro, regenerar o
OpenAPI e validar o gate histórico, preservando o runtime. A publicação
de uma alteração do contrato histórico fica para revisão explícita.

### Provas de encerramento vinculadas nesta execução

| Operações | Teste comprobatório e requisito local |
| --- | --- |
| GET /api/veiculos | veiculos-contract.test.ts, "listagem de veículos prova DTO exato com fixture, perfis e falha segura"; "piloto preserva perfis efetivos, conta inativa e método/Allow antes de autenticação". Catálogo global, sem proprietário individual ou escrita. |
| POST /api/veiculos, PUT/PATCH/DELETE /api/veiculos/{id} | veiculos-contract.test.ts, "$method veículo classifica os erros próprios e mantém estado após rejeição". DTO, persistência ou remoção real, ausência de alterações paralelas, preservação após erro e conflitos de placa. FK em DELETE mantém 500 legado em prova anterior no mesmo arquivo. |
| GET e PUT /api/veiculos/{id}/foto | veiculos-foto-retry.test.ts, "foto aceita antes da perda da resposta é relida e reenviada sem duplicar a chave". Sessão, perfil, ausência de veículo, mídia inválida, limite, ausência da foto, falha de transporte e reconciliação. A foto usa chave do veículo, sem dono por sessão. O provedor simulado permite comprovação local; políticas e disponibilidade efetivas de Storage permanecem externas. |
| GET /api/motoristas | motoristas-disponibilidade-s10.test.ts, "listagem de motoristas entrega DTO do contrato e projeção SVO sem CPF ou telefone". SVO também fica sem e-mail. Catálogo global e leitura sem escrita. |
| PUT/PATCH/DELETE /api/motoristas/{id} | motoristas-disponibilidade-s10.test.ts, "%s motorista valida perfil, falhas e pós-estado do cadastro". Edição parcial, conflito de CNH e remoção sem vínculos. "DELETE preserva motorista com trilha de disponibilidade" cobre 409 aplicável ao DELETE. |
| GET escala, impedimentos e transições de motorista | motoristas-disponibilidade-s10.test.ts, "GET $recurso valida cadastro real, DTO e erros da consulta". Escopo administrativo no motorista informado. Não existe propriedade derivada de conta para essas consultas. |
| POST escala, impedimento, seus cancelamentos, inativação e reativação | motoristas-disponibilidade-s10.test.ts, "POST $recurso ($modo) preserva contrato, autoria e pós-estado". Persistência em tabela própria e auditoria, identidade do servidor e rejeição sem alteração. Cancelar verifica vínculo entre registro e recurso; o teste "404 para motorista inexistente e registro de outro motorista" preserva a prova de associação. |
| Listas paginadas, detalhe e histórico SVO/IML de solicitação e ordem; dashboard, filas e atividades SVO | veiculos-contract.test.ts, "SCRUM-146 consulta detalhes e históricos persistidos com autorização e respostas válidas" e "SCRUM-146/149: listas e dashboard validam HTTP, perfil efetivo e parâmetros". DTO exato, filtro, identidade e erros. Acesso de Atendente por função operacional, sem propriedade pessoal. |
| GET /api/svo/ordens-coleta, /api/svo/solicitacoes, /api/svo/ordens-coleta/minhas e /api/svo/ordens-coleta/minhas/{id} | svo-operacional.test.ts, "GET $path mantém formato e escopo próprios". Filas têm acesso por função. Listagem e detalhe do motorista usam sua atribuição e igualam 404 alheio e inexistente. Sem escrita. |
| GET /api/relatorios, /api/svo/relatorios e respectivos /recursos | relatorios-s10.test.ts, "GET $path confirma escopo, erros e formato dos filtros"; "%s retorna somente as linhas persistidas do recorte (%i)" e "5001 registros reais retornam 422 em vez de truncamento". Limite 422 pertence ao mesmo gerarRelatorio para Gestão e SVO. Os filtros aplicam perfis, sem propriedade individual ou persistência. |
| GET /api/manutencoes, /api/veiculos/{id}/manutencoes, /api/manutencoes/{id}, /api/manutencoes/{id}/historico | manutencoes-s10.test.ts, "GET $path confirma DTO real e respostas declaradas" e "GET filtra período inclusivo e busca literal, preserva total e lê IDs negativos e histórico". Escopo de Gestão e ETag no detalhe. Sem escrita. |
| GET /api/manutencoes/indicadores | manutencoes-indicadores-s10.test.ts, "rota literal protege perfis e valida query estrita antes da consulta"; "estoque deduplica status manual e ocorrências; filtros e ciclos preservam os recortes"; "falha real da soma NUMERIC retorna 500 genérico e preserva o identificador da requisição". Prova anterior reutilizada, com schema, SQL, validação, ausência de veículo, falha e ausência de escrita. |

Nas falhas 500 dirigidas, a injeção ocorre somente no limite interno;
os sucessos e pós-estados são avaliados no PostgreSQL isolado. Reuso do
mecanismo comum de observabilidade não dispensa o escopo funcional por
operação. A divergência do 404 do POST de motorista mantém essa operação
parcial até adequação compatível do contrato.

### Mutações institucionais e operacionais SVO

- Cadastro, edição, aprovação, rejeição, agendamento e reagendamento: `solicitacoes-http.test.ts`, cenário parametrizado `$acao institucional confirma DTO, autoria e limites de transporte`. O cenário `falha real da auditoria reverte as seis operações institucionais integralmente` cobre atomicidade.
- Despacho, início, etapa, conclusão e cancelamento: `svo-operacional.test.ts`, cenário parametrizado `PATCH $acao confirma estado e auditoria sem alterar registros a partir de erro`. Os cenários verificam estado e autoria persistidos e exercitam a atribuição pela sessão nas ações do motorista.

Resultado local: 83 de 119 operações comprovadas e 36 parciais. Cada linha parcial identifica a lacuna local.

### Atualização do contrato de cadastro de motorista

O registry, OpenAPI, inventário gerado e documentação registram o 404 de conta ausente. O cliente foi regenerado sem diff. O gate aceita somente a adição exata desse erro a partir da versão histórica. Os testes de conta inexistente e de cadastro com conta ativa em `motoristas-disponibilidade-s10.test.ts` confirmam 201, 400, 401, 403, 404, 405, 409, 413, 415 e 500, DTO, vínculo, primeira versão documental e autoria. A falha 500 é injetada no limite do handler e os demais casos usam a API real e o banco isolado. Resultado atualizado: 84 de 119 comprovadas e 35 parciais.


### Provas reaproveitáveis nas operações ainda parciais

| Operação ou conjunto | Teste existente e prova efetiva |
| --- | --- |
| GET de metadados e download de evidências de viagem | `viagens-evidencias-http.test.ts`: paginação, autorização, isolamento por vínculo e reatribuição, bytes privados e versões. |
| PATCH de correção e GET de correções de viagem | `viagens-correcao-http.test.ts`: correção registrada e versionada, versão concorrente, efeitos no odômetro, controle de conflito e rollback. |
| PATCH de validação de viagem | `viagens-validacao-http.test.ts`: perfil, estado, concorrência, autoria única e reversão quando a auditoria falha. |
| PATCH de início e conclusão de viagem | `viagens-execucao-http.test.ts`: atribuição, foto e quilometragem, concorrência, ocupação, auditoria e rollback do início. |
| GET de listagem, detalhe e abastecimentos do veículo | `abastecimentos-consultas-s9.test.ts`: recortes, formatos com e sem query, detalhe real, 401/403 e registro ausente. |
| GET e POST de comprovante de abastecimento | `abastecimentos-anexos-s9.test.ts`: escopo atual da conta, bytes, erros do provedor, limite de mídia, histórico e rollback. |
| POST de abastecimento | `abastecimentos-cadastro-s9.test.ts`: valores exatos, autoria ADM/Gestor, motorista nulo e reversão da falha de auditoria. |
| POST, PATCH e GET de documentos | `documentos-s9.test.ts`: primeira versão, edição, consulta com filtros, trilha, disputa de atualização e falha atômica. |
| POST, PUT e PATCH de usuários | `usuarios-sessao.test.ts`: cadastro, enum, preservação de hash, status concorrente e trilha de auditoria. |
| POST de sincronização de notificações | `notificacoes.test.ts`: avisos de vencimento gerados e sincronização idempotente. |

Os vínculos registram a prova disponível. O estado da linha continua parcial até conferir os requisitos de paridade ainda indicados para a operação.


### Provas dirigidas desta rodada

- Evidências de viagem em `viagens-evidencias-http.test.ts`: lista paginada e download privado, vínculo real e reatribuição, bytes preservados, 400 para entrada inválida, 401/403/404, Allow e 500 sanitizado. Cinco testes aprovados.
- Listagem, detalhe e histórico de abastecimento em `abastecimentos-consultas-s9.test.ts`: DTO, paginação, filtros, recurso ausente, perfis efetivos e respostas de erro. As três suítes dirigidas de abastecimentos passaram 38 testes.

Resultado da rodada: 89 de 119 comprovadas, 30 parciais.


### Paridade ainda aberta nas mutações da caixa

O registry publica 400 e 404 para as três mutações por uma declaração
comum. Em `POST /api/notificacoes/sincronizar`, o handler usa apenas o
usuário da sessão e retorna antes de consultar identificador. Em
`POST /api/notificacoes/ler-todas`, nenhum identificador é extraído da
rota literal. As guardas de 400 e 404 por ID são aplicáveis à leitura
individual. As duas rotas permanecem parciais enquanto essa divergência
documental e a prova integral de escopo e pós-estado não forem resolvidas.
O comportamento e o contrato dessas rotas foram preservados.


### Prova de Dashboard desta rodada

O cenário parametrizado em `dashboard-indicadores.test.ts` exercita
graficos, gestor e pendencias com DTO publicado, perfil permitido,
401/403, Allow e falha sanitizada. Os cenários já existentes conferem
período inválido onde o endpoint recebe filtros, totais e recortes reais,
CNHs e documentos pendentes. As três suítes dirigidas passaram 21 testes.
Resultado atualizado: 92 de 119 operações comprovadas e 27 parciais.


### Provas finais da SCRUM-206

- Usuários: POST, PUT e PATCH de status. `usuarios-sessao.test.ts` confirma DTO, papel atual, Allow, transporte, ausência, falha sanitizada, persistência e autoria. Doze testes aprovados.
- Documentos: listagem, pendências e alertas. `documentos-s9.test.ts` confirma DTO publicado, sucesso com Gestor, 401/403, Allow e 500 sanitizado. Alertas também valida query inválida.
- Notificações: `notificacoes.test.ts` confirma 200, 401, 405 e 500, escopo da sessão, caixa alheia preservada e releitura idempotente. A prova anterior de sincronização confirma a materialização real sem duplicidade. Nove testes aprovados. As duas operações permanecem parciais quanto à paridade dos retornos 400 e 404 publicados, sem caso de negócio que os produza nessas rotas literais. O dispatcher usa 404 para caminho ausente e 405 para método recusado, e a autenticação usa 401. O frontend valida o DTO de sucesso e usa o tratamento HTTP comum. Versões históricas já anunciam 400 e 404. Proposta mínima sujeita a autorização: remover as duas respostas somente dessas duas operações com transição histórica restrita e testes negativos. Preservar leitura por ID, runtime e consumidores.


- Documentos: POST e PATCH completam a prova HTTP com validação de transporte, ausência na edição, 401/403/405 e falha sanitizada. O cenário real confere DTO, primeira versão, autoria, concorrência e rollback. Vinte e três testes aprovados.
- Viagens: GET de correções, PATCH de correção e PATCH de validação. `viagens-correcao-http.test.ts` e `viagens-validacao-http.test.ts` completam os erros aplicáveis e Allow. Os cenários de banco comprovam autoria, versões, consistência do odômetro e rollback. Treze e cinco testes aprovados, respectivamente.


- Minhas Viagens: `viagens-consultas-http.test.ts` aplica o DTO e confirma segregação de duas atribuições reais, validação, perfil e erro seguro. Onze testes aprovados.
- Manutenções: `manutencoes-s10.test.ts` completa transporte com versão sintaticamente válida, escopo, Allow e ausências nas três escritas. Os cenários existentes conferem sucesso, concorrência, transições, trilha e rollback. Vinte e dois testes aprovados.
- SVO e IML: `svo-triagem.test.ts` confirma DTO de cadastro, validação, perfis, transporte, conflito e falha sanitizada. A triagem usa as fixtures persistidas e verifica rascunho, decisão, autoria, ordem somente para SVO e concorrência. O conflito de protocolo do cadastro foi exercitado por falha 23505 no limite do repositório. Oito testes aprovados.


- Viagens: POST confirma a viagem preexistente por DTO, idempotência e pós-estado. PATCH iniciar, concluir e encerrar confirmam DTO, propriedade, bytes, auditoria, liberação e ausência de gravação parcial. O alias encerrar usa o mesmo handler e a mesma ação de conclusão, com prova de concorrência e transporte por rota. Dezoito testes aprovados.
- Abastecimentos: POST confirma DTO, autoria, valores exatos, limite de corpo, rollback e conflito de quilometragem. GET/POST do comprovante comprovam Allow, bytes privados, autorização, vínculo pelo caminho, limites, fallback e rollback de auditoria. Trinta e seis testes aprovados.

Total final da comprovação local: 117 de 119 operações. As duas operações parciais são as mutações de notificações com divergência histórica de respostas.

### Consolidacao de 03/12/2026

A transicao contratual das duas rotas literais de notificacoes recebeu
autorizacao do lider tecnico e foi implementada.

Foram retiradas exclusivamente as respostas 400 e 404 de POST
/api/notificacoes/ler-todas e POST /api/notificacoes/sincronizar.
Permanecem 200, 401, 405 e 500. A rota individual por ID permanece
inalterada, assim como o runtime, autenticacao e perfis.

OpenAPI, inventario e cliente foram regenerados pelos scripts oficiais.
API Check e Client Check terminaram com exit 0.

Os 40 testes contratuais passaram em duas execucoes dirigidas,
incluindo as duas novas provas de transicao restrita e rejeicao
de alteracoes adicionais.

As duas divergencias documentais restantes foram resolvidas.
A matriz local anterior de 117/119 passa a 119/119 quanto a
paridade documentada e provas locais acumuladas, sem representar
homologacao integral em producao.
