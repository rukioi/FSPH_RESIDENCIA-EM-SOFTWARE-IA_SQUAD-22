import { manutencoesSchemas, consultaIndicadoresManutencao, consultaManutencao, consultaManutencaoVeiculo, consultaHistoricoManutencao } from '../../modules/manutencoes/manutencoes.schemas.js';
import { consultaFornecedores, fornecedoresSchemas } from '../../modules/fornecedores/fornecedores.schemas.js';
  import { evidenciaMetadadosSchema } from '../../modules/viagens/viagens.evidencias.schemas.js';
  import { anexosSchemas, registroId, tipoRegistro } from '../../modules/anexos/anexos.schemas.js';
  import { anotacoesSchemas, tipoNota } from '../../modules/anotacoes/anotacoes.schemas.js';
  import { dashboardConsolidadoSchemas, notaDashboardConsolidado } from '../../modules/dashboard/dashboard.consolidado.schemas.js';
  import { z } from 'zod';
  import { viagensSchemas, statusViagemSchema } from '../../modules/viagens/viagens.schemas.js';
  import { relatoriosSchemas, consultaRelatorioSchema } from '../../modules/relatorios/relatorios.schemas.js';
  import { notificacoesSchemas } from '../../modules/notificacoes/notificacoes.schemas.js';
  import {parametrosPeriodoDashboard,notasDashboardPeriodo} from '../../modules/dashboard/dashboard.indicadores.schemas.js';
  import { erro, erroString, erroSvo, sucessoExclusao, gestor, consultaFrota, meta as schemasMeta } from './schemas.js';
  import { veiculosSchemas } from '../../modules/veiculos/veiculos.schemas.js';
  import { authSchemas } from '../../modules/auth/auth.schemas.js';
  import { usuariosSchemas } from '../../modules/usuarios/usuarios.schemas.js';
  import { auditoriaSchemas } from '../../modules/auditoria/auditoria.schemas.js';
  import { motoristasSchemas } from '../../modules/motoristas/motoristas.schemas.js';
  import { motoristasDisponibilidadeSchemas } from '../../modules/motoristas/motoristas.disponibilidade.schemas.js';
  import { abastecimentosSchemas, notasListagemAbastecimentos, parametrosAbastecimentos, notaIndicadoresAbastecimentos, parametrosIndicadoresAbastecimentos } from '../../modules/abastecimentos/abastecimentos.schemas.js';
  import { alertasDocumentais, gestaoDocumentalSchemas, parametrosDocumentais, tipoDocumental } from '../../modules/documentos/documentos.gestao.schemas.js';
  import { documentosSchemas } from '../../modules/documentos/documentos.schemas.js';
  import { dashboardSchemas } from '../../modules/dashboard/dashboard.schemas.js';
  import { svoSchemas } from '../../modules/svo/svo.schemas.js';
  import { perfisAcompanhamentoSvo, queryAcompanhamentoSvo, svoConsultasSchemas } from '../../modules/svo/svo.consultas.schemas.js';
  import { svoDashboardSchemas } from '../../modules/svo/svo.dashboard.schemas.js';
  import { svoOperacionalSchemas } from '../../modules/svo/svo.operacional.schemas.js';
  import { solicitacoesSchemas, statusSolicitacao, idRecursoSchema, perfisCriacaoSolicitacao } from '../../modules/solicitacoes/solicitacoes.schemas.js';
  import { dataHoraInstitucionalSchema } from '../../modules/solicitacoes/solicitacoes.datas.js';
  import { multasSchemas, parametrosMultas } from '../../modules/multas/multas.schemas.js';

  export const schemas = { ...fornecedoresSchemas, ...dashboardConsolidadoSchemas, ...anotacoesSchemas, ...anexosSchemas, ListaEvidenciasViagem:z.object({data:z.array(evidenciaMetadadosSchema),meta:schemasMeta}), EvidenciaArquivo:z.string(), ...viagensSchemas, ...relatoriosSchemas, ...notificacoesSchemas, Erro: erro, ErroString: erroString, ErroSvo: erroSvo,
    ErroUsuario: z.union([erro, erroString]), ErroOperacionalSvo: z.union([erro, erroSvo]), Exclusao: sucessoExclusao,
    ...veiculosSchemas, ...authSchemas, ...usuariosSchemas, ...auditoriaSchemas, ...motoristasSchemas, ...motoristasDisponibilidadeSchemas,
    ...abastecimentosSchemas, ...documentosSchemas, ...gestaoDocumentalSchemas, ...multasSchemas, AlertasDocumentais: alertasDocumentais, ...dashboardSchemas, ...svoSchemas, ...svoConsultasSchemas, ...svoDashboardSchemas, ...svoOperacionalSchemas, ...solicitacoesSchemas, ...manutencoesSchemas };
  export type SchemaName = keyof typeof schemas;
  export type Modulo = 'fornecedores' | 'manutencoes' | 'anotacoes'| 'anexos'| 'viagens'|'relatorios'|'notificacoes'|'auth'|'usuarios'|'auditoria'|'dashboard'|'svo'|'veiculos'|'motoristas'|'abastecimentos'|'documentos'|'multas'|'solicitacoes';
  export interface Operacao {
    id: string; modulo: Modulo; method: 'get'|'post'|'put'|'patch'|'delete'; path: string;
    perfis: string[]; response: SchemaName; status: number; body?: SchemaName;
    errors: number[]; runtimeValidation?:boolean;
    multipart?: boolean; errorSchema?: SchemaName; notes: string; query?: { name: string; required: boolean; schema: z.ZodType }[];
  }
  const op = (modulo: Modulo, method: Operacao['method'], path: string, response: SchemaName,
    perfis: string[], options: Partial<Omit<Operacao,'modulo'|'method'|'path'|'response'|'perfis'>> = {}): Operacao => ({
    id: modulo + '_' + method + '_' + path.replace(/\W+/g,'_'), modulo, method, path, response, perfis,
    status: method === 'post' && modulo !== 'auth' ? 201 : 200,
    errors: [...(method !== 'get' && method !== 'delete' ? [400,413,415] : []), ...(perfis.length ? [401,403] : []),500],
    notes: 'Formato atual preservado; query params não declarados são ignorados.', ...options,
  });

const parametrosManutencao = (schema: typeof consultaIndicadoresManutencao | typeof consultaManutencao | typeof consultaManutencaoVeiculo | typeof consultaHistoricoManutencao) =>
  Object.entries(schema.shape).map(([name, value]) => ({ name, required: false, schema: value }));
const errosEscritaManutencao = [400, 401, 403, 404, 409, 413, 415, 500];
  export const operations: Operacao[] = [
    op('fornecedores','get','/api/fornecedores','ListaFornecedores',gestor,{
      runtimeValidation:true, errors:[400,401,403,500],
      query:Object.entries(consultaFornecedores.shape).map(([name,schema])=>({name,required:false,schema})),
      notes:'Busca por razão social, nome fantasia ou CNPJ. Situação opcional. Paginação por razão social e ID com total filtrado.'}),
    op('fornecedores','get','/api/fornecedores/{id}','DetalheFornecedor',gestor,{
      runtimeValidation:true, errors:[400,401,403,404,500], notes:'Fornecedor com lista e total dos veículos locados vinculados.'}),
    op('fornecedores','post','/api/fornecedores','RespostaFornecedor',gestor,{
      body:'CriarFornecedor', runtimeValidation:true, errors:[400,401,403,409,413,415,500],
      notes:'CNPJ numérico ou alfanumérico validado e normalizado. Ativo por padrão. Autor da sessão.'}),
    op('fornecedores','patch','/api/fornecedores/{id}','RespostaFornecedor',gestor,{
      body:'EditarFornecedor', runtimeValidation:true, errors:[400,401,403,404,409,413,415,500],
      notes:'Edição parcial, incluindo situação cadastral. Preserva veículos vinculados. Autor da sessão.'}),
    op('viagens','post','/api/viagens','DetalheViagem',gestor,{status:200,body:'CriarViagem',runtimeValidation:true,errors:[400,401,403,404,409,413,415,500],notes:'Retorna viagem criada no agendamento; pedido sem viagem exige analise manual.'}),
    op('viagens','get','/api/viagens/pendentes-validacao','ListaViagens',gestor,{runtimeValidation:true,errors:[400,401,403,500],notes:'Viagens concluidas ainda nao validadas, com paginacao.',query:[{name:'pagina',required:false,schema:z.string().regex(/^[1-9]\d*$/)},{name:'limit',required:false,schema:z.string().regex(/^[1-9]\d*$/)}]}),
    op('viagens','patch','/api/viagens/{id}/encerrar','RespostaExecucaoViagem',['MOTORISTA'],{body:'ExecutarViagem',runtimeValidation:true,errors:[400,401,403,404,409,413,415,500],notes:'Encerra a viagem com quilometragem e foto obrigatorias.'}),
    op('viagens','get','/api/viagens/{id}/evidencias','ListaEvidenciasViagem',['ADM','GESTOR_FROTA','MOTORISTA'],{runtimeValidation:true,errors:[400,401,403,404,500],notes:'Metadados paginados de uma viagem acessível, sem bytes.',query:[{name:'page',required:false,schema:z.string().regex(/^[1-9]\d*$/)},{name:'limit',required:false,schema:z.string().regex(/^[1-9]\d*$/)}]}),
    op('viagens','get','/api/viagens/evidencias/{id}','EvidenciaArquivo',['ADM','GESTOR_FROTA','MOTORISTA'],{runtimeValidation:true,errors:[400,401,403,404,500],notes:'Download autenticado da evidência; motorista apenas da viagem atribuída.'}),
    op('viagens','get','/api/viagens','ListaViagens',gestor,{runtimeValidation:true,errors:[400,401,403,500],notes:'Viagens institucionais por status e período de início real; ordem id DESC, paginação. Datas ISO com offset; intervalo [inicio,fim).',query:[{name:'page',required:false,schema:z.string().regex(/^[1-9]\d*$/)},{name:'limit',required:false,schema:z.string().regex(/^[1-9]\d*$/)},{name:'status',required:false,schema:statusViagemSchema},{name:'motoristaId',required:false,schema:idRecursoSchema},{name:'inicio',required:false,schema:dataHoraInstitucionalSchema},{name:'fim',required:false,schema:dataHoraInstitucionalSchema}]}),
    op('viagens','get','/api/viagens/{id}','DetalheViagem',['ADM','GESTOR_FROTA','MOTORISTA'],{runtimeValidation:true,errors:[400,401,403,404,500],notes:'Motorista somente da viagem atribuída; ausente ou inacessível retorna 404.'}),
    op('viagens','get','/api/viagens/{id}/historico','HistoricoViagem',['ADM','GESTOR_FROTA','MOTORISTA'],{runtimeValidation:true,errors:[400,401,403,404,500],notes:'Eventos reais de execução e validação com vínculo à solicitação; ordem data_hora e id. Sem inferir fuso dos registros de auditoria.',query:[{name:'page',required:false,schema:z.string().regex(/^[1-9]\d*$/)},{name:'limit',required:false,schema:z.string().regex(/^[1-9]\d*$/)}]}),
    op('viagens','patch','/api/viagens/{id}/corrigir-quilometragem','RespostaCorrecaoViagem',gestor,{body:'CorrigirQuilometragem',runtimeValidation:true,errors:[400,401,403,404,409,413,415,500],notes:'Somente concluída; justificativa obrigatória. A confirmação explícita só permite atualizar o odômetro em última leitura verificável; divergências retornam 409.'}),
    op('viagens','get','/api/viagens/{id}/correcoes','ListaCorrecoesViagem',gestor,{runtimeValidation:true,errors:[400,401,403,404,500],notes:'Versões de correção em ordem crescente, com justificativa e responsável.',query:[{name:'page',required:false,schema:z.string().regex(/^[1-9]\d*$/)},{name:'limit',required:false,schema:z.string().regex(/^[1-9]\d*$/)}]}),
    op('viagens','patch','/api/viagens/{id}/validar','ValidacaoViagem',gestor,{runtimeValidation:true,errors:[400,401,403,404,409,500],notes:'Somente viagem concluída ainda não validada. Ator pela sessão; validação e auditoria na mesma transação.'}),
    ...(['iniciar','concluir'] as const).map(acao=>op('viagens','patch',`/api/viagens/{id}/${acao}`,'RespostaExecucaoViagem',['MOTORISTA'],{body:'ExecutarViagem',runtimeValidation:true,errors:[400,401,403,404,409,413,415,500],notes:'Exclusivo do motorista atribuído; quilometragem e foto JPEG/PNG obrigatórias, até 1 MiB. Transição, evidência e auditoria atômicas.'})),
    op('viagens','get','/api/viagens/minhas','ListaMinhasViagens',['MOTORISTA'],{
      runtimeValidation:true, errors:[400,401,403,500], notes:'Viagens institucionais vinculadas ao motorista da sessão. Paginação ordenada por id decrescente. Não inclui ordens SVO.',
      query:[{name:'page',required:false,schema:z.string().regex(/^[1-9]\d*$/)},{name:'limit',required:false,schema:z.string().regex(/^[1-9]\d*$/)},
        {name:'status',required:false,schema:statusViagemSchema}]}),
    op('notificacoes','get','/api/motorista/notificacoes','ListaNotificacoes',['MOTORISTA'],{runtimeValidation:true,errors:[400,401,403,500],notes:'Caixa individual do motorista.',query:[{name:'pagina',required:false,schema:z.string().regex(/^[1-9]\d*$/)},{name:'lida',required:false,schema:z.enum(['true','false'])}]}),
    op('notificacoes','patch','/api/motorista/notificacoes/{id}/lida','NotificacoesAtualizadas',['MOTORISTA'],{runtimeValidation:true,errors:[400,401,403,404,500],notes:'Leitura idempotente da notificacao propria.'}),
    ...(['/api/relatorios', '/api/svo/relatorios'] as const).flatMap(path => {
      const perfis = path.includes('/svo/') ? ['ATENDENTE_SVO'] : gestor;
      return [
        op('relatorios','get',path,'RespostaRelatorio',perfis,{
          runtimeValidation:true,errors:[400,401,403,422,500],
          notes:'Relatório completo até 5000 linhas; sem truncamento. inicio/fim YYYY-MM-DD inclusivos, até 366 dias; query estrita sem duplicatas. Frota: tipo obrigatório exceto svo. SVO: tipo=svo (padrão), exclusivo ATENDENTE_SVO. Exportações do snapshot validado na tela. Veja docs/api/relatorios.md.',
          query:Object.entries(consultaRelatorioSchema.shape).map(([name,schema]) => ({name,required:['inicio','fim'].includes(name) || name==='tipo' && !path.includes('/svo/'),schema})),
        }),
        op('relatorios','get',path+'/recursos','RecursosRelatorios',perfis,{
          runtimeValidation:true,errors:[400,401,403,500],notes:'Catálogo mínimo de veículo/motorista para filtros; não aceita query. Sem CPF, CNH ou contato.',
        }),
      ];
    }),
    op('notificacoes','get','/api/notificacoes','ListaNotificacoes',['ADM','GESTOR_FROTA','SOLICITANTE_INTERNO','MOTORISTA','ATENDENTE_SVO'],{
      runtimeValidation:true,errors:[400,401,500],notes:'Caixa individual por sessão atual; ordem criadoEm DESC,id DESC. Query estrita. GET não materializa alertas.',
      query:[{name:'page',required:false,schema:z.string().regex(/^[1-9]\d*$/)},{name:'limit',required:false,schema:z.string().regex(/^[1-9]\d*$/)},
        {name:'filtro',required:false,schema:z.enum(['todas','nao-lidas','lidas'])}]}),
    ...(['/api/notificacoes/ler-todas','/api/notificacoes/{id}/ler','/api/notificacoes/sincronizar'] as const).map(path=>
      op('notificacoes','post',path,'NotificacoesAtualizadas',['ADM','GESTOR_FROTA','SOLICITANTE_INTERNO','MOTORISTA','ATENDENTE_SVO'],{
        runtimeValidation:true,status:200,errors:path==='/api/notificacoes/{id}/ler'?[400,401,404,500]:[401,500],notes:'Sem corpo; destinatário sempre pela sessão. Leitura idempotente. Sincronizar materializa vencimentos até 30 dias apenas para ADM/Gestor; chave por validade/fase impede duplicatas.'})),
    op('solicitacoes','get','/api/solicitacoes-viagem/{id}','RespostaDetalheSolicitacaoViagem',['ADM','GESTOR_FROTA','SOLICITANTE_INTERNO'],{
      errors:[400,401,403,404,500],notes:'Solicitante acessa somente pedido próprio; ausente/inacessível recebe o mesmo 404. Dados mínimos, finalidade/retorno/recursos legados podem ser null.'}),
    op('solicitacoes','get','/api/solicitacoes-viagem/{id}/historico','RespostaHistoricoSolicitacaoViagem',['ADM','GESTOR_FROTA','SOLICITANTE_INTERNO'],{
      errors:[400,401,403,404,500],notes:'Vínculo estruturado log_atividade.solicitacao_viagem_id; sem busca textual ou backfill. data_hora ASC NULLS LAST, id ASC. page=1,limit=20 máximo100. Solicitante não recebe responsável interno. Auditoria sem fuso, sem inferência de offset histórico.',
      query:[{name:'page',required:false,schema:z.string().regex(/^[1-9]\d*$/)},{name:'limit',required:false,schema:z.string().regex(/^[1-9]\d*$/)}]}),
    op('solicitacoes','get','/api/solicitacoes-viagem/agenda','RespostaAgendaViagem',gestor,{
      errors:[400,401,403,500],notes:'Período inicio/fim ISO com offset, até 31 dias. Só AGENDADA intersectando [inicio,fim). page=1, limit=20 (máximo 100). Dados mínimos e recursos; retorno legado ausente é null, sem fim presumido.',
      query:[{name:'inicio',required:true,schema:dataHoraInstitucionalSchema},{name:'fim',required:true,schema:dataHoraInstitucionalSchema},
        {name:'page',required:false,schema:z.string().regex(/^[1-9]\d*$/)},{name:'limit',required:false,schema:z.string().regex(/^[1-9]\d*$/)}]}),
    op('solicitacoes','get','/api/solicitacoes-viagem/disponibilidade','RespostaDisponibilidadeViagem',gestor,{
      errors:[400,401,403,500],notes:'inicio/fim ISO com offset, até 31 dias. Recursos DISPONIVEL sem reservas institucionais conflitantes ou SVO ativo. Consulta informativa, não garante reserva. Query estrita; sem paginação.',
      query:[{name:'inicio',required:true,schema:dataHoraInstitucionalSchema},{name:'fim',required:true,schema:dataHoraInstitucionalSchema}]}),
    op('solicitacoes','post','/api/solicitacoes-viagem/{id}/reagendar','RespostaAgendamentoSolicitacaoViagem',gestor,{
      status:200,body:'ReagendarSolicitacaoViagem',errors:[400,401,403,404,409,413,415,500],
      notes:'Somente AGENDADA; exige saída futura e intervalo válido. Corpo completo: saída, retorno, motoristaId e veiculoId. Mantém AGENDADA. Exclui própria reserva; bloqueia recursos antigos/novos ordenados; revalida conflitos e audita atomicamente.'}),
    op('solicitacoes','patch','/api/solicitacoes-viagem/{id}','RespostaSolicitacaoViagem',gestor,{
      status:200, body:'EditarSolicitacaoViagem', errors:[400,401,403,404,409,413,415,500],
      notes:'PATCH estrito e não vazio: origem, destino, finalidade, dataHoraSaida e qtdPassageiros. PENDENTE permanece PENDENTE; APROVADA retorna a PENDENTE. Outros estados:409. Edição e auditoria atômicas sob bloqueio de linha. Sem cancelamento ou edição de recursos/retorno.'}),
    op('solicitacoes','post','/api/solicitacoes-viagem/{id}/agendar','RespostaAgendamentoSolicitacaoViagem',gestor,{
      status:200, body:'AgendarSolicitacaoViagem', errors:[400,401,403,404,409,413,415,500],
      notes:'Somente APROVADA → AGENDADA. Saída vem do pedido; retorno posterior normalizado para America/Maceio. Intervalo [saída, retorno), recursos DISPONIVEL e sem conflito institucional/SVO. Reserva e auditoria atômicas.'}),
    op('solicitacoes','post','/api/solicitacoes-viagem/{id}/aprovar','RespostaDecisaoSolicitacaoViagem',gestor,{
      status:200, errors:[400,401,403,404,409,500], notes:'Sem corpo (conteúdo recebido é ignorado). Somente PENDENTE → APROVADA; decisão e auditoria na mesma transação com bloqueio de linha. Não agenda nem aloca recursos.'}),
    op('solicitacoes','post','/api/solicitacoes-viagem/{id}/rejeitar','RespostaDecisaoSolicitacaoViagem',gestor,{
      status:200, body:'RejeitarSolicitacaoViagem', errors:[400,401,403,404,409,413,415,500], notes:'Corpo estrito {motivo}, texto não vazio após trim. Somente PENDENTE → REPROVADA. Motivo persistido; ator pela sessão; auditoria transacional sem motivo privado na descrição.'}),
    op('solicitacoes','post','/api/solicitacoes-viagem','RespostaSolicitacaoViagem',perfisCriacaoSolicitacao,{
      body:'CriarSolicitacaoViagem', errors:[400,401,403,404,409,413,415,500],
      notes:'Corpo estrito; identidade pela sessão; PENDENTE. Código armazenado TRP-n, apresentação #TRP-n. Saída normalizada para America/Maceio sem fuso no banco. Criação e auditoria atômicas.'}),
    op('solicitacoes','get','/api/solicitacoes-viagem','ListaSolicitacoesViagem',['SOLICITANTE_INTERNO','GESTOR_FROTA','ADM'],{
      errors:[400,401,403,500], notes:'Solicitante vê somente seus pedidos; ADM/Gestor veem todos. id DESC. Query estrita, sem duplicatas; page=1, limit=20 (máximo 100). Horários históricos presumidos locais, sem conversão. Finalidade antiga pode ser null.',
      query:[{name:'page',required:false,schema:z.string().regex(/^[1-9]\d*$/)},
        {name:'limit',required:false,schema:z.string().regex(/^[1-9]\d*$/)},
        {name:'status',required:false,schema:statusSolicitacao}]}),
    op('auth','post','/api/auth/login','Login',[],{body:'Credenciais',errors:[400,401,413,415,429,500]}),
    op('auth','get','/api/auth/sessao','Sessao',['ADM','GESTOR_FROTA','ATENDENTE_SVO','MOTORISTA','SOLICITANTE_INTERNO'],{errors:[401,500]}),
    op('usuarios','get','/api/admin/usuarios','Usuarios',['ADM']),
    op('usuarios','post','/api/admin/usuarios','Usuario',['ADM'],{body:'CriarUsuario',errorSchema:'ErroUsuario'}),
    op('usuarios','put','/api/admin/usuarios/{id}','Usuario',['ADM'],{body:'EditarUsuario',errors:[400,401,403,404,413,415,500],errorSchema:'ErroUsuario',notes:'PUT parcial. Barra final opcional.'}),
    op('usuarios','patch','/api/admin/usuarios/{id}/status','UsuarioStatus',['ADM'],{body:'StatusUsuario',errors:[400,401,403,404,413,415,500],errorSchema:'ErroUsuario',notes:'Estado explícito idempotente; barra final opcional.'}),
    op('auditoria','get','/api/admin/auditoria/logs','Auditoria',['ADM'],{errors:[400,401,403,500],notes:'Sem page/limit retorna array legado com email. Com qualquer parâmetro de paginação retorna DTO mínimo; defaults page=1, limit=20, max=100. Duplicatas/offset inseguro:400.',query:[
      {name:'page',required:false,schema:z.string().regex(/^[1-9]\d*$/)}, {name:'limit',required:false,schema:z.string().regex(/^[1-9]\d*$/)}]}),
    op('dashboard','get','/api/dashboard','DashboardConsolidado',['ADM','GESTOR_FROTA','ATENDENTE_SVO'],{
      runtimeValidation:true,query:parametrosPeriodoDashboard,errors:[400,401,403,500],notes:notaDashboardConsolidado}),
    ...(['Graficos','PendenciasDashboard','DashboardGestor'] as const).map((s,i)=>op('dashboard','get',
      ['/api/dashboard/graficos','/api/dashboard/pendencias','/api/dashboard/gestor'][i],
      i===0?'GraficosPeriodo':i===2?'DashboardGestorIndicadores':s,gestor,
      i!==1?{runtimeValidation:true,query:parametrosPeriodoDashboard,errors:[400,401,403,500],notes:notasDashboardPeriodo}:{})),
    // SCRUM-132/145/147/148 — capacidades, vínculo por motorista e execução auditada.
    op('svo','get','/api/svo/recursos-disponiveis','RecursosDisponiveisSvo',['ATENDENTE_SVO'],{
      errors:[400,401,403,500],notes:'Disponibilidade informativa: S10 própria Chevrolet com cadastro coerente, lotação ativa 0/4..4/4; CNH válida, motorista autenticável, documentos vencidos e reservas bloqueiam. Revalidar no PATCH de despacho.'}),
    op('svo','get','/api/svo/veiculos/{id}/ocupacao','OcupacaoSvo',['ATENDENTE_SVO'],{
      errors:[400,401,403,404,500],notes:'Lotação ativa calculada pela soma de quantidade_corpos de ordens despachadas e em transporte; liberada na conclusão/cancelamento.'}),
    op('svo','get','/api/svo/ordens-coleta/minhas','MinhasOrdensSvo',['MOTORISTA'],{
      errors:[400,401,403,500],notes:'Somente ordens vinculadas a motorista.usuario_id da sessão; até 100 ordens por id DESC, sem paginação nem parâmetros de consulta; a lista pode estar truncada; sem dados médicos/pessoais do solicitante.'}),
    op('svo','get','/api/svo/ordens-coleta/minhas/{id}','MinhaOrdemSvo',['MOTORISTA'],{
      errors:[400,401,403,404,500],notes:'Ordem própria mínima; IDs não vinculados retornam 404 indistinguível.'}),
    op('svo','patch','/api/svo/ordens-coleta/{id}/iniciar','OrdemExecucaoSvo',['MOTORISTA'],{
      body:'IniciarOrdemSvo',errors:[400,401,403,404,409,413,415,500],
      notes:'Exige atribuição do motorista e EM_DESLOCAMENTO ainda não iniciada; grava km inicial, data e auditoria.'}),
    op('svo','patch','/api/svo/ordens-coleta/{id}/etapa','OrdemExecucaoSvo',['MOTORISTA'],{
      errors:[400,401,403,404,409,500],notes:'EM_DESLOCAMENTO iniciada -> EM_TRANSPORTE, com log transacional.'}),
    op('svo','patch','/api/svo/ordens-coleta/{id}/concluir','OrdemExecucaoSvo',['MOTORISTA'],{
      body:'ConcluirOrdemSvo',errors:[400,401,403,404,409,413,415,500],
      notes:'EM_TRANSPORTE -> CONCLUIDA; km final não inferior ao inicial; libera lotação e audita.'}),
    op('svo','patch','/api/svo/ordens-coleta/{id}/cancelar','OrdemExecucaoSvo',['ATENDENTE_SVO'],{
      body:'CancelarOrdemSvo',errors:[400,401,403,404,409,413,415,500],
      notes:'Atendente cancela ordem ainda aberta; liberação de lotação pela exclusão do estado ativo.'}),
    op('svo','get','/api/svo/ordens-coleta','OrdensSvo',['ATENDENTE_SVO'],{errors:[400,401,403,500],errorSchema:'ErroOperacionalSvo',
      query:[{name:'status',required:true,schema:z.literal('AGUARDANDO_DESPACHO')}],notes:'status público AGUARDANDO_DESPACHO consulta PENDENTE_ALOCACAO no banco. Array direto; sem paginação.'}),
    op('svo','get','/api/svo/solicitacoes','SolicitacoesSvo',['ATENDENTE_SVO'],{
      errors:[400,401,403,500],errorSchema:'ErroOperacionalSvo',
      query:[{name:'status',required:false,schema:schemas.StatusTriagem}],
      notes:'Consulta inicial limitada a 20 registros com protocolo, estado e data. Filtros avançados, detalhes e paginação: SCRUM-146.'}),
    op('svo','post','/api/svo/solicitacoes','SolicitacaoSvo',['ATENDENTE_SVO'],{
      body:'CriarSolicitacaoSvo',errors:[400,401,403,409,413,415,500],errorSchema:'ErroOperacionalSvo',
      notes:'Registra somente a ocorrência telefônica em AGUARDANDO_TRIAGEM; nenhuma ordem até confirmação SVO na SCRUM-131.'}),
    op('svo','patch','/api/svo/solicitacoes/{id}/triagem','TriagemParcialSvo',['ATENDENTE_SVO'],{
      body:'SalvarTriagemParcialSvo',errors:[400,401,403,404,409,413,415,500],errorSchema:'ErroOperacionalSvo',
      notes:'Salva triagem parcial sem decisão ou ordem. Apenas AGUARDANDO_TRIAGEM.'}),
    op('svo','post','/api/svo/solicitacoes/{id}/triagem','TriagemFinalSvo',['ATENDENTE_SVO'],{
      body:'FinalizarTriagemSvo',status:200,errors:[400,401,403,404,409,413,415,500],errorSchema:'ErroOperacionalSvo',
      notes:'Decisão SVO/IML transacional. SVO exige quantidadeCorpos de 1 a 4 e gera uma ordem; IML não gera ordem. Nova decisão após finalização: 409.'}),
    op('svo','patch','/api/svo/ordens-coleta/{id}/despachar','OrdemDespachada',['ATENDENTE_SVO'],{body:'DespacharSvo',errors:[400,401,403,404,409,413,415,500],errorSchema:'ErroOperacionalSvo'}),
    op('svo','get','/api/svo/acompanhamento','ListaAcompanhamentoSvo',perfisAcompanhamentoSvo,{
      runtimeValidation:true, errors:[400,401,403,500], query:queryAcompanhamentoSvo,
      notes:'RF53: protocolo e estados distintos de triagem e ordem, paginados. Consulta gerencial sem dados pessoais ou clínicos.'}),
    op('svo','get','/api/svo/solicitacoes-adm','ListaSolicitacoesSvoAdm',['ADM'],{
      runtimeValidation:true, errors:[400,401,403,500], notes:'Consulta administrativa somente leitura, com dados mínimos de identificação; sem telefone, endereço detalhado ou dados clínicos.',
      query:[{name:'page',required:false,schema:z.string().regex(/^[1-9]\d*$/)},
        {name:'limit',required:false,schema:z.string().regex(/^[1-9]\d*$/)},
        {name:'status',required:false,schema:schemas.StatusTriagem},
        {name:'inicio',required:false,schema:z.string().regex(/^\d{4}-\d{2}-\d{2}$/)},
        {name:'fim',required:false,schema:z.string().regex(/^\d{4}-\d{2}-\d{2}$/)},
        {name:'busca',required:false,schema:z.string().max(120)}]}),
    op('svo','get','/api/svo/solicitacoes/paginadas','ListaSolicitacoesSvoPaginada',['ATENDENTE_SVO'],{
      errors:[400,401,403,500], notes:'SCRUM-146: lista paginada sem dados pessoais; datas civis inclusivas, filtro status e ordenação determinística.',
      query:[{name:'page',required:false,schema:z.string().regex(/^[1-9]\d*$/)},
        {name:'limit',required:false,schema:z.string().regex(/^[1-9]\d*$/)},
        {name:'status',required:false,schema:schemas.StatusTriagem},
        {name:'inicio',required:false,schema:z.string().regex(/^\d{4}-\d{2}-\d{2}$/)},
        {name:'fim',required:false,schema:z.string().regex(/^\d{4}-\d{2}-\d{2}$/)}]}),
    op('svo','get','/api/svo/solicitacoes/{id}','DetalheSolicitacaoSvo',['ATENDENTE_SVO'],{
      errors:[400,401,403,404,500],notes:'SCRUM-146: detalhe restrito ao atendente; recupera rascunho salvo sem finalizar decisão.'}),
    op('svo','get','/api/svo/solicitacoes/{id}/historico','HistoricoSvo',['ATENDENTE_SVO'],{
      errors:[400,401,403,404,500],notes:'SCRUM-146: somente eventos reais com descrições exatas da auditoria legada; sem eventos artificiais.',
      query:[{name:'page',required:false,schema:z.string().regex(/^[1-9]\d*$/)},
        {name:'limit',required:false,schema:z.string().regex(/^[1-9]\d*$/)}]}),
    op('svo','get','/api/svo/ordens-coleta/paginadas','ListaOrdensSvoPaginada',['ATENDENTE_SVO'],{
      errors:[400,401,403,500],notes:'SCRUM-146: lista paginada de ordens reais; preserva endpoint legado de despacho.',
      query:[{name:'page',required:false,schema:z.string().regex(/^[1-9]\d*$/)},
        {name:'limit',required:false,schema:z.string().regex(/^[1-9]\d*$/)},
        {name:'status',required:false,schema:z.enum(['PENDENTE_ALOCACAO','EM_DESLOCAMENTO','EM_TRANSPORTE','CONCLUIDA','CANCELADA'])}]}),
    op('svo','get','/api/svo/ordens-coleta/{id}','DetalheOrdemSvo',['ATENDENTE_SVO'],{
      errors:[400,401,403,404,500],notes:'SCRUM-146: detalhe operacional autorizado, sem observações médicas.'}),
    op('svo','get','/api/svo/ordens-coleta/{id}/historico','HistoricoSvo',['ATENDENTE_SVO'],{
      errors:[400,401,403,404,500],notes:'SCRUM-146: eventos auditados de geração de ordem realmente persistidos.',
      query:[{name:'page',required:false,schema:z.string().regex(/^[1-9]\d*$/)},
        {name:'limit',required:false,schema:z.string().regex(/^[1-9]\d*$/)}]}),
    op('svo','get','/api/svo/dashboard','DashboardOperacionalSvo',['ADM','ATENDENTE_SVO'],{
      errors:[400,401,403,500],notes:'SCRUM-149: IND-10..14 com fila atual independente do período, decisões por triado_em e distribuição por criado_em.',
      query:[{name:'periodo',required:false,schema:z.enum(['hoje','7d','30d'])}]}),
    op('svo','get','/api/svo/dashboard/filas','FilasOperacionaisSvo',['ATENDENTE_SVO'],{
      errors:[400,401,403,500],notes:'SCRUM-149: saldo real atual de triagem e despacho, mais 10 itens mínimos por fila.'}),
    op('svo','get','/api/svo/dashboard/atividades','AtividadesRecentesSvo',['ATENDENTE_SVO'],{
      errors:[400,401,403,500],notes:'SCRUM-149 IND-07: eventos SVO reais, sem dados pessoais; limite 1..50.',
      query:[{name:'limite',required:false,schema:z.string().regex(/^[1-9]\d*$/)}]}),
    op('veiculos','get','/api/veiculos/{id}/foto','FotoVeiculoResposta',consultaFrota,{errors:[401,403,404,500,503],notes:'Foto privada JPEG ou PNG, ou null quando ausente.'}),
    op('veiculos','put','/api/veiculos/{id}/foto','FotoVeiculoResposta',gestor,{body:'FotoVeiculoEntrada',errors:[400,401,403,404,413,415,500,503],notes:'Substitui foto privada; máximo 1 MiB.'}),
    op('veiculos','get','/api/veiculos','ListaVeiculos',consultaFrota,{notes:'Lista completa id DESC, sem paginação. Piloto validado em runtime.'}),
    op('veiculos','post','/api/veiculos','RespostaVeiculo',gestor,{body:'CriarVeiculo',errors:[400,401,403,404,409,413,415,500]}),
    ...(['put','patch'] as const).map(method=>op('veiculos',method,'/api/veiculos/{id}','RespostaVeiculo',gestor,
      {body:'EditarVeiculo',errors:[400,401,403,404,409,413,415,500],notes:'Alteração parcial; campos não suportados ignorados. Sem mudança de estados/disponibilidade.'})),
    op('veiculos','delete','/api/veiculos/{id}','ExclusaoVeiculo',gestor,{errors:[401,403,404,500],notes:'200 com data.success; FK 23503 ainda recebe 500 legado, não 409.'}),
    op('motoristas','get','/api/motoristas','Motoristas',consultaFrota),
    op('motoristas','post','/api/motoristas','RespostaMotorista',gestor,{body:'CriarMotorista',errors:[400,401,403,404,409,413,415,500]}),
    ...(['put','patch'] as const).map(method=>op('motoristas',method,'/api/motoristas/{id}','RespostaMotorista',gestor,{body:'EditarMotorista',errors:[400,401,403,404,409,413,415,500]})),
    op('motoristas','delete','/api/motoristas/{id}','Exclusao',gestor,{errors:[401,403,404,409,500]}),
    ...(['escalas','impedimentos'] as const).flatMap(recurso=>{
      const [lista,resposta,corpo]=recurso==='escalas'?['ListaEscalasMotorista','RespostaEscalaMotorista','CriarEscalaMotorista'] as const
        :['ListaImpedimentosMotorista','RespostaImpedimentoMotorista','CriarImpedimentoMotorista'] as const;
      const periodo={name:'inicio',required:false,schema:z.iso.datetime({offset:true})};
      return [
        op('motoristas','get',`/api/motoristas/{id}/${recurso}`,lista,gestor,{runtimeValidation:true,errors:[400,401,403,404,500],
          query:[{name:'page',required:false,schema:z.string().regex(/^[1-9]\d*$/)},{name:'limit',required:false,schema:z.string().regex(/^[1-9]\d*$/)},periodo,{...periodo,name:'fim'}],
          notes:'SCRUM-239. Ordem inicio DESC, id DESC. inicio/fim juntos filtram sobreposição com [inicio,fim). Lacuna entre registros VIGENTES é dado ausente, não folga nem disponibilidade.'}),
        op('motoristas','post',`/api/motoristas/{id}/${recurso}`,resposta,gestor,{body:corpo,runtimeValidation:true,errors:[400,401,403,404,409,413,415,500],
          notes:recurso==='escalas'?'SCRUM-239. Período [inicio,fim) EM_ESCALA/FORA_DE_ESCALA; autor e instante pelo servidor. 409 ESCALA_SOBREPOSTA.'
            :'SCRUM-239. FOLGA/AFASTADO, fim nulo = término não informado; sem campo clínico. 409 IMPEDIMENTO_SOBREPOSTO.'}),
        op('motoristas','post',`/api/motoristas/{id}/${recurso}/{registroId}/cancelamento`,resposta,gestor,{status:200,body:'CancelarRegistroMotorista',runtimeValidation:true,
          errors:[400,401,403,404,409,413,415,500],notes:'SCRUM-239. Cancela registro VIGENTE com motivo; não apaga. 409 REGISTRO_JA_CANCELADO.'}),
      ];
    }),
    op('motoristas','get','/api/motoristas/{id}/transicoes','ListaTransicoesMotorista',gestor,{runtimeValidation:true,errors:[400,401,403,404,500],
      query:[{name:'page',required:false,schema:z.string().regex(/^[1-9]\d*$/)},{name:'limit',required:false,schema:z.string().regex(/^[1-9]\d*$/)}],
      notes:'SCRUM-239. Histórico append-only em versão DESC; situacao.inativo deriva da última transição.'}),
    ...(['inativacao','reativacao'] as const).map(acao=>op('motoristas','post',`/api/motoristas/{id}/${acao}`,'RespostaTransicaoMotorista',gestor,{
      body:'MotivoTransicaoMotorista',runtimeValidation:true,errors:[400,401,403,404,409,413,415,500],
      notes:acao==='inativacao'?'SCRUM-239. Motivo obrigatório. Não altera conta, status nem reservas existentes; novas alocações são recusadas (MOTORISTA_IMPEDIDO). 409 MOTORISTA_JA_INATIVO.'
        :'SCRUM-239. Motivo obrigatório. 409 MOTORISTA_NAO_INATIVO.'})),
    op('abastecimentos','get','/api/abastecimentos/{id}/comprovante','ComprovanteAbastecimento',gestor,{errors:[401,403,404,500],notes:'PDF/JPEG/PNG privados: último anexo compartilhado, com fallback do comprovante legado. Acesso autenticado.'}),
    op('abastecimentos','get','/api/abastecimentos/indicadores','IndicadoresAbastecimentos',gestor,{
      runtimeValidation:true,query:parametrosIndicadoresAbastecimentos,errors:[400,401,403,404,500],
      notes:notaIndicadoresAbastecimentos}),
    op('abastecimentos','get','/api/abastecimentos','ListaAbastecimentos',gestor,{runtimeValidation:true,query:parametrosAbastecimentos,errors:[400,401,403,404,500],notes:notasListagemAbastecimentos}),
    op('abastecimentos','get','/api/abastecimentos/{id}','RespostaDetalheAbastecimento',gestor,{runtimeValidation:true,errors:[400,401,403,404,500],notes:'SCRUM-186: detalhe persistido, sem bytes do comprovante ou autoria inferida.'}),
    op('abastecimentos','get','/api/veiculos/{id}/abastecimentos','HistoricoAbastecimentos',gestor,{runtimeValidation:true,query:parametrosAbastecimentos,errors:[400,401,403,404,500],notes:'SCRUM-186: histórico de abastecimentos por data ASC/id ASC, paginado, período civil inclusivo. Veículo inexistente retorna 404.'}),
    op('abastecimentos','post','/api/abastecimentos/{id}/comprovante','RespostaAnexo',gestor,{body:'CriarComprovante',multipart:true,runtimeValidation:true,errors:[400,401,403,404,413,415,500],notes:'SCRUM-187: arquivo PDF/JPEG/PNG até 5 MiB; vínculo exclusivamente pelo caminho, infraestrutura compartilhada, auditoria e bytes atômicos.'}),
    op('abastecimentos','post','/api/abastecimentos','RespostaAbastecimento',gestor,{body:'CriarAbastecimento',errors:[400,401,403,404,409,413,415,500]}),
    op('anotacoes','post','/api/anotacoes','RespostaAnotacao',['ADM','GESTOR_FROTA','ATENDENTE_SVO','SOLICITANTE_INTERNO','MOTORISTA'],{
      body:'CriarAnotacao',runtimeValidation:true,errors:[400,401,403,404,413,415,500],
      notes:'RF48/SCRUM-268: texto simples de 1–2000 caracteres, vínculo único autorizado, autoria/instante do servidor e auditoria atômica. Comentários de SOLICITACAO_VIAGEM são compartilhados entre solicitante proprietário e ADM/GESTOR_FROTA; demais vínculos seguem sua matriz. Retorna nome do autor, sem email; não altera decisão/status e não tem edição/exclusão.'}),
    op('anotacoes','get','/api/anotacoes','ListaAnotacoes',['ADM','GESTOR_FROTA','ATENDENTE_SVO','SOLICITANTE_INTERNO','MOTORISTA'],{
      runtimeValidation:true,errors:[400,401,403,404,500],notes:'Somente registro autorizado, mesma matriz dos anexos; comentários de SOLICITACAO_VIAGEM são compartilhados entre solicitante proprietário e ADM/GESTOR_FROTA. Retorna nome do autor, sem email. Query estrita; total e página consistentes.',
      query:[{name:'tipoRegistro',required:true,schema:tipoNota},{name:'registroId',required:true,schema:registroId},
        {name:'page',required:false,schema:z.string().regex(/^[1-9]\d*$/)},{name:'limit',required:false,schema:z.string().regex(/^[1-9]\d*$/)}]}),
    op('anexos','post','/api/anexos','RespostaAnexo',['ADM','GESTOR_FROTA','ATENDENTE_SVO','SOLICITANTE_INTERNO','MOTORISTA'],{
      body:'CriarAnexo',multipart:true,runtimeValidation:true,errors:[400,401,403,404,413,415,500],
      notes:'Arquivo PDF/JPEG/PNG até 5 MiB, campo arquivo e vínculo tipoRegistro/registroId. RBAC e proprietário no servidor. Bytes/metadados/auditoria atômicos. Novo POST cria outro anexo imutável; sem URL pública ou chave de storage no DTO.'}),
    op('anexos','get','/api/anexos','ListaAnexos',['ADM','GESTOR_FROTA','ATENDENTE_SVO','SOLICITANTE_INTERNO','MOTORISTA'],{
      runtimeValidation:true,errors:[400,401,403,404,500],notes:'Metadados somente do registro autorizado; query estrita. Perfil negado:403; registro alheio/ausente:404. criadoEm DESC,id DESC.',
      query:[{name:'tipoRegistro',required:true,schema:tipoRegistro},{name:'registroId',required:true,schema:registroId},
        {name:'page',required:false,schema:z.string().regex(/^[1-9]\d*$/)},{name:'limit',required:false,schema:z.string().regex(/^[1-9]\d*$/)}]}),
    op('anexos','get','/api/anexos/{id}','ArquivoAnexo',['ADM','GESTOR_FROTA','ATENDENTE_SVO','SOLICITANTE_INTERNO','MOTORISTA'],{
      runtimeValidation:true,errors:[401,403,404,500],notes:'Download autenticado com scoping atual por registro. Bytes privados via streaming; attachment, nosniff, no-store. ID não concede acesso.'}),
    op('documentos','get','/api/documentos/consulta','ListaDocumental',gestor,{runtimeValidation:true,errors:[400,401,403,500],query:parametrosDocumentais,
      notes:'SCRUM-193: consulta paginada por tipo/veículo/motorista/validade. Situação vencido/hoje/futuro pela data civil do banco, sem escolher janela RF46. Legado /api/documentos preservado.'}),
    op('documentos','get','/api/documentos/{id}','DetalheDocumental',gestor,{runtimeValidation:true,errors:[400,401,403,404,500],
      query:[{name:'tipo',required:false,schema:tipoDocumental}],notes:'Tipo padrão DOCUMENTO_VEICULO; CNH_MOTORISTA identifica cadastro existente. Versão 0 significa ausência de histórico, sem autor retroativo.'}),
    op('documentos','get','/api/documentos/{id}/historico','HistoricoDocumental',gestor,{runtimeValidation:true,errors:[400,401,403,404,500],
      query:parametrosDocumentais.filter(p=>['tipo','page','limit'].includes(p.name)),notes:'Snapshots reais append-only com autor/instante; paginação decrescente. Histórico legado vazio não é reconstruído.'}),
    op('documentos','patch','/api/documentos/{id}','DetalheDocumental',gestor,{body:'AlterarDocumento',runtimeValidation:true,errors:[400,401,403,404,409,413,415,500],
      query:[{name:'tipo',required:false,schema:tipoDocumental}],notes:'SCRUM-193: versão obrigatória e data civil válida. Lock do cadastro, histórico e auditoria atômicos; 409 versão antiga. Motorista não edita CNH. Anexo opcional deve pertencer ao mesmo documento/motorista.'}),
    op('documentos','get','/api/documentos','Documentos',gestor),
    op('documentos','get','/api/documentos/alertas','AlertasDocumentais',gestor,{
      runtimeValidation:true,errors:[400,401,403,500],
      query:parametrosDocumentais.filter(p=>['tipo','page','limit'].includes(p.name)),
      notes:'SCRUM-193 RF46: fases no fuso America/Maceio por mês-calendário, sete dias e dia da validade. Lista paginada com responsável mínimo e vencidos; leitura sem efeitos.'}),
    op('documentos','get','/api/documentos/pendencias','PendenciasDocumentos',gestor),
    op('documentos','post','/api/documentos','RespostaDocumento',gestor,{body:'CriarDocumento'}),
    op('multas','get','/api/multas','ListaMultasRecebidas',gestor,{
      runtimeValidation:true,errors:[400,401,403,500],query:parametrosMultas,
      notes:'Lista paginada de multas recebidas. Pesquisa por placa/auto de infração e intervalo inclusivo de data de recebimento.'}),
    op('multas','post','/api/multas','RespostaMultaRecebida',gestor,{
      body:'CriarMultaRecebida',runtimeValidation:true,errors:[400,401,403,404,413,415,500],
      notes:'Cadastro com autoria pela sessão; upload opcional de PDF/JPEG/PNG até 5 MiB. Registro, anexo e auditoria atômicos.'}),
    op('multas','get','/api/multas/{id}/arquivo','ArquivoMulta',gestor,{
      runtimeValidation:true,errors:[401,403,404,500],
      notes:'Download autenticado da notificação privada vinculada à multa; ID não concede acesso sem perfil autorizado.'}),
  op('manutencoes', 'get', '/api/manutencoes', 'ListaManutencoes', gestor,
    {runtimeValidation: true, query: parametrosManutencao(consultaManutencao), errors: [400,401,403,500], notes: 'Lista paginada por entrada civil inclusiva em America/Maceio. Busca literal por placa, descrição e prestador.'}),
  op('manutencoes', 'post', '/api/manutencoes', 'RespostaManutencao', gestor,
    {runtimeValidation: true, body: 'CadastroManutencao', errors: errosEscritaManutencao, notes: 'Conflitos de disponibilidade retornam 409 e preservam compromissos existentes.'}),
  op('manutencoes', 'get', '/api/manutencoes/indicadores', 'IndicadoresManutencao', gestor,
    {runtimeValidation: true, query: parametrosManutencao(consultaIndicadoresManutencao), errors: [400,401,403,404,500],
      notes: 'Estoque atual e alertas independem do período. Concluídas por conclusão efetiva, custo de não canceladas por entrada planejada. Fuso America/Maceio.'}),
  op('manutencoes', 'get', '/api/manutencoes/{id}', 'RespostaManutencao', gestor,
    {runtimeValidation: true, errors: [400,401,403,404,500], notes: 'Detalhe sem autoria, com versão opaca de precisão de microssegundos.'}),
  op('manutencoes', 'patch', '/api/manutencoes/{id}', 'RespostaManutencao', gestor,
    {runtimeValidation: true, body: 'EditarManutencao', errors: errosEscritaManutencao, notes: 'Conflitos de disponibilidade retornam 409 e preservam compromissos existentes.'}),
  op('manutencoes', 'patch', '/api/manutencoes/{id}/status', 'RespostaManutencao', gestor,
    {runtimeValidation: true, body: 'TransicaoManutencao', errors: errosEscritaManutencao, notes: 'Conflitos de disponibilidade retornam 409 e preservam compromissos existentes.'}),
  op('manutencoes', 'get', '/api/veiculos/{id}/manutencoes', 'ListaManutencoes', gestor,
    {runtimeValidation: true, query: parametrosManutencao(consultaManutencaoVeiculo), errors: [400,401,403,404,500], notes: 'Ocorrências por veículo. Veículo inexistente retorna 404.'}),
  op('manutencoes', 'get', '/api/manutencoes/{id}/historico', 'HistoricoManutencao', gestor,
    {runtimeValidation: true, query: parametrosManutencao(consultaHistoricoManutencao), errors: [400,401,403,404,500], notes: 'Eventos persistidos em ordem decrescente por data e ID.'}),
  ];

  /** Mantém correspondência exata com os caminhos existentes, inclusive a barra opcional de usuários. */
  export function routePattern(operation: Operacao): RegExp {
    const path = operation.path.replace(/\{id\}/g, (operation.modulo === 'viagens' || operation.modulo === 'manutencoes') ? '-?[0-9]+' : '[0-9]+');
    const comRegistro = path.replace(/\{registroId\}/g, '[0-9]+');
    return new RegExp('^' + comRegistro + (operation.modulo === 'usuarios' && comRegistro.includes('[0-9]+') ? '/?' : '') + '$');
  }

  /** Informa somente operações que efetivamente aplicam seus schemas no caminho HTTP. */
  export function possuiValidacaoRuntime(operation:Operacao):boolean{
    return operation.runtimeValidation??['veiculos','solicitacoes'].includes(operation.modulo);
  }
