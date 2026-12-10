/* Gerado por client:generate de docs/api/openapi.yaml. Não editar. */

/**
 * Bytes PDF/JPEG/PNG somente após autenticação e autorização por registro.
 *
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "ArquivoAnexo".
 */
export type ArquivoAnexo = string;
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "EvidenciaArquivo".
 */
export type EvidenciaArquivo = string;
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "CorrigirQuilometragem".
 */
export type CorrigirQuilometragem =
  | {
      kmInicial: number;
      kmFinal?: number;
      confirmarOdometroAtual?: boolean;
      justificativa: string;
    }
  | {
      kmInicial?: number;
      kmFinal: number;
      confirmarOdometroAtual?: boolean;
      justificativa: string;
    };
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "ErroUsuario".
 */
export type ErroUsuario =
  | {
      error: {
        code: string;
        message: string;
        fields?: {
          [k: string]: string;
        };
      };
    }
  | {
      error: string;
    };
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "ErroOperacionalSvo".
 */
export type ErroOperacionalSvo =
  | {
      error: {
        code: string;
        message: string;
        fields?: {
          [k: string]: string;
        };
      };
    }
  | {
      erro: string;
    };
/**
 * Campos extras ignorados. Valores null dos opcionais usam defaults, exceto status. LOCADO exige texto de fornecedor ou ID de fornecedor ativo. Quilometragem decimal pode ser recusada pelo INTEGER no banco.
 *
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "CriarVeiculo".
 */
export type CriarVeiculo = {
  placa: string;
  modelo: string;
  marca: string;
  ano: number;
  tipo?: ('PASSEIO' | 'VAN' | 'AMBULANCIA' | 'RABECÃO_SVO') | null;
  status?: 'DISPONIVEL' | 'EM_VIAGEM' | 'EM_MANUTENCAO' | 'INDISPONIVEL';
  vinculo?: ('PROPRIO' | 'LOCADO') | null;
  fornecedor_locacao?: string | null;
  fornecedor_locacao_id?: string;
  capacidade_obitos?: number | null;
  capacidade_passageiros?: number | null;
  quilometragem_atual?: number | null;
  is_svo?: boolean | null;
};
/**
 * PUT e PATCH são parciais. LOCADO explícito exige texto ou ID no corpo. PROPRIO limpa o fornecedor; null no texto não limpa fornecedor de LOCADO.
 *
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "EditarVeiculo".
 */
export type EditarVeiculo = {
  placa?: string;
  marca?: string;
  modelo?: string;
  status?: 'DISPONIVEL' | 'EM_VIAGEM' | 'EM_MANUTENCAO' | 'INDISPONIVEL';
  capacidade_passageiros?: number;
  vinculo?: 'PROPRIO' | 'LOCADO';
  fornecedor_locacao?: string | null;
  fornecedor_locacao_id?: string;
};
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "Usuarios".
 */
export type Usuarios = {
  /**
   * BIGINT serializado pelo postgres como string; não converter para Number.
   */
  id: string;
  nome: string;
  email: string;
  perfil: 'ADM' | 'GESTOR_FROTA' | 'SOLICITANTE_INTERNO' | 'MOTORISTA' | 'ATENDENTE_SVO';
  ativo: boolean | null;
  criado_em: string | null;
}[];
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "Auditoria".
 */
export type Auditoria =
  | {
      /**
       * BIGINT serializado pelo postgres como string; não converter para Number.
       */
      id: string;
      usuario_id: string | null;
      descricao: string;
      data_hora: string | null;
      usuario_nome: string | null;
      usuario_email: string | null;
    }[]
  | {
      data: {
        /**
         * BIGINT serializado pelo postgres como string; não converter para Number.
         */
        id: string;
        usuarioId: string | null;
        descricao: string;
        dataHora: string | null;
        usuarioNome: string | null;
      }[];
      meta: {
        page: number;
        limit: number;
        total: number;
      };
    };
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "ComprovanteAbastecimento".
 */
export type ComprovanteAbastecimento = string;
/**
 * Bytes privados de uma notificação PDF/JPEG/PNG.
 *
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "ArquivoMulta".
 */
export type ArquivoMulta = string;
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "StatusTriagem".
 */
export type StatusTriagem = 'AGUARDANDO_TRIAGEM' | 'CONFIRMADA_SVO' | 'ENCAMINHADA_IML';
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "OrdensSvo".
 */
export type OrdensSvo = {
  /**
   * BIGINT serializado pelo postgres como string; não converter para Number.
   */
  id: string;
  status: 'PENDENTE_ALOCACAO';
  solicitacao_obito_id: string | null;
  solicitacao_codigo: string;
  nome_falecido: string | null;
  endereco_remocao: string;
}[];
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "SolicitacoesSvo".
 */
export type SolicitacoesSvo = {
  /**
   * BIGINT serializado pelo postgres como string; não converter para Number.
   */
  id: string;
  codigo: string;
  status_triagem: ('AGUARDANDO_TRIAGEM' | 'CONFIRMADA_SVO' | 'ENCAMINHADA_IML') | null;
  criado_em: string | null;
}[];
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "FinalizarTriagemSvo".
 */
export type FinalizarTriagemSvo =
  | {
      decisao: 'CONFIRMADA_SVO';
      triagemObservacoes: string;
      quantidadeCorpos: number;
    }
  | {
      decisao: 'ENCAMINHADA_IML';
      triagemObservacoes: string;
    };
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "TransicaoManutencao".
 */
export type TransicaoManutencao =
  | {
      acao: 'INICIAR';
      alteracoes?: {
        tipo?: 'PREVENTIVA' | 'CORRETIVA';
        descricao?: string;
        entrada?: string;
        conclusaoPrevista?: string;
        quilometragem?: number;
        prestador?: string | null;
        custo?: string | null;
        observacoes?: string | null;
      };
    }
  | {
      acao: 'CONCLUIR';
      alteracoes?: {
        tipo?: 'PREVENTIVA' | 'CORRETIVA';
        descricao?: string;
        entrada?: string;
        conclusaoPrevista?: string;
        quilometragem?: number;
        prestador?: string | null;
        custo?: string | null;
        observacoes?: string | null;
      };
    }
  | {
      acao: 'CANCELAR';
      alteracoes?: {
        tipo?: 'PREVENTIVA' | 'CORRETIVA';
        descricao?: string;
        entrada?: string;
        conclusaoPrevista?: string;
        quilometragem?: number;
        prestador?: string | null;
        custo?: string | null;
        observacoes?: string | null;
      };
    }
  | {
      acao: 'REABRIR';
      destino: 'AGENDADA' | 'EM_ANDAMENTO';
      alteracoes?: {
        tipo?: 'PREVENTIVA' | 'CORRETIVA';
        descricao?: string;
        entrada?: string;
        conclusaoPrevista?: string;
        quilometragem?: number;
        prestador?: string | null;
        custo?: string | null;
        observacoes?: string | null;
      };
    }
  | {
      acao: 'REATIVAR';
      destino: 'AGENDADA' | 'EM_ANDAMENTO';
      alteracoes?: {
        tipo?: 'PREVENTIVA' | 'CORRETIVA';
        descricao?: string;
        entrada?: string;
        conclusaoPrevista?: string;
        quilometragem?: number;
        prestador?: string | null;
        custo?: string | null;
        observacoes?: string | null;
      };
    };

export interface ApiSchemas {
  CriarFornecedor: CriarFornecedor;
  EditarFornecedor: EditarFornecedor;
  RespostaFornecedor: RespostaFornecedor;
  ListaFornecedores: ListaFornecedores;
  DetalheFornecedor: DetalheFornecedor;
  DashboardConsolidado: DashboardConsolidado;
  CriarAnotacao: CriarAnotacao;
  Anotacao: Anotacao;
  RespostaAnotacao: RespostaAnotacao;
  ListaAnotacoes: ListaAnotacoes;
  CriarComprovante: CriarComprovante;
  CriarAnexo: CriarAnexo;
  MetadadosAnexo: MetadadosAnexo;
  RespostaAnexo: RespostaAnexo;
  ListaAnexos: ListaAnexos;
  ArquivoAnexo: ArquivoAnexo;
  ListaEvidenciasViagem: ListaEvidenciasViagem;
  EvidenciaArquivo: EvidenciaArquivo;
  CriarViagem: CriarViagem;
  CorrigirQuilometragem: CorrigirQuilometragem;
  RespostaCorrecaoViagem: RespostaCorrecaoViagem;
  ListaCorrecoesViagem: ListaCorrecoesViagem;
  ListaViagens: ListaViagens;
  DetalheViagem: DetalheViagem;
  HistoricoViagem: HistoricoViagem;
  ValidacaoViagem: ValidacaoViagem;
  ListaMinhasViagens: ListaMinhasViagens;
  ExecutarViagem: ExecutarViagem;
  RespostaExecucaoViagem: RespostaExecucaoViagem;
  RespostaRelatorio: RespostaRelatorio;
  RecursosRelatorios: RecursosRelatorios;
  ListaNotificacoes: ListaNotificacoes;
  NotificacoesAtualizadas: NotificacoesAtualizadas;
  Erro: Erro;
  ErroString: ErroString;
  ErroSvo: ErroSvo;
  ErroUsuario: ErroUsuario;
  ErroOperacionalSvo: ErroOperacionalSvo;
  Exclusao: Exclusao;
  FotoVeiculoEntrada: FotoVeiculoEntrada;
  FotoVeiculoResposta: FotoVeiculoResposta;
  Veiculo: Veiculo;
  CriarVeiculo: CriarVeiculo;
  EditarVeiculo: EditarVeiculo;
  RespostaVeiculo: RespostaVeiculo;
  ListaVeiculos: ListaVeiculos;
  ExclusaoVeiculo: ExclusaoVeiculo;
  Credenciais: Credenciais;
  Login: Login;
  Sessao: Sessao;
  Usuario: Usuario;
  UsuarioStatus: UsuarioStatus;
  Usuarios: Usuarios;
  CriarUsuario: CriarUsuario;
  EditarUsuario: EditarUsuario;
  StatusUsuario: StatusUsuario;
  Atividade: Atividade;
  Auditoria: Auditoria;
  Motorista: Motorista;
  Motoristas: Motoristas;
  RespostaMotorista: RespostaMotorista;
  CriarMotorista: CriarMotorista;
  EditarMotorista: EditarMotorista;
  CriarEscalaMotorista: CriarEscalaMotorista;
  CriarImpedimentoMotorista: CriarImpedimentoMotorista;
  CancelarRegistroMotorista: CancelarRegistroMotorista;
  MotivoTransicaoMotorista: MotivoTransicaoMotorista;
  RespostaEscalaMotorista: RespostaEscalaMotorista;
  ListaEscalasMotorista: ListaEscalasMotorista;
  RespostaImpedimentoMotorista: RespostaImpedimentoMotorista;
  ListaImpedimentosMotorista: ListaImpedimentosMotorista;
  RespostaTransicaoMotorista: RespostaTransicaoMotorista;
  ListaTransicoesMotorista: ListaTransicoesMotorista;
  DetalheAbastecimento: DetalheAbastecimento;
  RespostaDetalheAbastecimento: RespostaDetalheAbastecimento;
  ListaAbastecimentos: ListaAbastecimentos;
  HistoricoAbastecimentos: HistoricoAbastecimentos;
  IndicadoresAbastecimentos: IndicadoresAbastecimentos;
  ComprovanteAbastecimento: ComprovanteAbastecimento;
  Abastecimento: Abastecimento;
  RespostaAbastecimento: RespostaAbastecimento;
  Abastecimentos: Abastecimentos;
  CriarAbastecimento: CriarAbastecimento;
  Documentos: Documentos;
  PendenciasDocumentos: PendenciasDocumentos;
  CriarDocumento: CriarDocumento;
  RespostaDocumento: RespostaDocumento;
  DocumentoAtual: DocumentoAtual;
  ListaDocumental: ListaDocumental;
  DetalheDocumental: DetalheDocumental;
  HistoricoDocumental: HistoricoDocumental;
  AlterarDocumento: AlterarDocumento;
  CriarMultaRecebida: CriarMultaRecebida;
  MultaRecebida: MultaRecebida;
  ListaMultasRecebidas: ListaMultasRecebidas;
  RespostaMultaRecebida: RespostaMultaRecebida;
  ArquivoMulta: ArquivoMulta;
  AlertasDocumentais: AlertasDocumentais;
  GraficosPeriodo: GraficosPeriodo;
  DashboardGestorIndicadores: DashboardGestorIndicadores;
  Dashboard: Dashboard;
  Graficos: Graficos;
  DashboardGestor: DashboardGestor;
  PendenciasDashboard: PendenciasDashboard;
  StatusTriagem: StatusTriagem;
  OrdensSvo: OrdensSvo;
  CriarSolicitacaoSvo: CriarSolicitacaoSvo;
  SolicitacaoSvo: SolicitacaoSvo;
  SolicitacoesSvo: SolicitacoesSvo;
  SalvarTriagemParcialSvo: SalvarTriagemParcialSvo;
  FinalizarTriagemSvo: FinalizarTriagemSvo;
  TriagemParcialSvo: TriagemParcialSvo;
  TriagemFinalSvo: TriagemFinalSvo;
  DespacharSvo: DespacharSvo;
  OrdemDespachada: OrdemDespachada;
  ListaAcompanhamentoSvo: ListaAcompanhamentoSvo;
  ListaSolicitacoesSvoAdm: ListaSolicitacoesSvoAdm;
  ListaSolicitacoesSvoPaginada: ListaSolicitacoesSvoPaginada;
  ListaOrdensSvoPaginada: ListaOrdensSvoPaginada;
  DetalheSolicitacaoSvo: DetalheSolicitacaoSvo;
  DetalheOrdemSvo: DetalheOrdemSvo;
  HistoricoSvo: HistoricoSvo;
  DashboardOperacionalSvo: DashboardOperacionalSvo;
  FilasOperacionaisSvo: FilasOperacionaisSvo;
  AtividadesRecentesSvo: AtividadesRecentesSvo;
  RecursosDisponiveisSvo: RecursosDisponiveisSvo;
  OcupacaoSvo: OcupacaoSvo;
  MinhasOrdensSvo: MinhasOrdensSvo;
  MinhaOrdemSvo: MinhaOrdemSvo;
  IniciarOrdemSvo: IniciarOrdemSvo;
  ConcluirOrdemSvo: ConcluirOrdemSvo;
  CancelarOrdemSvo: CancelarOrdemSvo;
  OrdemExecucaoSvo: OrdemExecucaoSvo;
  EditarSolicitacaoViagem: EditarSolicitacaoViagem;
  AgendarSolicitacaoViagem: AgendarSolicitacaoViagem;
  RespostaAgendamentoSolicitacaoViagem: RespostaAgendamentoSolicitacaoViagem;
  RejeitarSolicitacaoViagem: RejeitarSolicitacaoViagem;
  RespostaDecisaoSolicitacaoViagem: RespostaDecisaoSolicitacaoViagem;
  CriarSolicitacaoViagem: CriarSolicitacaoViagem;
  SolicitacaoViagem: SolicitacaoViagem;
  RespostaSolicitacaoViagem: RespostaSolicitacaoViagem;
  ListaSolicitacoesViagem: ListaSolicitacoesViagem;
  RespostaDetalheSolicitacaoViagem: RespostaDetalheSolicitacaoViagem;
  RespostaHistoricoSolicitacaoViagem: RespostaHistoricoSolicitacaoViagem;
  ConsultarAgendaViagem: ConsultarAgendaViagem;
  ConsultarDisponibilidadeViagem: ConsultarDisponibilidadeViagem;
  ReagendarSolicitacaoViagem: ReagendarSolicitacaoViagem;
  RespostaAgendaViagem: RespostaAgendaViagem;
  RespostaDisponibilidadeViagem: RespostaDisponibilidadeViagem;
  IndicadoresManutencao: IndicadoresManutencao;
  CadastroManutencao: CadastroManutencao;
  EditarManutencao: EditarManutencao;
  TransicaoManutencao: TransicaoManutencao;
  RespostaManutencao: RespostaManutencao;
  ListaManutencoes: ListaManutencoes;
  HistoricoManutencao: HistoricoManutencao;
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "CriarFornecedor".
 */
export interface CriarFornecedor {
  razao_social: string;
  nome_fantasia: string;
  cnpj: string;
  telefone: string;
  email: string;
  endereco: string;
  ativo?: boolean;
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "EditarFornecedor".
 */
export interface EditarFornecedor {
  razao_social?: string;
  nome_fantasia?: string;
  cnpj?: string;
  telefone?: string;
  email?: string;
  endereco?: string;
  ativo?: boolean;
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "RespostaFornecedor".
 */
export interface RespostaFornecedor {
  data: {
    /**
     * BIGINT serializado pelo postgres como string; não converter para Number.
     */
    id: string;
    razao_social: string;
    nome_fantasia: string;
    cnpj: string;
    telefone: string;
    email: string;
    endereco: string;
    ativo: boolean;
    /**
     * Timestamp sem fuso no banco, serializado pelo driver como ISO; não redefine seu significado histórico.
     */
    criado_em: string;
    /**
     * Timestamp sem fuso no banco, serializado pelo driver como ISO; não redefine seu significado histórico.
     */
    atualizado_em: string;
  };
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "ListaFornecedores".
 */
export interface ListaFornecedores {
  data: {
    /**
     * BIGINT serializado pelo postgres como string; não converter para Number.
     */
    id: string;
    razao_social: string;
    nome_fantasia: string;
    cnpj: string;
    telefone: string;
    email: string;
    endereco: string;
    ativo: boolean;
    /**
     * Timestamp sem fuso no banco, serializado pelo driver como ISO; não redefine seu significado histórico.
     */
    criado_em: string;
    /**
     * Timestamp sem fuso no banco, serializado pelo driver como ISO; não redefine seu significado histórico.
     */
    atualizado_em: string;
    total_veiculos: number;
  }[];
  meta: {
    page: number;
    limit: number;
    total: number;
  };
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "DetalheFornecedor".
 */
export interface DetalheFornecedor {
  data: {
    /**
     * BIGINT serializado pelo postgres como string; não converter para Number.
     */
    id: string;
    razao_social: string;
    nome_fantasia: string;
    cnpj: string;
    telefone: string;
    email: string;
    endereco: string;
    ativo: boolean;
    /**
     * Timestamp sem fuso no banco, serializado pelo driver como ISO; não redefine seu significado histórico.
     */
    criado_em: string;
    /**
     * Timestamp sem fuso no banco, serializado pelo driver como ISO; não redefine seu significado histórico.
     */
    atualizado_em: string;
    total_veiculos: number;
    veiculos: {
      /**
       * BIGINT serializado pelo postgres como string; não converter para Number.
       */
      id: string;
      placa: string;
      modelo: string;
      status: string | null;
    }[];
  };
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "DashboardConsolidado".
 */
export interface DashboardConsolidado {
  data:
    | {
        visao: 'GESTAO';
        gestao: {
          veiculosPorStatus: {
            status: string | null;
            total: number;
          }[];
          motoristasDisponiveis: number | null;
          motoristasDisponiveisMotivo: string | null;
          solicitacoesPorStatus: {
            status: string | null;
            total: number;
          }[];
          proximasViagens: {
            /**
             * BIGINT serializado pelo postgres como string; não converter para Number.
             */
            id: string;
            codigo: string;
            solicitante_id: string | null;
            origem: string;
            destino: string;
            /**
             * Timestamp sem fuso no banco, serializado pelo driver como ISO; não redefine seu significado histórico.
             */
            data_hora_saida: string;
            qtd_passageiros: number | null;
            status: string | null;
            motivo_rejeicao: string | null;
            criado_em: string | null;
            veiculo_id: string | null;
            motorista_id: string | null;
          }[];
          periodo: {
            periodo: 'hoje' | '7d' | '30d' | 'personalizado';
            inicio: string;
            fim: string;
            criterio: 'dataHoraSaida';
            fuso: 'America/Maceio';
          };
          indicadores: {
            periodo: {
              periodo: 'hoje' | '7d' | '30d' | 'personalizado';
              inicio: string;
              fim: string;
              criterio: 'dataHoraSaida';
              fuso: 'America/Maceio';
            };
            pendentes: number;
            /**
             * Estado atual APROVADA dos pedidos com saída no período; não conta eventos de decisão. Semântica provisória sujeita ao aceite da equipe.
             */
            aprovadas: number;
            /**
             * Estado atual REPROVADA dos pedidos com saída no período; não conta eventos de decisão. Semântica provisória sujeita ao aceite da equipe.
             */
            reprovadas: number;
            veiculosDisponiveis: number;
            filaAguardandoAnalise: {
              /**
               * BIGINT serializado pelo postgres como string; não converter para Number.
               */
              id: string;
              codigo: string;
              codigoExibicao: string;
              origem: string;
              destino: string;
              criadoEm: string | null;
              acao: 'ANALISAR';
            }[];
            atividadeRecente: {
              /**
               * BIGINT serializado pelo postgres como string; não converter para Number.
               */
              id: string;
              /**
               * BIGINT serializado pelo postgres como string; não converter para Number.
               */
              solicitacaoId: string;
              codigo: string;
              descricao: string;
              dataHora: string | null;
              responsavelId: string | null;
            }[];
            decisoesRecentes: {
              /**
               * BIGINT serializado pelo postgres como string; não converter para Number.
               */
              id: string;
              /**
               * BIGINT serializado pelo postgres como string; não converter para Number.
               */
              solicitacaoId: string;
              codigo: string;
              descricao: string;
              dataHora: string | null;
              responsavelId: string | null;
            }[];
            indicadoresIndisponiveis: {
              indicador: 'IND-02' | 'IND-08' | 'IND-09';
              estado: 'indisponivel';
              motivo: string;
            }[];
          };
        };
        viagens: {
          criterio: 'dataInicio';
          quantidade: number;
          porStatus: {
            status: string | null;
            total: number;
          }[];
          proximas: {
            /**
             * BIGINT serializado pelo postgres como string; não converter para Number.
             */
            id: string;
            /**
             * BIGINT serializado pelo postgres como string; não converter para Number.
             */
            solicitacaoId: string;
            saida: string;
            status: string;
            veiculoId: string | null;
            motoristaId: string | null;
          }[];
        };
        abastecimentos: {
          estado: 'DISPONIVEL' | 'SEM_ABASTECIMENTOS';
          quantidade: number;
          /**
           * NUMERIC serializado pelo driver como string, preservando precisão.
           */
          totalLitros: string;
          /**
           * NUMERIC serializado pelo driver como string, preservando precisão.
           */
          totalCusto: string;
          custoPorLitro: string | null;
          periodoObservado: {
            inicio: string | null;
            fim: string | null;
          };
          kmObservadosPorVeiculo: {
            /**
             * BIGINT serializado pelo postgres como string; não converter para Number.
             */
            veiculoId: string;
            leiturasComKm: number;
            leiturasSemKm: number;
            menorKm: number | null;
            maiorKm: number | null;
          }[];
          consumoPorDistancia:
            | {
                estado: 'DISPONIVEL';
                /**
                 * NUMERIC serializado pelo driver como string, preservando precisão.
                 */
                valor: string;
                motivo: null;
                trechosValidos: number;
                unidade: 'km/L';
                porVeiculo: (
                  | {
                      estado: 'DISPONIVEL';
                      /**
                       * NUMERIC serializado pelo driver como string, preservando precisão.
                       */
                      valor: string;
                      motivo: null;
                      trechosValidos: number;
                      /**
                       * BIGINT serializado pelo postgres como string; não converter para Number.
                       */
                      veiculoId: string;
                    }
                  | {
                      estado: 'DADOS_INSUFICIENTES';
                      valor: null;
                      motivo: 'SEM_TRECHO_VALIDO';
                      trechosValidos: 0;
                      /**
                       * BIGINT serializado pelo postgres como string; não converter para Number.
                       */
                      veiculoId: string;
                    }
                )[];
              }
            | {
                estado: 'DADOS_INSUFICIENTES';
                valor: null;
                motivo: 'SEM_TRECHO_VALIDO';
                trechosValidos: 0;
                unidade: 'km/L';
                porVeiculo: (
                  | {
                      estado: 'DISPONIVEL';
                      /**
                       * NUMERIC serializado pelo driver como string, preservando precisão.
                       */
                      valor: string;
                      motivo: null;
                      trechosValidos: number;
                      /**
                       * BIGINT serializado pelo postgres como string; não converter para Number.
                       */
                      veiculoId: string;
                    }
                  | {
                      estado: 'DADOS_INSUFICIENTES';
                      valor: null;
                      motivo: 'SEM_TRECHO_VALIDO';
                      trechosValidos: 0;
                      /**
                       * BIGINT serializado pelo postgres como string; não converter para Number.
                       */
                      veiculoId: string;
                    }
                )[];
              };
          litrosPorMes: {
            mes: string;
            /**
             * NUMERIC serializado pelo driver como string, preservando precisão.
             */
            litros: string;
          }[];
          litrosPorVeiculo: {
            veiculoId: string;
            placa: string;
            modelo: string;
            /**
             * NUMERIC serializado pelo driver como string, preservando precisão.
             */
            litros: string;
          }[];
        };
        documentos: {
          criterio: 'ESTADO_ATUAL';
          vencidos: number;
          vencemHoje: number;
          alertas: {
            estado: 'DISPONIVEL';
            valor: number;
          };
        };
        /**
         * Contagem provisória de gestão. Sem cadastroAusente, zero com cobertura sem lacunas representa ausência de candidatos pelos critérios conhecidos. A aptidão por veículo não é avaliada.
         */
        disponibilidadeMotoristas: {
          estado: 'PROVISORIA';
          /**
           * Motoristas com cadastro disponível, conta ativa e CNH vigente, sem bloqueio ou impedimento conhecido (inativação, ausência, fora de escala) na janela.
           */
          candidatos: number;
          motivo: 'SEM_ESCALA_E_MATRIZ_CNH' | 'SEM_MATRIZ_CNH';
          cobertura: {
            /**
             * Candidatos com escala EM_ESCALA vigente cobrindo toda a janela.
             */
            comEscalaIntegral: number;
            /**
             * Candidatos sem escala registrada para parte ou toda a janela: dado insuficiente, não indisponibilidade.
             */
            semEscalaIntegral: number;
            /**
             * Motoristas com impedimento conhecido na janela; não entram em candidatos.
             */
            impedidos: number;
          };
          /**
           * Presente quando a consulta confirma que não há cadastro de motoristas. O contador zero acompanha o formato legado e não representa avaliação de elegibilidade.
           */
          cadastroAusente?: true;
        };
      }
    | {
        visao: 'SVO';
        operacional: {
          periodo: 'hoje' | '7d' | '30d' | 'personalizado';
          inicio: string;
          fim: string;
          indicadores: {
            aguardandoTriagem: number;
            confirmadasSvo: number;
            ordensColeta: number;
            encaminhadasIml: number;
          };
          visaoGeral: {
            aguardandoTriagem: number;
            confirmadasSvo: number;
            encaminhadasIml: number;
            semClassificacao: number;
          };
        };
        filas: {
          aguardandoTriagem: {
            total: number;
            itens: {
              /**
               * BIGINT serializado pelo postgres como string; não converter para Number.
               */
              id: string;
              codigo: string;
              criadoEm: string | null;
            }[];
          };
          aguardandoDespacho: {
            total: number;
            itens: {
              /**
               * BIGINT serializado pelo postgres como string; não converter para Number.
               */
              id: string;
              codigo: string;
              solicitacaoCodigo: string;
              quantidadeCorpos: number | null;
            }[];
          };
        };
        atividades: {
          /**
           * BIGINT serializado pelo postgres como string; não converter para Number.
           */
          id: string;
          descricao: string;
          dataHora: string | null;
          usuarioId: string | null;
          usuarioNome: string | null;
        }[];
      };
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "CriarAnotacao".
 */
export interface CriarAnotacao {
  tipoRegistro: 'SOLICITACAO_VIAGEM' | 'SOLICITACAO_SVO' | 'VIAGEM' | 'ORDEM_SVO' | 'VEICULO';
  registroId: string;
  texto: string;
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "Anotacao".
 */
export interface Anotacao {
  tipoRegistro: 'SOLICITACAO_VIAGEM' | 'SOLICITACAO_SVO' | 'VIAGEM' | 'ORDEM_SVO' | 'VEICULO';
  registroId: string;
  /**
   * BIGINT serializado pelo postgres como string; não converter para Number.
   */
  id: string;
  texto: string;
  /**
   * BIGINT serializado pelo postgres como string; não converter para Number.
   */
  autorId: string;
  autorNome?: string;
  criadoEm: string;
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "RespostaAnotacao".
 */
export interface RespostaAnotacao {
  data: {
    tipoRegistro: 'SOLICITACAO_VIAGEM' | 'SOLICITACAO_SVO' | 'VIAGEM' | 'ORDEM_SVO' | 'VEICULO';
    registroId: string;
    /**
     * BIGINT serializado pelo postgres como string; não converter para Number.
     */
    id: string;
    texto: string;
    /**
     * BIGINT serializado pelo postgres como string; não converter para Number.
     */
    autorId: string;
    autorNome?: string;
    criadoEm: string;
  };
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "ListaAnotacoes".
 */
export interface ListaAnotacoes {
  data: {
    tipoRegistro: 'SOLICITACAO_VIAGEM' | 'SOLICITACAO_SVO' | 'VIAGEM' | 'ORDEM_SVO' | 'VEICULO';
    registroId: string;
    /**
     * BIGINT serializado pelo postgres como string; não converter para Number.
     */
    id: string;
    texto: string;
    /**
     * BIGINT serializado pelo postgres como string; não converter para Number.
     */
    autorId: string;
    autorNome?: string;
    criadoEm: string;
  }[];
  meta: {
    page: number;
    limit: number;
    total: number;
  };
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "CriarComprovante".
 */
export type CriarComprovante = Record<string, never>;
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "CriarAnexo".
 */
export interface CriarAnexo {
  tipoRegistro:
    | 'SOLICITACAO_VIAGEM'
    | 'SOLICITACAO_SVO'
    | 'VIAGEM'
    | 'ORDEM_SVO'
    | 'ABASTECIMENTO'
    | 'VEICULO'
    | 'MOTORISTA'
    | 'DOCUMENTO_VEICULO';
  registroId: string;
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "MetadadosAnexo".
 */
export interface MetadadosAnexo {
  tipoRegistro:
    | 'SOLICITACAO_VIAGEM'
    | 'SOLICITACAO_SVO'
    | 'VIAGEM'
    | 'ORDEM_SVO'
    | 'ABASTECIMENTO'
    | 'VEICULO'
    | 'MOTORISTA'
    | 'DOCUMENTO_VEICULO';
  registroId: string;
  /**
   * BIGINT serializado pelo postgres como string; não converter para Number.
   */
  id: string;
  nome: string;
  tipo: 'application/pdf' | 'image/jpeg' | 'image/png';
  tamanho: number;
  sha256: string;
  /**
   * BIGINT serializado pelo postgres como string; não converter para Number.
   */
  autorId: string;
  criadoEm: string;
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "RespostaAnexo".
 */
export interface RespostaAnexo {
  data: {
    tipoRegistro:
      | 'SOLICITACAO_VIAGEM'
      | 'SOLICITACAO_SVO'
      | 'VIAGEM'
      | 'ORDEM_SVO'
      | 'ABASTECIMENTO'
      | 'VEICULO'
      | 'MOTORISTA'
      | 'DOCUMENTO_VEICULO';
    registroId: string;
    /**
     * BIGINT serializado pelo postgres como string; não converter para Number.
     */
    id: string;
    nome: string;
    tipo: 'application/pdf' | 'image/jpeg' | 'image/png';
    tamanho: number;
    sha256: string;
    /**
     * BIGINT serializado pelo postgres como string; não converter para Number.
     */
    autorId: string;
    criadoEm: string;
  };
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "ListaAnexos".
 */
export interface ListaAnexos {
  data: {
    tipoRegistro:
      | 'SOLICITACAO_VIAGEM'
      | 'SOLICITACAO_SVO'
      | 'VIAGEM'
      | 'ORDEM_SVO'
      | 'ABASTECIMENTO'
      | 'VEICULO'
      | 'MOTORISTA'
      | 'DOCUMENTO_VEICULO';
    registroId: string;
    /**
     * BIGINT serializado pelo postgres como string; não converter para Number.
     */
    id: string;
    nome: string;
    tipo: 'application/pdf' | 'image/jpeg' | 'image/png';
    tamanho: number;
    sha256: string;
    /**
     * BIGINT serializado pelo postgres como string; não converter para Number.
     */
    autorId: string;
    criadoEm: string;
  }[];
  meta: {
    page: number;
    limit: number;
    total: number;
  };
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "ListaEvidenciasViagem".
 */
export interface ListaEvidenciasViagem {
  data: {
    id: string;
    momento: 'INICIAL' | 'FINAL';
    versao: number;
    nome: string;
    tipo: 'image/jpeg' | 'image/png';
    enviadoPorId: string;
    criadoEm: string;
  }[];
  meta: {
    page: number;
    limit: number;
    total: number;
  };
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "CriarViagem".
 */
export interface CriarViagem {
  solicitacaoId: string;
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "RespostaCorrecaoViagem".
 */
export interface RespostaCorrecaoViagem {
  data: {
    id: string;
    versao: number;
    kmInicialAnterior: number;
    kmFinalAnterior: number;
    kmInicial: number;
    kmFinal: number;
    justificativa: string;
    autorId: string;
    criadoEm: string;
    odometroAtualizado: boolean;
  };
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "ListaCorrecoesViagem".
 */
export interface ListaCorrecoesViagem {
  data: {
    id: string;
    versao: number;
    kmInicialAnterior: number | null;
    kmFinalAnterior: number | null;
    kmInicial: number | null;
    kmFinal: number | null;
    justificativa: string;
    autorId: string;
    criadoEm: string;
  }[];
  meta: {
    page: number;
    limit: number;
    total: number;
  };
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "ListaViagens".
 */
export interface ListaViagens {
  data: {
    id: string;
    solicitacaoId: string;
    codigo: string;
    origem: string | null;
    destino: string | null;
    status: ('AGENDADA' | 'EM_TRANSPORTE' | 'CONCLUIDA' | 'CANCELADA') | null;
    kmInicial: number | null;
    kmFinal: number | null;
    finalidade: string | null;
    qtdPassageiros: number | null;
    dataHoraSaida: string | null;
    dataHoraRetornoPrevisto: string | null;
    dataInicio: string | null;
    dataFim: string | null;
    motorista: {
      id: string;
      nome: string | null;
    } | null;
    veiculo: {
      id: string;
      placa: string | null;
      modelo: string | null;
    } | null;
    validadaPorGestor: boolean | null;
    validadaEm: string | null;
  }[];
  meta: {
    page: number;
    limit: number;
    total: number;
  };
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "DetalheViagem".
 */
export interface DetalheViagem {
  data: {
    id: string;
    solicitacaoId: string;
    codigo: string;
    origem: string | null;
    destino: string | null;
    status: ('AGENDADA' | 'EM_TRANSPORTE' | 'CONCLUIDA' | 'CANCELADA') | null;
    kmInicial: number | null;
    kmFinal: number | null;
    finalidade: string | null;
    qtdPassageiros: number | null;
    dataHoraSaida: string | null;
    dataHoraRetornoPrevisto: string | null;
    dataInicio: string | null;
    dataFim: string | null;
    motorista: {
      id: string;
      nome: string | null;
    } | null;
    veiculo: {
      id: string;
      placa: string | null;
      modelo: string | null;
    } | null;
    validadaPorGestor: boolean | null;
    validadaEm: string | null;
  };
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "HistoricoViagem".
 */
export interface HistoricoViagem {
  data: {
    id: string;
    descricao: string;
    dataHora: string | null;
  }[];
  meta: {
    page: number;
    limit: number;
    total: number;
  };
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "ValidacaoViagem".
 */
export interface ValidacaoViagem {
  data: {
    id: string;
    status: 'CONCLUIDA';
    validadaPorId: string;
    validadaEm: string;
  };
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "ListaMinhasViagens".
 */
export interface ListaMinhasViagens {
  data: {
    id: string;
    solicitacaoId: string;
    codigo: string;
    origem: string | null;
    destino: string | null;
    status: ('AGENDADA' | 'EM_TRANSPORTE' | 'CONCLUIDA' | 'CANCELADA') | null;
    kmInicial: number | null;
    kmFinal: number | null;
  }[];
  meta: {
    page: number;
    limit: number;
    total: number;
  };
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "ExecutarViagem".
 */
export interface ExecutarViagem {
  quilometragem: number;
  foto: {
    nome: string;
    tipo: 'image/jpeg' | 'image/png';
    dadosBase64: string;
  };
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "RespostaExecucaoViagem".
 */
export interface RespostaExecucaoViagem {
  data: {
    id: string;
    status: 'EM_TRANSPORTE' | 'CONCLUIDA';
    kmInicial: number;
    kmFinal: number | null;
    dataInicio: string;
    dataFim: string | null;
  };
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "RespostaRelatorio".
 */
export interface RespostaRelatorio {
  data: {
    tipo: 'viagens' | 'solicitacoes' | 'veiculos' | 'motoristas' | 'ocorrencias' | 'abastecimentos' | 'svo';
    titulo: string;
    inicio: string;
    fim: string;
    criterioPeriodo: string;
    geradoEm: string;
    observacoes: string[];
    filtros: {
      veiculoId: string | null;
      motoristaId: string | null;
      status: string | null;
    };
    colunas: {
      chave: string;
      titulo: string;
      tipo: 'texto' | 'numero' | 'data' | 'dataHora';
    }[];
    /**
     * @maxItems 5000
     */
    linhas: {
      [k: string]: string | number | null;
    }[];
    resumo: {
      registros: number;
      kmConcluidos: number | null;
      semQuilometragem: number | null;
    };
  };
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "RecursosRelatorios".
 */
export interface RecursosRelatorios {
  data: {
    veiculos: {
      id: string;
      placa: string;
      modelo: string;
    }[];
    motoristas: {
      id: string;
      nome: string;
    }[];
  };
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "ListaNotificacoes".
 */
export interface ListaNotificacoes {
  data: {
    id: string;
    titulo: string;
    descricao: string;
    categoria: 'informacao' | 'atencao' | 'urgente' | 'sucesso';
    criadoEm: string;
    lidaEm: string | null;
  }[];
  meta: {
    page: number;
    limit: number;
    total: number;
    naoLidas: number;
  };
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "NotificacoesAtualizadas".
 */
export interface NotificacoesAtualizadas {
  data: {
    atualizadas: number;
  };
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "Erro".
 */
export interface Erro {
  error: {
    code: string;
    message: string;
    fields?: {
      [k: string]: string;
    };
  };
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "ErroString".
 */
export interface ErroString {
  error: string;
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "ErroSvo".
 */
export interface ErroSvo {
  erro: string;
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "Exclusao".
 */
export interface Exclusao {
  data: {
    success: true;
  };
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "FotoVeiculoEntrada".
 */
export interface FotoVeiculoEntrada {
  tipo: 'image/jpeg' | 'image/png';
  dadosBase64: string;
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "FotoVeiculoResposta".
 */
export interface FotoVeiculoResposta {
  data: {
    foto: {
      tipo: 'image/jpeg' | 'image/png';
      dadosBase64: string;
    } | null;
  };
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "Veiculo".
 */
export interface Veiculo {
  /**
   * BIGINT serializado pelo postgres como string; não converter para Number.
   */
  id: string;
  placa: string;
  modelo: string;
  marca: string | null;
  ano: number | null;
  tipo: 'PASSEIO' | 'VAN' | 'AMBULANCIA' | 'RABECÃO_SVO';
  capacidade_obitos: number | null;
  quilometragem_atual: number | null;
  status: ('DISPONIVEL' | 'EM_VIAGEM' | 'EM_MANUTENCAO' | 'INDISPONIVEL') | null;
  is_svo: boolean | null;
  criado_em: string | null;
  capacidade_passageiros: number | null;
  vinculo: 'PROPRIO' | 'LOCADO';
  fornecedor_locacao: string | null;
  ativo?: boolean | null;
  fornecedor_locacao_id?: string | null;
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "RespostaVeiculo".
 */
export interface RespostaVeiculo {
  data: {
    /**
     * BIGINT serializado pelo postgres como string; não converter para Number.
     */
    id: string;
    placa: string;
    modelo: string;
    marca: string | null;
    ano: number | null;
    tipo: 'PASSEIO' | 'VAN' | 'AMBULANCIA' | 'RABECÃO_SVO';
    capacidade_obitos: number | null;
    quilometragem_atual: number | null;
    status: ('DISPONIVEL' | 'EM_VIAGEM' | 'EM_MANUTENCAO' | 'INDISPONIVEL') | null;
    is_svo: boolean | null;
    criado_em: string | null;
    capacidade_passageiros: number | null;
    vinculo: 'PROPRIO' | 'LOCADO';
    fornecedor_locacao: string | null;
    ativo?: boolean | null;
    fornecedor_locacao_id?: string | null;
  };
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "ListaVeiculos".
 */
export interface ListaVeiculos {
  data: {
    /**
     * BIGINT serializado pelo postgres como string; não converter para Number.
     */
    id: string;
    placa: string;
    modelo: string;
    marca: string | null;
    ano: number | null;
    tipo: 'PASSEIO' | 'VAN' | 'AMBULANCIA' | 'RABECÃO_SVO';
    capacidade_obitos: number | null;
    quilometragem_atual: number | null;
    status: ('DISPONIVEL' | 'EM_VIAGEM' | 'EM_MANUTENCAO' | 'INDISPONIVEL') | null;
    is_svo: boolean | null;
    criado_em: string | null;
    capacidade_passageiros: number | null;
    vinculo: 'PROPRIO' | 'LOCADO';
    fornecedor_locacao: string | null;
    ativo?: boolean | null;
    fornecedor_locacao_id?: string | null;
  }[];
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "ExclusaoVeiculo".
 */
export interface ExclusaoVeiculo {
  data: {
    success: true;
  };
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "Credenciais".
 */
export interface Credenciais {
  email: string;
  senha: string;
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "Login".
 */
export interface Login {
  token: string;
  usuario: {
    /**
     * BIGINT serializado pelo postgres como string; não converter para Number.
     */
    id: string;
    nome: string;
    email: string;
    perfil: 'ADM' | 'GESTOR_FROTA' | 'SOLICITANTE_INTERNO' | 'MOTORISTA' | 'ATENDENTE_SVO';
  };
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "Sessao".
 */
export interface Sessao {
  data: {
    /**
     * BIGINT serializado pelo postgres como string; não converter para Number.
     */
    id: string;
    nome: string;
    email: string;
    perfil: 'ADM' | 'GESTOR_FROTA' | 'SOLICITANTE_INTERNO' | 'MOTORISTA' | 'ATENDENTE_SVO';
  };
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "Usuario".
 */
export interface Usuario {
  /**
   * BIGINT serializado pelo postgres como string; não converter para Number.
   */
  id: string;
  nome: string;
  email: string;
  perfil: 'ADM' | 'GESTOR_FROTA' | 'SOLICITANTE_INTERNO' | 'MOTORISTA' | 'ATENDENTE_SVO';
  ativo: boolean | null;
  criado_em: string | null;
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "UsuarioStatus".
 */
export interface UsuarioStatus {
  /**
   * BIGINT serializado pelo postgres como string; não converter para Number.
   */
  id: string;
  nome: string;
  email: string;
  perfil: 'ADM' | 'GESTOR_FROTA' | 'SOLICITANTE_INTERNO' | 'MOTORISTA' | 'ATENDENTE_SVO';
  ativo: boolean | null;
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "CriarUsuario".
 */
export interface CriarUsuario {
  nome: string;
  email: string;
  perfil: 'ADM' | 'GESTOR_FROTA' | 'SOLICITANTE_INTERNO' | 'MOTORISTA' | 'ATENDENTE_SVO';
  /**
   * Máximo 72 bytes UTF-8; não caracteres. Nome/email são trimados pelo serviço atual.
   */
  senha: string;
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "EditarUsuario".
 */
export interface EditarUsuario {
  nome: string;
  email: string;
  perfil: 'ADM' | 'GESTOR_FROTA' | 'SOLICITANTE_INTERNO' | 'MOTORISTA' | 'ATENDENTE_SVO';
  /**
   * Máximo 72 bytes UTF-8; não caracteres. Nome/email são trimados pelo serviço atual.
   */
  senha?: string;
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "StatusUsuario".
 */
export interface StatusUsuario {
  ativo: boolean;
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "Atividade".
 */
export interface Atividade {
  /**
   * BIGINT serializado pelo postgres como string; não converter para Number.
   */
  id: string;
  usuarioId: string | null;
  descricao: string;
  dataHora: string | null;
  usuarioNome: string | null;
}
/**
 * CPF/telefone/e-mail ausentes na consulta de ATENDENTE_SVO; demais perfis recebem esses campos.
 *
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "Motorista".
 */
export interface Motorista {
  /**
   * BIGINT serializado pelo postgres como string; não converter para Number.
   */
  id: string;
  usuario_id: string | null;
  nome: string;
  cnh: string;
  categoria_cnh: string;
  /**
   * Representação atual do driver; DATE é serializado como ISO com hora, sem conversão histórica.
   */
  validade_cnh: string;
  status: ('DISPONIVEL' | 'EM_VIAGEM' | 'FOLGA' | 'AFASTADO') | null;
  criado_em: string | null;
  grupo_operacional?: ('SVO' | 'ADMINISTRATIVO' | 'AMBOS') | null;
  cpf?: string | null;
  telefone?: string | null;
  email?: string | null;
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "Motoristas".
 */
export interface Motoristas {
  /**
   * Items: CPF/telefone/e-mail ausentes na consulta de ATENDENTE_SVO; demais perfis recebem esses campos.
   */
  data: {
    /**
     * BIGINT serializado pelo postgres como string; não converter para Number.
     */
    id: string;
    usuario_id: string | null;
    nome: string;
    cnh: string;
    categoria_cnh: string;
    /**
     * Representação atual do driver; DATE é serializado como ISO com hora, sem conversão histórica.
     */
    validade_cnh: string;
    status: ('DISPONIVEL' | 'EM_VIAGEM' | 'FOLGA' | 'AFASTADO') | null;
    criado_em: string | null;
    grupo_operacional?: ('SVO' | 'ADMINISTRATIVO' | 'AMBOS') | null;
    cpf?: string | null;
    telefone?: string | null;
    email?: string | null;
  }[];
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "RespostaMotorista".
 */
export interface RespostaMotorista {
  /**
   * CPF/telefone/e-mail ausentes na consulta de ATENDENTE_SVO; demais perfis recebem esses campos.
   */
  data: {
    /**
     * BIGINT serializado pelo postgres como string; não converter para Number.
     */
    id: string;
    usuario_id: string | null;
    nome: string;
    cnh: string;
    categoria_cnh: string;
    /**
     * Representação atual do driver; DATE é serializado como ISO com hora, sem conversão histórica.
     */
    validade_cnh: string;
    status: ('DISPONIVEL' | 'EM_VIAGEM' | 'FOLGA' | 'AFASTADO') | null;
    criado_em: string | null;
    grupo_operacional?: ('SVO' | 'ADMINISTRATIVO' | 'AMBOS') | null;
    cpf?: string | null;
    telefone?: string | null;
    email?: string | null;
  };
}
/**
 * Legado não aplicado como validador HTTP: controller valida data de calendário, dígitos CPF/telefone, normaliza CPF/telefone e trim da CNH; e-mail opcional vincula um usuário MOTORISTA existente.
 *
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "CriarMotorista".
 */
export interface CriarMotorista {
  nome: string;
  cnh: string;
  categoria_cnh: 'A' | 'B' | 'C' | 'D' | 'E';
  validade_cnh: string;
  status?: ('DISPONIVEL' | 'EM_VIAGEM' | 'FOLGA' | 'AFASTADO') | null;
  cpf?: string | null;
  telefone?: string | null;
  email?: string | null;
  grupo_operacional?: ('SVO' | 'ADMINISTRATIVO' | 'AMBOS') | null;
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "EditarMotorista".
 */
export interface EditarMotorista {
  nome?: string;
  cnh?: string;
  categoria_cnh?: 'A' | 'B' | 'C' | 'D' | 'E';
  validade_cnh?: string;
  status?: 'DISPONIVEL' | 'EM_VIAGEM' | 'FOLGA' | 'AFASTADO';
  cpf?: string | null;
  telefone?: string | null;
  email?: string | null;
  grupo_operacional?: 'SVO' | 'ADMINISTRATIVO' | 'AMBOS';
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "CriarEscalaMotorista".
 */
export interface CriarEscalaMotorista {
  /**
   * ISO 8601 com fuso; persistido como timestamptz.
   */
  inicio: string;
  /**
   * ISO 8601 com fuso; persistido como timestamptz.
   */
  fim: string;
  situacao: 'EM_ESCALA' | 'FORA_DE_ESCALA';
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "CriarImpedimentoMotorista".
 */
export interface CriarImpedimentoMotorista {
  tipo: 'FOLGA' | 'AFASTADO';
  /**
   * ISO 8601 com fuso; persistido como timestamptz.
   */
  inicio: string;
  fim?: string | null;
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "CancelarRegistroMotorista".
 */
export interface CancelarRegistroMotorista {
  motivo: string;
}
/**
 * Motivo administrativo obrigatório. Não registrar diagnóstico ou dado médico.
 *
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "MotivoTransicaoMotorista".
 */
export interface MotivoTransicaoMotorista {
  motivo: string;
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "RespostaEscalaMotorista".
 */
export interface RespostaEscalaMotorista {
  data: {
    /**
     * BIGINT serializado pelo postgres como string; não converter para Number.
     */
    id: string;
    /**
     * BIGINT serializado pelo postgres como string; não converter para Number.
     */
    motoristaId: string;
    inicio: string;
    fim: string;
    situacao: 'EM_ESCALA' | 'FORA_DE_ESCALA';
    estado: 'VIGENTE' | 'CANCELADA';
    /**
     * BIGINT serializado pelo postgres como string; não converter para Number.
     */
    autorId: string;
    criadoEm: string;
    cancelamento: {
      /**
       * BIGINT serializado pelo postgres como string; não converter para Number.
       */
      autorId: string;
      em: string;
      motivo: string;
    } | null;
  };
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "ListaEscalasMotorista".
 */
export interface ListaEscalasMotorista {
  data: {
    /**
     * BIGINT serializado pelo postgres como string; não converter para Number.
     */
    id: string;
    /**
     * BIGINT serializado pelo postgres como string; não converter para Number.
     */
    motoristaId: string;
    inicio: string;
    fim: string;
    situacao: 'EM_ESCALA' | 'FORA_DE_ESCALA';
    estado: 'VIGENTE' | 'CANCELADA';
    /**
     * BIGINT serializado pelo postgres como string; não converter para Number.
     */
    autorId: string;
    criadoEm: string;
    cancelamento: {
      /**
       * BIGINT serializado pelo postgres como string; não converter para Number.
       */
      autorId: string;
      em: string;
      motivo: string;
    } | null;
  }[];
  meta: {
    page: number;
    limit: number;
    total: number;
  };
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "RespostaImpedimentoMotorista".
 */
export interface RespostaImpedimentoMotorista {
  data: {
    /**
     * BIGINT serializado pelo postgres como string; não converter para Number.
     */
    id: string;
    /**
     * BIGINT serializado pelo postgres como string; não converter para Number.
     */
    motoristaId: string;
    tipo: 'FOLGA' | 'AFASTADO';
    inicio: string;
    /**
     * null = término não informado.
     */
    fim: string | null;
    estado: 'VIGENTE' | 'CANCELADA';
    /**
     * BIGINT serializado pelo postgres como string; não converter para Number.
     */
    autorId: string;
    criadoEm: string;
    cancelamento: {
      /**
       * BIGINT serializado pelo postgres como string; não converter para Number.
       */
      autorId: string;
      em: string;
      motivo: string;
    } | null;
  };
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "ListaImpedimentosMotorista".
 */
export interface ListaImpedimentosMotorista {
  data: {
    /**
     * BIGINT serializado pelo postgres como string; não converter para Number.
     */
    id: string;
    /**
     * BIGINT serializado pelo postgres como string; não converter para Number.
     */
    motoristaId: string;
    tipo: 'FOLGA' | 'AFASTADO';
    inicio: string;
    /**
     * null = término não informado.
     */
    fim: string | null;
    estado: 'VIGENTE' | 'CANCELADA';
    /**
     * BIGINT serializado pelo postgres como string; não converter para Number.
     */
    autorId: string;
    criadoEm: string;
    cancelamento: {
      /**
       * BIGINT serializado pelo postgres como string; não converter para Number.
       */
      autorId: string;
      em: string;
      motivo: string;
    } | null;
  }[];
  meta: {
    page: number;
    limit: number;
    total: number;
  };
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "RespostaTransicaoMotorista".
 */
export interface RespostaTransicaoMotorista {
  data: {
    /**
     * BIGINT serializado pelo postgres como string; não converter para Number.
     */
    id: string;
    /**
     * BIGINT serializado pelo postgres como string; não converter para Number.
     */
    motoristaId: string;
    versao: number;
    acao: 'INATIVACAO' | 'REATIVACAO';
    motivo: string;
    /**
     * BIGINT serializado pelo postgres como string; não converter para Number.
     */
    autorId: string;
    criadoEm: string;
  };
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "ListaTransicoesMotorista".
 */
export interface ListaTransicoesMotorista {
  data: {
    /**
     * BIGINT serializado pelo postgres como string; não converter para Number.
     */
    id: string;
    /**
     * BIGINT serializado pelo postgres como string; não converter para Number.
     */
    motoristaId: string;
    versao: number;
    acao: 'INATIVACAO' | 'REATIVACAO';
    motivo: string;
    /**
     * BIGINT serializado pelo postgres como string; não converter para Number.
     */
    autorId: string;
    criadoEm: string;
  }[];
  meta: {
    page: number;
    limit: number;
    total: number;
  };
  situacao: {
    /**
     * BIGINT serializado pelo postgres como string; não converter para Number.
     */
    motoristaId: string;
    /**
     * Somente pela última transição registrada; sem transição = nunca inativado por este fluxo.
     */
    inativo: boolean;
  };
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "DetalheAbastecimento".
 */
export interface DetalheAbastecimento {
  /**
   * BIGINT serializado pelo postgres como string; não converter para Number.
   */
  id: string;
  /**
   * BIGINT serializado pelo postgres como string; não converter para Number.
   */
  veiculo_id: string;
  motorista_id: string | null;
  /**
   * NUMERIC serializado pelo driver como string, preservando precisão.
   */
  litragem: string;
  /**
   * NUMERIC serializado pelo driver como string, preservando precisão.
   */
  valor_total: string;
  quilometragem: number | null;
  /**
   * Representação atual do driver; DATE é serializado como ISO com hora, sem conversão histórica.
   */
  data_abastecimento: string;
  criado_em: string | null;
  posto: string | null;
  tanque_completo: boolean;
  comprovante_nome: string | null;
  veiculo_placa: string | null;
  motorista_nome: string | null;
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "RespostaDetalheAbastecimento".
 */
export interface RespostaDetalheAbastecimento {
  data: {
    /**
     * BIGINT serializado pelo postgres como string; não converter para Number.
     */
    id: string;
    /**
     * BIGINT serializado pelo postgres como string; não converter para Number.
     */
    veiculo_id: string;
    motorista_id: string | null;
    /**
     * NUMERIC serializado pelo driver como string, preservando precisão.
     */
    litragem: string;
    /**
     * NUMERIC serializado pelo driver como string, preservando precisão.
     */
    valor_total: string;
    quilometragem: number | null;
    /**
     * Representação atual do driver; DATE é serializado como ISO com hora, sem conversão histórica.
     */
    data_abastecimento: string;
    criado_em: string | null;
    posto: string | null;
    tanque_completo: boolean;
    comprovante_nome: string | null;
    veiculo_placa: string | null;
    motorista_nome: string | null;
  };
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "ListaAbastecimentos".
 */
export interface ListaAbastecimentos {
  data: {
    /**
     * BIGINT serializado pelo postgres como string; não converter para Number.
     */
    id: string;
    /**
     * BIGINT serializado pelo postgres como string; não converter para Number.
     */
    veiculo_id: string;
    motorista_id: string | null;
    /**
     * NUMERIC serializado pelo driver como string, preservando precisão.
     */
    litragem: string;
    /**
     * NUMERIC serializado pelo driver como string, preservando precisão.
     */
    valor_total: string;
    quilometragem: number | null;
    /**
     * Representação atual do driver; DATE é serializado como ISO com hora, sem conversão histórica.
     */
    data_abastecimento: string;
    criado_em: string | null;
    posto: string | null;
    tanque_completo: boolean;
    comprovante_nome: string | null;
    veiculo_placa: string | null;
    motorista_nome: string | null;
  }[];
  meta?: {
    page: number;
    limit: number;
    total: number;
  };
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "HistoricoAbastecimentos".
 */
export interface HistoricoAbastecimentos {
  data: {
    /**
     * BIGINT serializado pelo postgres como string; não converter para Number.
     */
    id: string;
    /**
     * BIGINT serializado pelo postgres como string; não converter para Number.
     */
    veiculo_id: string;
    motorista_id: string | null;
    /**
     * NUMERIC serializado pelo driver como string, preservando precisão.
     */
    litragem: string;
    /**
     * NUMERIC serializado pelo driver como string, preservando precisão.
     */
    valor_total: string;
    quilometragem: number | null;
    /**
     * Representação atual do driver; DATE é serializado como ISO com hora, sem conversão histórica.
     */
    data_abastecimento: string;
    criado_em: string | null;
    posto: string | null;
    tanque_completo: boolean;
    comprovante_nome: string | null;
    veiculo_placa: string | null;
    motorista_nome: string | null;
  }[];
  meta: {
    page: number;
    limit: number;
    total: number;
  };
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "IndicadoresAbastecimentos".
 */
export interface IndicadoresAbastecimentos {
  data: {
    estado: 'DISPONIVEL' | 'SEM_ABASTECIMENTOS';
    quantidade: number;
    /**
     * NUMERIC serializado pelo driver como string, preservando precisão.
     */
    totalLitros: string;
    /**
     * NUMERIC serializado pelo driver como string, preservando precisão.
     */
    totalCusto: string;
    custoPorLitro: string | null;
    periodoObservado: {
      inicio: string | null;
      fim: string | null;
    };
    kmObservadosPorVeiculo: {
      /**
       * BIGINT serializado pelo postgres como string; não converter para Number.
       */
      veiculoId: string;
      leiturasComKm: number;
      leiturasSemKm: number;
      menorKm: number | null;
      maiorKm: number | null;
    }[];
    consumoPorDistancia:
      | {
          estado: 'DISPONIVEL';
          /**
           * NUMERIC serializado pelo driver como string, preservando precisão.
           */
          valor: string;
          motivo: null;
          trechosValidos: number;
          unidade: 'km/L';
          porVeiculo: (
            | {
                estado: 'DISPONIVEL';
                /**
                 * NUMERIC serializado pelo driver como string, preservando precisão.
                 */
                valor: string;
                motivo: null;
                trechosValidos: number;
                /**
                 * BIGINT serializado pelo postgres como string; não converter para Number.
                 */
                veiculoId: string;
              }
            | {
                estado: 'DADOS_INSUFICIENTES';
                valor: null;
                motivo: 'SEM_TRECHO_VALIDO';
                trechosValidos: 0;
                /**
                 * BIGINT serializado pelo postgres como string; não converter para Number.
                 */
                veiculoId: string;
              }
          )[];
        }
      | {
          estado: 'DADOS_INSUFICIENTES';
          valor: null;
          motivo: 'SEM_TRECHO_VALIDO';
          trechosValidos: 0;
          unidade: 'km/L';
          porVeiculo: (
            | {
                estado: 'DISPONIVEL';
                /**
                 * NUMERIC serializado pelo driver como string, preservando precisão.
                 */
                valor: string;
                motivo: null;
                trechosValidos: number;
                /**
                 * BIGINT serializado pelo postgres como string; não converter para Number.
                 */
                veiculoId: string;
              }
            | {
                estado: 'DADOS_INSUFICIENTES';
                valor: null;
                motivo: 'SEM_TRECHO_VALIDO';
                trechosValidos: 0;
                /**
                 * BIGINT serializado pelo postgres como string; não converter para Number.
                 */
                veiculoId: string;
              }
          )[];
        };
  };
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "Abastecimento".
 */
export interface Abastecimento {
  /**
   * BIGINT serializado pelo postgres como string; não converter para Number.
   */
  id: string;
  /**
   * BIGINT serializado pelo postgres como string; não converter para Number.
   */
  veiculo_id: string;
  motorista_id: string | null;
  /**
   * NUMERIC serializado pelo driver como string, preservando precisão.
   */
  litragem: string;
  /**
   * NUMERIC serializado pelo driver como string, preservando precisão.
   */
  valor_total: string;
  quilometragem: number | null;
  /**
   * Representação atual do driver; DATE é serializado como ISO com hora, sem conversão histórica.
   */
  data_abastecimento: string;
  criado_em: string | null;
  posto: string | null;
  tanque_completo: boolean;
  comprovante_nome: string | null;
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "RespostaAbastecimento".
 */
export interface RespostaAbastecimento {
  data: {
    /**
     * BIGINT serializado pelo postgres como string; não converter para Number.
     */
    id: string;
    /**
     * BIGINT serializado pelo postgres como string; não converter para Number.
     */
    veiculo_id: string;
    motorista_id: string | null;
    /**
     * NUMERIC serializado pelo driver como string, preservando precisão.
     */
    litragem: string;
    /**
     * NUMERIC serializado pelo driver como string, preservando precisão.
     */
    valor_total: string;
    quilometragem: number | null;
    /**
     * Representação atual do driver; DATE é serializado como ISO com hora, sem conversão histórica.
     */
    data_abastecimento: string;
    criado_em: string | null;
    posto: string | null;
    tanque_completo: boolean;
    comprovante_nome: string | null;
  };
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "Abastecimentos".
 */
export interface Abastecimentos {
  data: {
    /**
     * BIGINT serializado pelo postgres como string; não converter para Number.
     */
    id: string;
    /**
     * BIGINT serializado pelo postgres como string; não converter para Number.
     */
    veiculo_id: string;
    motorista_id: string | null;
    /**
     * NUMERIC serializado pelo driver como string, preservando precisão.
     */
    litragem: string;
    /**
     * NUMERIC serializado pelo driver como string, preservando precisão.
     */
    valor_total: string;
    quilometragem: number | null;
    /**
     * Representação atual do driver; DATE é serializado como ISO com hora, sem conversão histórica.
     */
    data_abastecimento: string;
    criado_em: string | null;
    posto: string | null;
    tanque_completo: boolean;
    comprovante_nome: string | null;
    veiculo_placa: string | null;
    motorista_nome: string | null;
  }[];
}
/**
 * RF40/SCRUM-186: motorista, km e posto opcionais. Litros/valor positivos numeric(10,2); km inteiro não negativo. Autoria sempre da sessão; campos extras ignorados. Comprovante legado JPEG/PNG mantém validação de assinatura no service.
 *
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "CriarAbastecimento".
 */
export interface CriarAbastecimento {
  veiculo_id: number | string;
  motorista_id?: (number | string) | null;
  posto?: string | null;
  litragem: number | string;
  valor_total: number | string;
  quilometragem?: number | null;
  data_abastecimento: string;
  tanque_completo?: boolean;
  comprovante?: {
    nome: string;
    tipo: 'image/jpeg' | 'image/png';
    dadosBase64: string;
  } | null;
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "Documentos".
 */
export interface Documentos {
  data: {
    /**
     * BIGINT serializado pelo postgres como string; não converter para Number.
     */
    id: string;
    tipo: 'DOCUMENTO_VEICULO' | 'CNH_MOTORISTA';
    descricao: string;
    relacionado_id: string | null;
    /**
     * Representação atual do driver; DATE é serializado como ISO com hora, sem conversão histórica.
     */
    data_validade: string;
    status: 'SEM_VALIDADE' | 'VENCIDA' | 'PROXIMA_DO_VENCIMENTO' | 'REGULAR';
  }[];
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "PendenciasDocumentos".
 */
export interface PendenciasDocumentos {
  data: {
    /**
     * BIGINT serializado pelo postgres como string; não converter para Number.
     */
    id: string;
    tipo: 'DOCUMENTO_VEICULO' | 'CNH_MOTORISTA';
    descricao: string;
    /**
     * Representação atual do driver; DATE é serializado como ISO com hora, sem conversão histórica.
     */
    data_validade: string;
    status: 'SEM_VALIDADE' | 'VENCIDA' | 'PROXIMA_DO_VENCIMENTO' | 'REGULAR';
    dias_restantes: number;
  }[];
}
/**
 * JSON até 1 MiB. Multipart converte veiculo_id para Number; campo arquivo PDF/JPEG/PNG até 5 MiB, assinatura verificada; até dez campos de 4 KiB. Data exige calendário válido.
 *
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "CriarDocumento".
 */
export interface CriarDocumento {
  veiculo_id: number;
  tipo_documento: string;
  data_vencimento: string;
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "RespostaDocumento".
 */
export interface RespostaDocumento {
  data: {
    /**
     * BIGINT serializado pelo postgres como string; não converter para Number.
     */
    id: string;
    veiculo_id: string | null;
    tipo_documento: string;
    /**
     * Representação atual do driver; DATE é serializado como ISO com hora, sem conversão histórica.
     */
    data_vencimento: string;
    status_regular: boolean | null;
    arquivo_nome: string | null;
    arquivo_tipo: string | null;
  };
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "DocumentoAtual".
 */
export interface DocumentoAtual {
  /**
   * BIGINT serializado pelo postgres como string; não converter para Number.
   */
  id: string;
  tipo: 'DOCUMENTO_VEICULO' | 'CNH_MOTORISTA';
  registroId: string | null;
  dataValidade: string;
  tipoDocumento: string | null;
  numeroCnh: string | null;
  categoriaCnh: string | null;
  regular: boolean | null;
  diasRestantes: number;
  versao: number;
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "ListaDocumental".
 */
export interface ListaDocumental {
  data: {
    /**
     * BIGINT serializado pelo postgres como string; não converter para Number.
     */
    id: string;
    tipo: 'DOCUMENTO_VEICULO' | 'CNH_MOTORISTA';
    registroId: string | null;
    dataValidade: string;
    tipoDocumento: string | null;
    numeroCnh: string | null;
    categoriaCnh: string | null;
    regular: boolean | null;
    diasRestantes: number;
    versao: number;
  }[];
  meta: {
    page: number;
    limit: number;
    total: number;
  };
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "DetalheDocumental".
 */
export interface DetalheDocumental {
  data: {
    /**
     * BIGINT serializado pelo postgres como string; não converter para Number.
     */
    id: string;
    tipo: 'DOCUMENTO_VEICULO' | 'CNH_MOTORISTA';
    registroId: string | null;
    dataValidade: string;
    tipoDocumento: string | null;
    numeroCnh: string | null;
    categoriaCnh: string | null;
    regular: boolean | null;
    diasRestantes: number;
    versao: number;
  };
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "HistoricoDocumental".
 */
export interface HistoricoDocumental {
  data: {
    /**
     * BIGINT serializado pelo postgres como string; não converter para Number.
     */
    id: string;
    versao: number;
    dataValidade: string;
    tipoDocumento: string | null;
    numeroCnh: string | null;
    categoriaCnh: string | null;
    regular: boolean | null;
    anexoId: string | null;
    /**
     * BIGINT serializado pelo postgres como string; não converter para Number.
     */
    autorId: string;
    criadoEm: string;
  }[];
  meta: {
    page: number;
    limit: number;
    total: number;
  };
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "AlterarDocumento".
 */
export interface AlterarDocumento {
  versao: number;
  dataValidade: string;
  tipoDocumento?: string;
  numeroCnh?: string;
  categoriaCnh?: 'A' | 'B' | 'C' | 'D' | 'E';
  anexoId?: string | null;
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "CriarMultaRecebida".
 */
export interface CriarMultaRecebida {
  veiculoId: string;
  autoInfracao: string;
  dataRecebimento: string;
  dataInfracao: string;
  descricao: string;
  valor: string;
  dataVencimento?: string | null;
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "MultaRecebida".
 */
export interface MultaRecebida {
  /**
   * BIGINT serializado pelo postgres como string; não converter para Number.
   */
  id: string;
  /**
   * BIGINT serializado pelo postgres como string; não converter para Number.
   */
  veiculoId: string;
  placa: string;
  autoInfracao: string;
  dataRecebimento: string;
  dataInfracao: string;
  descricao: string;
  valor: string;
  dataVencimento: string | null;
  arquivoNome: string | null;
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "ListaMultasRecebidas".
 */
export interface ListaMultasRecebidas {
  data: {
    /**
     * BIGINT serializado pelo postgres como string; não converter para Number.
     */
    id: string;
    /**
     * BIGINT serializado pelo postgres como string; não converter para Number.
     */
    veiculoId: string;
    placa: string;
    autoInfracao: string;
    dataRecebimento: string;
    dataInfracao: string;
    descricao: string;
    valor: string;
    dataVencimento: string | null;
    arquivoNome: string | null;
  }[];
  meta: {
    page: number;
    limit: number;
    total: number;
  };
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "RespostaMultaRecebida".
 */
export interface RespostaMultaRecebida {
  data: {
    /**
     * BIGINT serializado pelo postgres como string; não converter para Number.
     */
    id: string;
    /**
     * BIGINT serializado pelo postgres como string; não converter para Number.
     */
    veiculoId: string;
    placa: string;
    autoInfracao: string;
    dataRecebimento: string;
    dataInfracao: string;
    descricao: string;
    valor: string;
    dataVencimento: string | null;
    arquivoNome: string | null;
  };
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "AlertasDocumentais".
 */
export interface AlertasDocumentais {
  data: {
    /**
     * BIGINT serializado pelo postgres como string; não converter para Number.
     */
    id: string;
    tipo: 'DOCUMENTO_VEICULO' | 'CNH_MOTORISTA';
    registroId: string | null;
    descricao: string;
    responsavel: string | null;
    dataValidade: string;
    diasRestantes: number;
    fase: 'VENCIDO' | 'HOJE' | 'SEMANA' | 'MES';
  }[];
  meta: {
    page: number;
    limit: number;
    total: number;
  };
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "GraficosPeriodo".
 */
export interface GraficosPeriodo {
  data: {
    veiculosPorStatus: {
      status: string | null;
      total: number;
    }[];
    solicitacoesPorStatus: {
      status: string | null;
      total: number;
    }[];
    periodo: {
      periodo: 'hoje' | '7d' | '30d' | 'personalizado';
      inicio: string;
      fim: string;
      criterio: 'dataHoraSaida';
      fuso: 'America/Maceio';
    };
  };
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "DashboardGestorIndicadores".
 */
export interface DashboardGestorIndicadores {
  data: {
    veiculosPorStatus: {
      status: string | null;
      total: number;
    }[];
    motoristasDisponiveis: number | null;
    motoristasDisponiveisMotivo: string | null;
    solicitacoesPorStatus: {
      status: string | null;
      total: number;
    }[];
    proximasViagens: {
      /**
       * BIGINT serializado pelo postgres como string; não converter para Number.
       */
      id: string;
      codigo: string;
      solicitante_id: string | null;
      origem: string;
      destino: string;
      /**
       * Timestamp sem fuso no banco, serializado pelo driver como ISO; não redefine seu significado histórico.
       */
      data_hora_saida: string;
      qtd_passageiros: number | null;
      status: string | null;
      motivo_rejeicao: string | null;
      criado_em: string | null;
      veiculo_id: string | null;
      motorista_id: string | null;
    }[];
    periodo: {
      periodo: 'hoje' | '7d' | '30d' | 'personalizado';
      inicio: string;
      fim: string;
      criterio: 'dataHoraSaida';
      fuso: 'America/Maceio';
    };
    indicadores: {
      periodo: {
        periodo: 'hoje' | '7d' | '30d' | 'personalizado';
        inicio: string;
        fim: string;
        criterio: 'dataHoraSaida';
        fuso: 'America/Maceio';
      };
      pendentes: number;
      /**
       * Estado atual APROVADA dos pedidos com saída no período; não conta eventos de decisão. Semântica provisória sujeita ao aceite da equipe.
       */
      aprovadas: number;
      /**
       * Estado atual REPROVADA dos pedidos com saída no período; não conta eventos de decisão. Semântica provisória sujeita ao aceite da equipe.
       */
      reprovadas: number;
      veiculosDisponiveis: number;
      filaAguardandoAnalise: {
        /**
         * BIGINT serializado pelo postgres como string; não converter para Number.
         */
        id: string;
        codigo: string;
        codigoExibicao: string;
        origem: string;
        destino: string;
        criadoEm: string | null;
        acao: 'ANALISAR';
      }[];
      atividadeRecente: {
        /**
         * BIGINT serializado pelo postgres como string; não converter para Number.
         */
        id: string;
        /**
         * BIGINT serializado pelo postgres como string; não converter para Number.
         */
        solicitacaoId: string;
        codigo: string;
        descricao: string;
        dataHora: string | null;
        responsavelId: string | null;
      }[];
      decisoesRecentes: {
        /**
         * BIGINT serializado pelo postgres como string; não converter para Number.
         */
        id: string;
        /**
         * BIGINT serializado pelo postgres como string; não converter para Number.
         */
        solicitacaoId: string;
        codigo: string;
        descricao: string;
        dataHora: string | null;
        responsavelId: string | null;
      }[];
      indicadoresIndisponiveis: {
        indicador: 'IND-02' | 'IND-08' | 'IND-09';
        estado: 'indisponivel';
        motivo: string;
      }[];
    };
  };
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "Dashboard".
 */
export interface Dashboard {
  data: Record<string, never>;
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "Graficos".
 */
export interface Graficos {
  data: {
    veiculosPorStatus: {
      status: string | null;
      total: number;
    }[];
    solicitacoesPorStatus: {
      status: string | null;
      total: number;
    }[];
  };
}
/**
 * motoristasDisponiveis é a contagem de TODOS os motoristas; cálculo legado preservado. Não há endpoint /kpis ou filtro por período.
 *
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "DashboardGestor".
 */
export interface DashboardGestor {
  data: {
    veiculosPorStatus: {
      status: string | null;
      total: number;
    }[];
    motoristasDisponiveis: number;
    solicitacoesPorStatus: {
      status: string | null;
      total: number;
    }[];
    proximasViagens: {
      /**
       * BIGINT serializado pelo postgres como string; não converter para Number.
       */
      id: string;
      codigo: string;
      solicitante_id: string | null;
      origem: string;
      destino: string;
      /**
       * Timestamp sem fuso no banco, serializado pelo driver como ISO; não redefine seu significado histórico.
       */
      data_hora_saida: string;
      qtd_passageiros: number | null;
      status: string | null;
      motivo_rejeicao: string | null;
      criado_em: string | null;
      veiculo_id: string | null;
      motorista_id: string | null;
    }[];
  };
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "PendenciasDashboard".
 */
export interface PendenciasDashboard {
  data: {
    motoristas: {
      /**
       * BIGINT serializado pelo postgres como string; não converter para Number.
       */
      id: string;
      nome: string;
      /**
       * Representação atual do driver; DATE é serializado como ISO com hora, sem conversão histórica.
       */
      vencimento: string;
      situacao: string;
    }[];
    documentos: {
      /**
       * BIGINT serializado pelo postgres como string; não converter para Number.
       */
      id: string;
      tipo_documento: string;
      /**
       * Representação atual do driver; DATE é serializado como ISO com hora, sem conversão histórica.
       */
      vencimento: string;
      placa: string;
      modelo: string;
      situacao: string;
    }[];
  };
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "CriarSolicitacaoSvo".
 */
export interface CriarSolicitacaoSvo {
  localFalecimento: string;
  enderecoRemocao: string;
  solicitanteNome: string;
  nomeFalecido?: string | null;
  solicitanteParentesco?: string | null;
  solicitanteTelefone?: string | null;
  observacoesMedicas?: string | null;
  pontoReferencia?: string | null;
  canalAtendimento?: 'TELEFONE';
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "SolicitacaoSvo".
 */
export interface SolicitacaoSvo {
  solicitacao: {
    /**
     * BIGINT serializado pelo postgres como string; não converter para Number.
     */
    id: string;
    codigo: string;
    statusTriagem: 'AGUARDANDO_TRIAGEM';
    criadoEm: string | null;
  };
  atividades: string[];
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "SalvarTriagemParcialSvo".
 */
export interface SalvarTriagemParcialSvo {
  triagemObservacoes: string;
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "TriagemParcialSvo".
 */
export interface TriagemParcialSvo {
  /**
   * BIGINT serializado pelo postgres como string; não converter para Number.
   */
  solicitacaoId: string;
  statusTriagem: 'AGUARDANDO_TRIAGEM';
  triagemObservacoes: string;
  atividades: string[];
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "TriagemFinalSvo".
 */
export interface TriagemFinalSvo {
  solicitacao: {
    /**
     * BIGINT serializado pelo postgres como string; não converter para Number.
     */
    id: string;
    codigo: string;
    statusTriagem: 'CONFIRMADA_SVO' | 'ENCAMINHADA_IML';
    /**
     * BIGINT serializado pelo postgres como string; não converter para Number.
     */
    triadoPorId: string;
    triadoEm: string;
  };
  ordemColeta: {
    /**
     * BIGINT serializado pelo postgres como string; não converter para Number.
     */
    id: string;
    codigo: string;
    status: 'PENDENTE_ALOCACAO';
    quantidadeCorpos: number;
  } | null;
  atividades: string[];
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "DespacharSvo".
 */
export interface DespacharSvo {
  motoristaId: number;
  veiculoId: number;
}
/**
 * Conversão legada explícita para Number; precisão de BIGINT acima de MAX_SAFE_INTEGER não é garantida.
 *
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "OrdemDespachada".
 */
export interface OrdemDespachada {
  id: number;
  motorista_id: number;
  veiculo_id: number;
  status: 'EM_DESLOCAMENTO';
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "ListaAcompanhamentoSvo".
 */
export interface ListaAcompanhamentoSvo {
  data: {
    protocolo: string;
    statusTriagem: ('AGUARDANDO_TRIAGEM' | 'CONFIRMADA_SVO' | 'ENCAMINHADA_IML') | null;
    statusOrdem: ('PENDENTE_ALOCACAO' | 'EM_DESLOCAMENTO' | 'EM_TRANSPORTE' | 'CONCLUIDA' | 'CANCELADA') | null;
  }[];
  meta: {
    page: number;
    limit: number;
    total: number;
  };
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "ListaSolicitacoesSvoAdm".
 */
export interface ListaSolicitacoesSvoAdm {
  data: {
    /**
     * BIGINT serializado pelo postgres como string; não converter para Number.
     */
    id: string;
    protocolo: string;
    criadoEm: string | null;
    solicitanteNome: string;
    localFalecimento: string;
    atendenteNome: string | null;
    statusTriagem: ('AGUARDANDO_TRIAGEM' | 'CONFIRMADA_SVO' | 'ENCAMINHADA_IML') | null;
    statusOrdem: ('PENDENTE_ALOCACAO' | 'EM_DESLOCAMENTO' | 'EM_TRANSPORTE' | 'CONCLUIDA' | 'CANCELADA') | null;
  }[];
  meta: {
    page: number;
    limit: number;
    total: number;
  };
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "ListaSolicitacoesSvoPaginada".
 */
export interface ListaSolicitacoesSvoPaginada {
  data: {
    /**
     * BIGINT serializado pelo postgres como string; não converter para Number.
     */
    id: string;
    codigo: string;
    statusTriagem: string | null;
    criadoEm: string | null;
  }[];
  meta: {
    page: number;
    limit: number;
    total: number;
  };
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "ListaOrdensSvoPaginada".
 */
export interface ListaOrdensSvoPaginada {
  data: {
    /**
     * BIGINT serializado pelo postgres como string; não converter para Number.
     */
    id: string;
    codigo: string;
    status: string | null;
    /**
     * BIGINT serializado pelo postgres como string; não converter para Number.
     */
    solicitacaoId: string;
    solicitacaoCodigo: string;
    quantidadeCorpos: number | null;
  }[];
  meta: {
    page: number;
    limit: number;
    total: number;
  };
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "DetalheSolicitacaoSvo".
 */
export interface DetalheSolicitacaoSvo {
  /**
   * BIGINT serializado pelo postgres como string; não converter para Number.
   */
  id: string;
  codigo: string;
  statusTriagem: string | null;
  criadoEm: string | null;
  triagemObservacoes: string | null;
  triadoPorId: string | null;
  triadoEm: string | null;
  localFalecimento: string;
  enderecoRemocao: string;
  pontoReferencia: string | null;
  canalAtendimento: string | null;
  solicitanteNome: string;
  solicitanteParentesco: string | null;
  solicitanteTelefone: string | null;
  nomeFalecido: string | null;
  observacoesMedicas: string | null;
  ordemColeta: {
    /**
     * BIGINT serializado pelo postgres como string; não converter para Number.
     */
    id: string;
    codigo: string;
    status: string | null;
    quantidadeCorpos: number | null;
    motoristaId: string | null;
    veiculoId: string | null;
  } | null;
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "DetalheOrdemSvo".
 */
export interface DetalheOrdemSvo {
  /**
   * BIGINT serializado pelo postgres como string; não converter para Number.
   */
  id: string;
  codigo: string;
  status: string | null;
  /**
   * BIGINT serializado pelo postgres como string; não converter para Number.
   */
  solicitacaoId: string;
  solicitacaoCodigo: string;
  quantidadeCorpos: number | null;
  statusTriagem: string | null;
  motoristaId: string | null;
  veiculoId: string | null;
  kmInicial: number | null;
  kmFinal: number | null;
  dataInicio: string | null;
  dataFim: string | null;
  enderecoRemocao: string;
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "HistoricoSvo".
 */
export interface HistoricoSvo {
  data: {
    /**
     * BIGINT serializado pelo postgres como string; não converter para Number.
     */
    id: string;
    descricao: string;
    dataHora: string | null;
    usuarioId: string | null;
    usuarioNome: string | null;
  }[];
  meta: {
    page: number;
    limit: number;
    total: number;
  };
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "DashboardOperacionalSvo".
 */
export interface DashboardOperacionalSvo {
  periodo: 'hoje' | '7d' | '30d';
  inicio: string;
  fim: string;
  indicadores: {
    aguardandoTriagem: number;
    confirmadasSvo: number;
    ordensColeta: number;
    encaminhadasIml: number;
  };
  visaoGeral: {
    aguardandoTriagem: number;
    confirmadasSvo: number;
    encaminhadasIml: number;
    semClassificacao: number;
  };
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "FilasOperacionaisSvo".
 */
export interface FilasOperacionaisSvo {
  aguardandoTriagem: {
    total: number;
    itens: {
      /**
       * BIGINT serializado pelo postgres como string; não converter para Number.
       */
      id: string;
      codigo: string;
      criadoEm: string | null;
    }[];
  };
  aguardandoDespacho: {
    total: number;
    itens: {
      /**
       * BIGINT serializado pelo postgres como string; não converter para Number.
       */
      id: string;
      codigo: string;
      solicitacaoCodigo: string;
      quantidadeCorpos: number | null;
    }[];
  };
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "AtividadesRecentesSvo".
 */
export interface AtividadesRecentesSvo {
  data: {
    /**
     * BIGINT serializado pelo postgres como string; não converter para Number.
     */
    id: string;
    descricao: string;
    dataHora: string | null;
    usuarioId: string | null;
    usuarioNome: string | null;
  }[];
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "RecursosDisponiveisSvo".
 */
export interface RecursosDisponiveisSvo {
  motoristas: {
    /**
     * BIGINT serializado pelo postgres como string; não converter para Number.
     */
    id: string;
    nome: string;
  }[];
  veiculos: {
    /**
     * BIGINT serializado pelo postgres como string; não converter para Number.
     */
    id: string;
    placa: string;
    modelo: string;
    ocupacao: number;
    capacidade: 4;
    disponivel: boolean;
  }[];
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "OcupacaoSvo".
 */
export interface OcupacaoSvo {
  /**
   * BIGINT serializado pelo postgres como string; não converter para Number.
   */
  id: string;
  placa: string;
  ocupacao: number;
  capacidade: 4;
  disponivel: boolean;
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "MinhasOrdensSvo".
 */
export interface MinhasOrdensSvo {
  data: {
    /**
     * BIGINT serializado pelo postgres como string; não converter para Number.
     */
    id: string;
    codigo: string;
    solicitacaoCodigo: string;
    status: 'PENDENTE_ALOCACAO' | 'EM_DESLOCAMENTO' | 'EM_TRANSPORTE' | 'CONCLUIDA' | 'CANCELADA';
    quantidadeCorpos: number | null;
    veiculoId: string | null;
    kmInicial: number | null;
    kmFinal: number | null;
    enderecoRemocao: string;
    dataInicio: string | null;
    dataFim: string | null;
  }[];
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "MinhaOrdemSvo".
 */
export interface MinhaOrdemSvo {
  /**
   * BIGINT serializado pelo postgres como string; não converter para Number.
   */
  id: string;
  codigo: string;
  solicitacaoCodigo: string;
  status: 'PENDENTE_ALOCACAO' | 'EM_DESLOCAMENTO' | 'EM_TRANSPORTE' | 'CONCLUIDA' | 'CANCELADA';
  quantidadeCorpos: number | null;
  veiculoId: string | null;
  kmInicial: number | null;
  kmFinal: number | null;
  enderecoRemocao: string;
  dataInicio: string | null;
  dataFim: string | null;
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "IniciarOrdemSvo".
 */
export interface IniciarOrdemSvo {
  kmInicial: number;
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "ConcluirOrdemSvo".
 */
export interface ConcluirOrdemSvo {
  kmFinal: number;
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "CancelarOrdemSvo".
 */
export type CancelarOrdemSvo = Record<string, never>;
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "OrdemExecucaoSvo".
 */
export interface OrdemExecucaoSvo {
  /**
   * BIGINT serializado pelo postgres como string; não converter para Number.
   */
  id: string;
  status: 'PENDENTE_ALOCACAO' | 'EM_DESLOCAMENTO' | 'EM_TRANSPORTE' | 'CONCLUIDA' | 'CANCELADA';
  dataInicio: string | null;
  dataFim: string | null;
  kmInicial: number | null;
  kmFinal: number | null;
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "EditarSolicitacaoViagem".
 */
export interface EditarSolicitacaoViagem {
  origem?: string;
  destino?: string;
  finalidade?: string;
  /**
   * ISO com offset explícito até ±15:59, sem ano zero; a normalização institucional deve permanecer entre os anos 0001 e 9999.
   */
  dataHoraSaida?: string;
  qtdPassageiros?: number;
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "AgendarSolicitacaoViagem".
 */
export interface AgendarSolicitacaoViagem {
  /**
   * Inteiro em string entre -9223372036854775808 e 9223372036854775807; zero permitido, sujeito à existência do recurso.
   */
  motoristaId: string;
  /**
   * Inteiro em string entre -9223372036854775808 e 9223372036854775807; zero permitido, sujeito à existência do recurso.
   */
  veiculoId: string;
  /**
   * ISO com offset explícito até ±15:59, sem ano zero; a normalização institucional deve permanecer entre os anos 0001 e 9999.
   */
  dataHoraRetornoPrevisto: string;
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "RespostaAgendamentoSolicitacaoViagem".
 */
export interface RespostaAgendamentoSolicitacaoViagem {
  data: {
    /**
     * BIGINT serializado pelo postgres como string; não converter para Number.
     */
    id: string;
    status: 'AGENDADA';
    /**
     * BIGINT serializado pelo postgres como string; não converter para Number.
     */
    motoristaId: string;
    /**
     * BIGINT serializado pelo postgres como string; não converter para Number.
     */
    veiculoId: string;
    dataHoraSaida: string;
    dataHoraRetornoPrevisto: string;
  };
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "RejeitarSolicitacaoViagem".
 */
export interface RejeitarSolicitacaoViagem {
  motivo: string;
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "RespostaDecisaoSolicitacaoViagem".
 */
export interface RespostaDecisaoSolicitacaoViagem {
  data: {
    /**
     * BIGINT serializado pelo postgres como string; não converter para Number.
     */
    id: string;
    status: 'APROVADA' | 'REPROVADA';
    motivoRejeicao: string | null;
  };
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "CriarSolicitacaoViagem".
 */
export interface CriarSolicitacaoViagem {
  origem: string;
  destino: string;
  finalidade: string;
  /**
   * ISO com offset explícito até ±15:59, sem ano zero; a normalização institucional deve permanecer entre os anos 0001 e 9999.
   */
  dataHoraSaida: string;
  qtdPassageiros: number;
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "SolicitacaoViagem".
 */
export interface SolicitacaoViagem {
  /**
   * BIGINT serializado pelo postgres como string; não converter para Number.
   */
  id: string;
  codigo: string;
  codigoExibicao: string;
  solicitante: {
    /**
     * BIGINT serializado pelo postgres como string; não converter para Number.
     */
    id: string;
    nome: string | null;
  } | null;
  origem: string;
  destino: string;
  finalidade: string | null;
  dataHoraSaida: string;
  qtdPassageiros: number | null;
  status:
    ('PENDENTE' | 'APROVADA' | 'AGENDADA' | 'PRONTA_PARA_INICIAR' | 'EM_ANDAMENTO' | 'CONCLUIDA' | 'REPROVADA') | null;
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "RespostaSolicitacaoViagem".
 */
export interface RespostaSolicitacaoViagem {
  data: {
    /**
     * BIGINT serializado pelo postgres como string; não converter para Number.
     */
    id: string;
    codigo: string;
    codigoExibicao: string;
    solicitante: {
      /**
       * BIGINT serializado pelo postgres como string; não converter para Number.
       */
      id: string;
      nome: string | null;
    } | null;
    origem: string;
    destino: string;
    finalidade: string | null;
    dataHoraSaida: string;
    qtdPassageiros: number | null;
    status:
      | ('PENDENTE' | 'APROVADA' | 'AGENDADA' | 'PRONTA_PARA_INICIAR' | 'EM_ANDAMENTO' | 'CONCLUIDA' | 'REPROVADA')
      | null;
  };
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "ListaSolicitacoesViagem".
 */
export interface ListaSolicitacoesViagem {
  data: {
    /**
     * BIGINT serializado pelo postgres como string; não converter para Number.
     */
    id: string;
    codigo: string;
    codigoExibicao: string;
    solicitante: {
      /**
       * BIGINT serializado pelo postgres como string; não converter para Number.
       */
      id: string;
      nome: string | null;
    } | null;
    origem: string;
    destino: string;
    finalidade: string | null;
    dataHoraSaida: string;
    qtdPassageiros: number | null;
    status:
      | ('PENDENTE' | 'APROVADA' | 'AGENDADA' | 'PRONTA_PARA_INICIAR' | 'EM_ANDAMENTO' | 'CONCLUIDA' | 'REPROVADA')
      | null;
  }[];
  meta: {
    page: number;
    limit: number;
    total: number;
  };
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "RespostaDetalheSolicitacaoViagem".
 */
export interface RespostaDetalheSolicitacaoViagem {
  data: {
    /**
     * BIGINT serializado pelo postgres como string; não converter para Number.
     */
    id: string;
    codigo: string;
    codigoExibicao: string;
    solicitante: {
      /**
       * BIGINT serializado pelo postgres como string; não converter para Number.
       */
      id: string;
      nome: string | null;
    } | null;
    origem: string;
    destino: string;
    finalidade: string | null;
    dataHoraSaida: string;
    qtdPassageiros: number | null;
    status:
      | ('PENDENTE' | 'APROVADA' | 'AGENDADA' | 'PRONTA_PARA_INICIAR' | 'EM_ANDAMENTO' | 'CONCLUIDA' | 'REPROVADA')
      | null;
    motivoRejeicao: string | null;
    dataHoraRetornoPrevisto: string | null;
    motorista: {
      /**
       * BIGINT serializado pelo postgres como string; não converter para Number.
       */
      id: string;
      nome: string;
    } | null;
    veiculo: {
      /**
       * BIGINT serializado pelo postgres como string; não converter para Number.
       */
      id: string;
      placa: string;
      modelo: string;
    } | null;
  };
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "RespostaHistoricoSolicitacaoViagem".
 */
export interface RespostaHistoricoSolicitacaoViagem {
  data: {
    /**
     * BIGINT serializado pelo postgres como string; não converter para Number.
     */
    id: string;
    descricao: string;
    /**
     * Timestamp da auditoria sem fuso; não se infere UTC ou offset histórico.
     */
    dataHora: string | null;
    responsavel?: {
      /**
       * BIGINT serializado pelo postgres como string; não converter para Number.
       */
      id: string;
      nome: string | null;
    } | null;
  }[];
  meta: {
    page: number;
    limit: number;
    total: number;
  };
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "ConsultarAgendaViagem".
 */
export interface ConsultarAgendaViagem {
  inicio: string;
  fim: string;
  page?: string;
  limit?: string;
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "ConsultarDisponibilidadeViagem".
 */
export interface ConsultarDisponibilidadeViagem {
  inicio: string;
  fim: string;
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "ReagendarSolicitacaoViagem".
 */
export interface ReagendarSolicitacaoViagem {
  /**
   * Inteiro em string entre -9223372036854775808 e 9223372036854775807; zero permitido, sujeito à existência do recurso.
   */
  motoristaId: string;
  /**
   * Inteiro em string entre -9223372036854775808 e 9223372036854775807; zero permitido, sujeito à existência do recurso.
   */
  veiculoId: string;
  /**
   * ISO com offset explícito até ±15:59, sem ano zero; a normalização institucional deve permanecer entre os anos 0001 e 9999.
   */
  dataHoraRetornoPrevisto: string;
  /**
   * ISO com offset explícito até ±15:59, sem ano zero; a normalização institucional deve permanecer entre os anos 0001 e 9999.
   */
  dataHoraSaida: string;
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "RespostaAgendaViagem".
 */
export interface RespostaAgendaViagem {
  data: {
    /**
     * BIGINT serializado pelo postgres como string; não converter para Number.
     */
    id: string;
    codigo: string;
    codigoExibicao: string;
    status: 'AGENDADA';
    origem: string;
    destino: string;
    finalidade: string | null;
    qtdPassageiros: number | null;
    motorista: {
      /**
       * BIGINT serializado pelo postgres como string; não converter para Number.
       */
      id: string;
      nome: string;
    } | null;
    veiculo: {
      /**
       * BIGINT serializado pelo postgres como string; não converter para Number.
       */
      id: string;
      placa: string;
      modelo: string;
    } | null;
    dataHoraSaida: string;
    dataHoraRetornoPrevisto: string | null;
  }[];
  meta: {
    page: number;
    limit: number;
    total: number;
  };
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "RespostaDisponibilidadeViagem".
 */
export interface RespostaDisponibilidadeViagem {
  data: {
    motoristas: {
      /**
       * BIGINT serializado pelo postgres como string; não converter para Number.
       */
      id: string;
      nome: string;
    }[];
    veiculos: {
      /**
       * BIGINT serializado pelo postgres como string; não converter para Number.
       */
      id: string;
      placa: string;
      modelo: string;
    }[];
  };
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "IndicadoresManutencao".
 */
export interface IndicadoresManutencao {
  data: {
    referencia: {
      /**
       * ISO com offset explícito até ±15:59, sem ano zero; a normalização institucional deve permanecer entre os anos 0001 e 9999.
       */
      instante: string;
      dataCivil: string;
      fuso: 'America/Maceio';
    };
    filtros: {
      veiculoId: string | null;
      tipo: ('PREVENTIVA' | 'CORRETIVA') | null;
    };
    estoqueAtual: {
      veiculosEmManutencao: number;
      agendadas: number;
      emAndamento: number;
      atrasadas: number;
    };
    periodo: {
      inicio: string | null;
      fim: string | null;
      fimExclusivo: string | null;
      criterioConcluidas: 'CONCLUSAO_EFETIVA';
      criterioCusto: 'ENTRADA_PLANEJADA';
      concluidas: number;
      custo: {
        totalConhecido: string | null;
        comCustoInformado: number;
        comCustoDesconhecido: number;
      };
    };
    alertas: {
      preventivasProximos7Dias: {
        total: number;
        limite: 20;
        /**
         * No máximo 20 itens, em ordem determinística.
         *
         * @maxItems 20
         */
        itens: {
          id: string;
          veiculo: {
            id: string;
            placa: string;
          };
          tipo: 'PREVENTIVA' | 'CORRETIVA';
          status: 'AGENDADA' | 'EM_ANDAMENTO';
          entrada: string;
          conclusaoPrevista: string;
        }[];
        inicio: string;
        fimExclusivo: string;
      };
      atrasos: {
        total: number;
        limite: 20;
        /**
         * No máximo 20 itens, em ordem determinística.
         *
         * @maxItems 20
         */
        itens: {
          id: string;
          veiculo: {
            id: string;
            placa: string;
          };
          tipo: 'PREVENTIVA' | 'CORRETIVA';
          status: 'AGENDADA' | 'EM_ANDAMENTO';
          entrada: string;
          conclusaoPrevista: string;
        }[];
      };
    };
  };
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "CadastroManutencao".
 */
export interface CadastroManutencao {
  tipo: 'PREVENTIVA' | 'CORRETIVA';
  descricao: string;
  entrada: string;
  conclusaoPrevista: string;
  quilometragem: number;
  prestador?: string | null;
  custo?: string | null;
  observacoes?: string | null;
  veiculoId: string;
  iniciarImediatamente?: boolean;
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "EditarManutencao".
 */
export interface EditarManutencao {
  tipo?: 'PREVENTIVA' | 'CORRETIVA';
  descricao?: string;
  entrada?: string;
  conclusaoPrevista?: string;
  quilometragem?: number;
  prestador?: string | null;
  custo?: string | null;
  observacoes?: string | null;
  /**
   * ISO com offset explícito até ±15:59, sem ano zero; a normalização institucional deve permanecer entre os anos 0001 e 9999.
   */
  iniciadaEm?: string;
  /**
   * ISO com offset explícito até ±15:59, sem ano zero; a normalização institucional deve permanecer entre os anos 0001 e 9999.
   */
  concluidaEm?: string;
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "RespostaManutencao".
 */
export interface RespostaManutencao {
  data: {
    id: string;
    veiculo: {
      id: string;
      placa: string;
      vinculo: 'PROPRIO' | 'LOCADO';
    };
    tipo: 'PREVENTIVA' | 'CORRETIVA';
    descricao: string;
    status: 'AGENDADA' | 'EM_ANDAMENTO' | 'CONCLUIDA' | 'CANCELADA';
    entrada: string;
    conclusaoPrevista: string;
    prestador: string | null;
    custo: string | null;
    atrasada: boolean;
    quilometragem: number;
    observacoes: string | null;
    iniciadaEm: string | null;
    concluidaEm: string | null;
    canceladaEm: string | null;
    /**
     * ISO com offset explícito até ±15:59, sem ano zero; a normalização institucional deve permanecer entre os anos 0001 e 9999.
     */
    criadoEm: string;
    /**
     * ISO com offset explícito até ±15:59, sem ano zero; a normalização institucional deve permanecer entre os anos 0001 e 9999.
     */
    atualizadoEm: string;
    versao: string;
  };
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "ListaManutencoes".
 */
export interface ListaManutencoes {
  data: {
    id: string;
    veiculo: {
      id: string;
      placa: string;
      vinculo: 'PROPRIO' | 'LOCADO';
    };
    tipo: 'PREVENTIVA' | 'CORRETIVA';
    descricao: string;
    status: 'AGENDADA' | 'EM_ANDAMENTO' | 'CONCLUIDA' | 'CANCELADA';
    entrada: string;
    conclusaoPrevista: string;
    prestador: string | null;
    custo: string | null;
    atrasada: boolean;
  }[];
  meta: {
    page: number;
    limit: number;
    total: number;
  };
}
/**
 * This interface was referenced by `ApiSchemas`'s JSON-Schema
 * via the `definition` "HistoricoManutencao".
 */
export interface HistoricoManutencao {
  data: {
    id: string;
    manutencaoId: string;
    evento: 'CONCLUSAO' | 'CORRECAO_DATAS' | 'REABERTURA' | 'CANCELAMENTO' | 'REATIVACAO';
    statusAnterior: 'AGENDADA' | 'EM_ANDAMENTO' | 'CONCLUIDA' | 'CANCELADA';
    statusPosterior: 'AGENDADA' | 'EM_ANDAMENTO' | 'CONCLUIDA' | 'CANCELADA';
    anterior: {
      entrada: string;
      conclusaoPrevista: string;
      iniciadaEm: string | null;
      concluidaEm: string | null;
      canceladaEm: string | null;
    };
    posterior: {
      entrada: string;
      conclusaoPrevista: string;
      iniciadaEm: string | null;
      concluidaEm: string | null;
      canceladaEm: string | null;
    };
    autorId: string;
    /**
     * ISO com offset explícito até ±15:59, sem ano zero; a normalização institucional deve permanecer entre os anos 0001 e 9999.
     */
    registradoEm: string;
  }[];
  meta: {
    page: number;
    limit: number;
    total: number;
  };
}

export interface ApiOperations {
  'fornecedores_get__api_fornecedores': { body: undefined; response: ApiSchemas['ListaFornecedores'] };
  'fornecedores_post__api_fornecedores': { body: ApiSchemas['CriarFornecedor']; response: ApiSchemas['RespostaFornecedor'] };
  'fornecedores_get__api_fornecedores_id_': { body: undefined; response: ApiSchemas['DetalheFornecedor'] };
  'fornecedores_patch__api_fornecedores_id_': { body: ApiSchemas['EditarFornecedor']; response: ApiSchemas['RespostaFornecedor'] };
  'viagens_post__api_viagens': { body: ApiSchemas['CriarViagem']; response: ApiSchemas['DetalheViagem'] };
  'viagens_get__api_viagens': { body: undefined; response: ApiSchemas['ListaViagens'] };
  'viagens_get__api_viagens_pendentes_validacao': { body: undefined; response: ApiSchemas['ListaViagens'] };
  'viagens_patch__api_viagens_id_encerrar': { body: ApiSchemas['ExecutarViagem']; response: ApiSchemas['RespostaExecucaoViagem'] };
  'viagens_get__api_viagens_id_evidencias': { body: undefined; response: ApiSchemas['ListaEvidenciasViagem'] };
  'viagens_get__api_viagens_evidencias_id_': { body: undefined; response: Blob };
  'viagens_get__api_viagens_id_': { body: undefined; response: ApiSchemas['DetalheViagem'] };
  'viagens_get__api_viagens_id_historico': { body: undefined; response: ApiSchemas['HistoricoViagem'] };
  'viagens_patch__api_viagens_id_corrigir_quilometragem': { body: ApiSchemas['CorrigirQuilometragem']; response: ApiSchemas['RespostaCorrecaoViagem'] };
  'viagens_get__api_viagens_id_correcoes': { body: undefined; response: ApiSchemas['ListaCorrecoesViagem'] };
  'viagens_patch__api_viagens_id_validar': { body: undefined; response: ApiSchemas['ValidacaoViagem'] };
  'viagens_patch__api_viagens_id_iniciar': { body: ApiSchemas['ExecutarViagem']; response: ApiSchemas['RespostaExecucaoViagem'] };
  'viagens_patch__api_viagens_id_concluir': { body: ApiSchemas['ExecutarViagem']; response: ApiSchemas['RespostaExecucaoViagem'] };
  'viagens_get__api_viagens_minhas': { body: undefined; response: ApiSchemas['ListaMinhasViagens'] };
  'notificacoes_get__api_motorista_notificacoes': { body: undefined; response: ApiSchemas['ListaNotificacoes'] };
  'notificacoes_patch__api_motorista_notificacoes_id_lida': { body: undefined; response: ApiSchemas['NotificacoesAtualizadas'] };
  'relatorios_get__api_relatorios': { body: undefined; response: ApiSchemas['RespostaRelatorio'] };
  'relatorios_get__api_relatorios_recursos': { body: undefined; response: ApiSchemas['RecursosRelatorios'] };
  'relatorios_get__api_svo_relatorios': { body: undefined; response: ApiSchemas['RespostaRelatorio'] };
  'relatorios_get__api_svo_relatorios_recursos': { body: undefined; response: ApiSchemas['RecursosRelatorios'] };
  'notificacoes_get__api_notificacoes': { body: undefined; response: ApiSchemas['ListaNotificacoes'] };
  'notificacoes_post__api_notificacoes_ler_todas': { body: undefined; response: ApiSchemas['NotificacoesAtualizadas'] };
  'notificacoes_post__api_notificacoes_id_ler': { body: undefined; response: ApiSchemas['NotificacoesAtualizadas'] };
  'notificacoes_post__api_notificacoes_sincronizar': { body: undefined; response: ApiSchemas['NotificacoesAtualizadas'] };
  'solicitacoes_get__api_solicitacoes_viagem_id_': { body: undefined; response: ApiSchemas['RespostaDetalheSolicitacaoViagem'] };
  'solicitacoes_patch__api_solicitacoes_viagem_id_': { body: ApiSchemas['EditarSolicitacaoViagem']; response: ApiSchemas['RespostaSolicitacaoViagem'] };
  'solicitacoes_get__api_solicitacoes_viagem_id_historico': { body: undefined; response: ApiSchemas['RespostaHistoricoSolicitacaoViagem'] };
  'solicitacoes_get__api_solicitacoes_viagem_agenda': { body: undefined; response: ApiSchemas['RespostaAgendaViagem'] };
  'solicitacoes_get__api_solicitacoes_viagem_disponibilidade': { body: undefined; response: ApiSchemas['RespostaDisponibilidadeViagem'] };
  'solicitacoes_post__api_solicitacoes_viagem_id_reagendar': { body: ApiSchemas['ReagendarSolicitacaoViagem']; response: ApiSchemas['RespostaAgendamentoSolicitacaoViagem'] };
  'solicitacoes_post__api_solicitacoes_viagem_id_agendar': { body: ApiSchemas['AgendarSolicitacaoViagem']; response: ApiSchemas['RespostaAgendamentoSolicitacaoViagem'] };
  'solicitacoes_post__api_solicitacoes_viagem_id_aprovar': { body: undefined; response: ApiSchemas['RespostaDecisaoSolicitacaoViagem'] };
  'solicitacoes_post__api_solicitacoes_viagem_id_rejeitar': { body: ApiSchemas['RejeitarSolicitacaoViagem']; response: ApiSchemas['RespostaDecisaoSolicitacaoViagem'] };
  'solicitacoes_post__api_solicitacoes_viagem': { body: ApiSchemas['CriarSolicitacaoViagem']; response: ApiSchemas['RespostaSolicitacaoViagem'] };
  'solicitacoes_get__api_solicitacoes_viagem': { body: undefined; response: ApiSchemas['ListaSolicitacoesViagem'] };
  'auth_post__api_auth_login': { body: ApiSchemas['Credenciais']; response: ApiSchemas['Login'] };
  'auth_get__api_auth_sessao': { body: undefined; response: ApiSchemas['Sessao'] };
  'usuarios_get__api_admin_usuarios': { body: undefined; response: ApiSchemas['Usuarios'] };
  'usuarios_post__api_admin_usuarios': { body: ApiSchemas['CriarUsuario']; response: ApiSchemas['Usuario'] };
  'usuarios_put__api_admin_usuarios_id_': { body: ApiSchemas['EditarUsuario']; response: ApiSchemas['Usuario'] };
  'usuarios_patch__api_admin_usuarios_id_status': { body: ApiSchemas['StatusUsuario']; response: ApiSchemas['UsuarioStatus'] };
  'auditoria_get__api_admin_auditoria_logs': { body: undefined; response: ApiSchemas['Auditoria'] };
  'dashboard_get__api_dashboard': { body: undefined; response: ApiSchemas['DashboardConsolidado'] };
  'dashboard_get__api_dashboard_graficos': { body: undefined; response: ApiSchemas['GraficosPeriodo'] };
  'dashboard_get__api_dashboard_pendencias': { body: undefined; response: ApiSchemas['PendenciasDashboard'] };
  'dashboard_get__api_dashboard_gestor': { body: undefined; response: ApiSchemas['DashboardGestorIndicadores'] };
  'svo_get__api_svo_recursos_disponiveis': { body: undefined; response: ApiSchemas['RecursosDisponiveisSvo'] };
  'svo_get__api_svo_veiculos_id_ocupacao': { body: undefined; response: ApiSchemas['OcupacaoSvo'] };
  'svo_get__api_svo_ordens_coleta_minhas': { body: undefined; response: ApiSchemas['MinhasOrdensSvo'] };
  'svo_get__api_svo_ordens_coleta_minhas_id_': { body: undefined; response: ApiSchemas['MinhaOrdemSvo'] };
  'svo_patch__api_svo_ordens_coleta_id_iniciar': { body: ApiSchemas['IniciarOrdemSvo']; response: ApiSchemas['OrdemExecucaoSvo'] };
  'svo_patch__api_svo_ordens_coleta_id_etapa': { body: undefined; response: ApiSchemas['OrdemExecucaoSvo'] };
  'svo_patch__api_svo_ordens_coleta_id_concluir': { body: ApiSchemas['ConcluirOrdemSvo']; response: ApiSchemas['OrdemExecucaoSvo'] };
  'svo_patch__api_svo_ordens_coleta_id_cancelar': { body: ApiSchemas['CancelarOrdemSvo']; response: ApiSchemas['OrdemExecucaoSvo'] };
  'svo_get__api_svo_ordens_coleta': { body: undefined; response: ApiSchemas['OrdensSvo'] };
  'svo_get__api_svo_solicitacoes': { body: undefined; response: ApiSchemas['SolicitacoesSvo'] };
  'svo_post__api_svo_solicitacoes': { body: ApiSchemas['CriarSolicitacaoSvo']; response: ApiSchemas['SolicitacaoSvo'] };
  'svo_patch__api_svo_solicitacoes_id_triagem': { body: ApiSchemas['SalvarTriagemParcialSvo']; response: ApiSchemas['TriagemParcialSvo'] };
  'svo_post__api_svo_solicitacoes_id_triagem': { body: ApiSchemas['FinalizarTriagemSvo']; response: ApiSchemas['TriagemFinalSvo'] };
  'svo_patch__api_svo_ordens_coleta_id_despachar': { body: ApiSchemas['DespacharSvo']; response: ApiSchemas['OrdemDespachada'] };
  'svo_get__api_svo_acompanhamento': { body: undefined; response: ApiSchemas['ListaAcompanhamentoSvo'] };
  'svo_get__api_svo_solicitacoes_adm': { body: undefined; response: ApiSchemas['ListaSolicitacoesSvoAdm'] };
  'svo_get__api_svo_solicitacoes_paginadas': { body: undefined; response: ApiSchemas['ListaSolicitacoesSvoPaginada'] };
  'svo_get__api_svo_solicitacoes_id_': { body: undefined; response: ApiSchemas['DetalheSolicitacaoSvo'] };
  'svo_get__api_svo_solicitacoes_id_historico': { body: undefined; response: ApiSchemas['HistoricoSvo'] };
  'svo_get__api_svo_ordens_coleta_paginadas': { body: undefined; response: ApiSchemas['ListaOrdensSvoPaginada'] };
  'svo_get__api_svo_ordens_coleta_id_': { body: undefined; response: ApiSchemas['DetalheOrdemSvo'] };
  'svo_get__api_svo_ordens_coleta_id_historico': { body: undefined; response: ApiSchemas['HistoricoSvo'] };
  'svo_get__api_svo_dashboard': { body: undefined; response: ApiSchemas['DashboardOperacionalSvo'] };
  'svo_get__api_svo_dashboard_filas': { body: undefined; response: ApiSchemas['FilasOperacionaisSvo'] };
  'svo_get__api_svo_dashboard_atividades': { body: undefined; response: ApiSchemas['AtividadesRecentesSvo'] };
  'veiculos_get__api_veiculos_id_foto': { body: undefined; response: ApiSchemas['FotoVeiculoResposta'] };
  'veiculos_put__api_veiculos_id_foto': { body: ApiSchemas['FotoVeiculoEntrada']; response: ApiSchemas['FotoVeiculoResposta'] };
  'veiculos_get__api_veiculos': { body: undefined; response: ApiSchemas['ListaVeiculos'] };
  'veiculos_post__api_veiculos': { body: ApiSchemas['CriarVeiculo']; response: ApiSchemas['RespostaVeiculo'] };
  'veiculos_put__api_veiculos_id_': { body: ApiSchemas['EditarVeiculo']; response: ApiSchemas['RespostaVeiculo'] };
  'veiculos_patch__api_veiculos_id_': { body: ApiSchemas['EditarVeiculo']; response: ApiSchemas['RespostaVeiculo'] };
  'veiculos_delete__api_veiculos_id_': { body: undefined; response: ApiSchemas['ExclusaoVeiculo'] };
  'motoristas_get__api_motoristas': { body: undefined; response: ApiSchemas['Motoristas'] };
  'motoristas_post__api_motoristas': { body: ApiSchemas['CriarMotorista']; response: ApiSchemas['RespostaMotorista'] };
  'motoristas_put__api_motoristas_id_': { body: ApiSchemas['EditarMotorista']; response: ApiSchemas['RespostaMotorista'] };
  'motoristas_patch__api_motoristas_id_': { body: ApiSchemas['EditarMotorista']; response: ApiSchemas['RespostaMotorista'] };
  'motoristas_delete__api_motoristas_id_': { body: undefined; response: ApiSchemas['Exclusao'] };
  'motoristas_get__api_motoristas_id_escalas': { body: undefined; response: ApiSchemas['ListaEscalasMotorista'] };
  'motoristas_post__api_motoristas_id_escalas': { body: ApiSchemas['CriarEscalaMotorista']; response: ApiSchemas['RespostaEscalaMotorista'] };
  'motoristas_post__api_motoristas_id_escalas_registroId_cancelamento': { body: ApiSchemas['CancelarRegistroMotorista']; response: ApiSchemas['RespostaEscalaMotorista'] };
  'motoristas_get__api_motoristas_id_impedimentos': { body: undefined; response: ApiSchemas['ListaImpedimentosMotorista'] };
  'motoristas_post__api_motoristas_id_impedimentos': { body: ApiSchemas['CriarImpedimentoMotorista']; response: ApiSchemas['RespostaImpedimentoMotorista'] };
  'motoristas_post__api_motoristas_id_impedimentos_registroId_cancelamento': { body: ApiSchemas['CancelarRegistroMotorista']; response: ApiSchemas['RespostaImpedimentoMotorista'] };
  'motoristas_get__api_motoristas_id_transicoes': { body: undefined; response: ApiSchemas['ListaTransicoesMotorista'] };
  'motoristas_post__api_motoristas_id_inativacao': { body: ApiSchemas['MotivoTransicaoMotorista']; response: ApiSchemas['RespostaTransicaoMotorista'] };
  'motoristas_post__api_motoristas_id_reativacao': { body: ApiSchemas['MotivoTransicaoMotorista']; response: ApiSchemas['RespostaTransicaoMotorista'] };
  'abastecimentos_get__api_abastecimentos_id_comprovante': { body: undefined; response: Blob };
  'abastecimentos_post__api_abastecimentos_id_comprovante': { body: FormData; response: ApiSchemas['RespostaAnexo'] };
  'abastecimentos_get__api_abastecimentos_indicadores': { body: undefined; response: ApiSchemas['IndicadoresAbastecimentos'] };
  'abastecimentos_get__api_abastecimentos': { body: undefined; response: ApiSchemas['ListaAbastecimentos'] };
  'abastecimentos_post__api_abastecimentos': { body: ApiSchemas['CriarAbastecimento']; response: ApiSchemas['RespostaAbastecimento'] };
  'abastecimentos_get__api_abastecimentos_id_': { body: undefined; response: ApiSchemas['RespostaDetalheAbastecimento'] };
  'abastecimentos_get__api_veiculos_id_abastecimentos': { body: undefined; response: ApiSchemas['HistoricoAbastecimentos'] };
  'anotacoes_post__api_anotacoes': { body: ApiSchemas['CriarAnotacao']; response: ApiSchemas['RespostaAnotacao'] };
  'anotacoes_get__api_anotacoes': { body: undefined; response: ApiSchemas['ListaAnotacoes'] };
  'anexos_post__api_anexos': { body: FormData; response: ApiSchemas['RespostaAnexo'] };
  'anexos_get__api_anexos': { body: undefined; response: ApiSchemas['ListaAnexos'] };
  'anexos_get__api_anexos_id_': { body: undefined; response: Blob };
  'documentos_get__api_documentos_consulta': { body: undefined; response: ApiSchemas['ListaDocumental'] };
  'documentos_get__api_documentos_id_': { body: undefined; response: ApiSchemas['DetalheDocumental'] };
  'documentos_patch__api_documentos_id_': { body: ApiSchemas['AlterarDocumento']; response: ApiSchemas['DetalheDocumental'] };
  'documentos_get__api_documentos_id_historico': { body: undefined; response: ApiSchemas['HistoricoDocumental'] };
  'documentos_get__api_documentos': { body: undefined; response: ApiSchemas['Documentos'] };
  'documentos_post__api_documentos': { body: ApiSchemas['CriarDocumento']; response: ApiSchemas['RespostaDocumento'] };
  'documentos_get__api_documentos_alertas': { body: undefined; response: ApiSchemas['AlertasDocumentais'] };
  'documentos_get__api_documentos_pendencias': { body: undefined; response: ApiSchemas['PendenciasDocumentos'] };
  'multas_get__api_multas': { body: undefined; response: ApiSchemas['ListaMultasRecebidas'] };
  'multas_post__api_multas': { body: ApiSchemas['CriarMultaRecebida']; response: ApiSchemas['RespostaMultaRecebida'] };
  'multas_get__api_multas_id_arquivo': { body: undefined; response: Blob };
  'manutencoes_get__api_manutencoes': { body: undefined; response: ApiSchemas['ListaManutencoes'] };
  'manutencoes_post__api_manutencoes': { body: ApiSchemas['CadastroManutencao']; response: ApiSchemas['RespostaManutencao'] };
  'manutencoes_get__api_manutencoes_indicadores': { body: undefined; response: ApiSchemas['IndicadoresManutencao'] };
  'manutencoes_get__api_manutencoes_id_': { body: undefined; response: ApiSchemas['RespostaManutencao'] };
  'manutencoes_patch__api_manutencoes_id_': { body: ApiSchemas['EditarManutencao']; response: ApiSchemas['RespostaManutencao'] };
  'manutencoes_patch__api_manutencoes_id_status': { body: ApiSchemas['TransicaoManutencao']; response: ApiSchemas['RespostaManutencao'] };
  'manutencoes_get__api_veiculos_id_manutencoes': { body: undefined; response: ApiSchemas['ListaManutencoes'] };
  'manutencoes_get__api_manutencoes_id_historico': { body: undefined; response: ApiSchemas['HistoricoManutencao'] };
}
