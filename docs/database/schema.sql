-- Gerado de metadados PostgreSQL: T1 (#27). Não editar manualmente.
-- Grants amplos e RLS desativada reproduzem o estado anterior.
-- NÃO é configuração segura para nova publicação ou aplicação em banco existente.
SET search_path = public, pg_catalog;
CREATE TYPE public."perfil_usuario" AS ENUM ('ADM', 'GESTOR_FROTA', 'SOLICITANTE_INTERNO', 'MOTORISTA', 'ATENDENTE_SVO');
ALTER TYPE public."perfil_usuario" OWNER TO "postgres";
CREATE TYPE public."status_manutencao_veiculo" AS ENUM ('AGENDADA', 'EM_ANDAMENTO', 'CONCLUIDA', 'CANCELADA');
ALTER TYPE public."status_manutencao_veiculo" OWNER TO "supabase_admin";
CREATE TYPE public."status_motorista" AS ENUM ('DISPONIVEL', 'EM_VIAGEM', 'FOLGA', 'AFASTADO');
ALTER TYPE public."status_motorista" OWNER TO "postgres";
CREATE TYPE public."status_ordem_coleta" AS ENUM ('PENDENTE_ALOCACAO', 'EM_DESLOCAMENTO', 'EM_TRANSPORTE', 'CONCLUIDA', 'CANCELADA');
ALTER TYPE public."status_ordem_coleta" OWNER TO "postgres";
CREATE TYPE public."status_solicitacao" AS ENUM ('PENDENTE', 'APROVADA', 'AGENDADA', 'PRONTA_PARA_INICIAR', 'EM_ANDAMENTO', 'CONCLUIDA', 'REPROVADA');
ALTER TYPE public."status_solicitacao" OWNER TO "postgres";
CREATE TYPE public."status_triagem_svo" AS ENUM ('AGUARDANDO_TRIAGEM', 'CONFIRMADA_SVO', 'ENCAMINHADA_IML');
ALTER TYPE public."status_triagem_svo" OWNER TO "supabase_admin";
CREATE TYPE public."status_veiculo" AS ENUM ('DISPONIVEL', 'EM_VIAGEM', 'EM_MANUTENCAO', 'INDISPONIVEL');
ALTER TYPE public."status_veiculo" OWNER TO "postgres";
CREATE TYPE public."status_viagem" AS ENUM ('AGENDADA', 'EM_TRANSPORTE', 'CONCLUIDA', 'CANCELADA');
ALTER TYPE public."status_viagem" OWNER TO "postgres";
CREATE TYPE public."tipo_manutencao_veiculo" AS ENUM ('PREVENTIVA', 'CORRETIVA');
ALTER TYPE public."tipo_manutencao_veiculo" OWNER TO "supabase_admin";
CREATE TYPE public."tipo_veiculo" AS ENUM ('PASSEIO', 'VAN', 'AMBULANCIA', 'RABECÃO_SVO');
ALTER TYPE public."tipo_veiculo" OWNER TO "postgres";
CREATE SEQUENCE public."abastecimento_id_seq" AS bigint INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1 NO CYCLE;
ALTER SEQUENCE public."abastecimento_id_seq" OWNER TO "postgres";
CREATE SEQUENCE public."anexo_id_seq" AS bigint INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1 NO CYCLE;
ALTER SEQUENCE public."anexo_id_seq" OWNER TO "supabase_admin";
CREATE SEQUENCE public."anotacao_id_seq" AS bigint INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1 NO CYCLE;
ALTER SEQUENCE public."anotacao_id_seq" OWNER TO "supabase_admin";
CREATE SEQUENCE public."documento_historico_id_seq" AS bigint INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1 NO CYCLE;
ALTER SEQUENCE public."documento_historico_id_seq" OWNER TO "supabase_admin";
CREATE SEQUENCE public."documento_veiculo_id_seq" AS bigint INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1 NO CYCLE;
ALTER SEQUENCE public."documento_veiculo_id_seq" OWNER TO "postgres";
CREATE SEQUENCE public."escala_motorista_id_seq" AS bigint INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1 NO CYCLE;
ALTER SEQUENCE public."escala_motorista_id_seq" OWNER TO "supabase_admin";
CREATE SEQUENCE public."fornecedor_locacao_id_seq" AS bigint INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1 NO CYCLE;
ALTER SEQUENCE public."fornecedor_locacao_id_seq" OWNER TO "supabase_admin";
CREATE SEQUENCE public."habilitacao_categoria_veiculo_id_seq" AS bigint INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1 NO CYCLE;
ALTER SEQUENCE public."habilitacao_categoria_veiculo_id_seq" OWNER TO "supabase_admin";
CREATE SEQUENCE public."indisponibilidade_motorista_id_seq" AS bigint INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1 NO CYCLE;
ALTER SEQUENCE public."indisponibilidade_motorista_id_seq" OWNER TO "supabase_admin";
CREATE SEQUENCE public."log_atividade_id_seq" AS bigint INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1 NO CYCLE;
ALTER SEQUENCE public."log_atividade_id_seq" OWNER TO "postgres";
CREATE SEQUENCE public."manutencao_veiculo_historico_id_seq" AS bigint INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1 NO CYCLE;
ALTER SEQUENCE public."manutencao_veiculo_historico_id_seq" OWNER TO "supabase_admin";
CREATE SEQUENCE public."manutencao_veiculo_id_seq" AS bigint INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1 NO CYCLE;
ALTER SEQUENCE public."manutencao_veiculo_id_seq" OWNER TO "supabase_admin";
CREATE SEQUENCE public."motorista_id_seq" AS bigint INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1 NO CYCLE;
ALTER SEQUENCE public."motorista_id_seq" OWNER TO "postgres";
CREATE SEQUENCE public."motorista_transicao_profissional_id_seq" AS bigint INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1 NO CYCLE;
ALTER SEQUENCE public."motorista_transicao_profissional_id_seq" OWNER TO "supabase_admin";
CREATE SEQUENCE public."multa_recebida_id_seq" AS bigint INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1 NO CYCLE;
ALTER SEQUENCE public."multa_recebida_id_seq" OWNER TO "supabase_admin";
CREATE SEQUENCE public."notificacao_id_seq" AS bigint INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1 NO CYCLE;
ALTER SEQUENCE public."notificacao_id_seq" OWNER TO "supabase_admin";
CREATE SEQUENCE public."ordem_coleta_id_seq" AS bigint INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1 NO CYCLE;
ALTER SEQUENCE public."ordem_coleta_id_seq" OWNER TO "postgres";
CREATE SEQUENCE public."solicitacao_obito_id_seq" AS bigint INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1 NO CYCLE;
ALTER SEQUENCE public."solicitacao_obito_id_seq" OWNER TO "postgres";
CREATE SEQUENCE public."solicitacao_viagem_id_seq" AS bigint INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1 NO CYCLE;
ALTER SEQUENCE public."solicitacao_viagem_id_seq" OWNER TO "postgres";
CREATE SEQUENCE public."usuario_id_seq" AS bigint INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1 NO CYCLE;
ALTER SEQUENCE public."usuario_id_seq" OWNER TO "postgres";
CREATE SEQUENCE public."veiculo_id_seq" AS bigint INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1 NO CYCLE;
ALTER SEQUENCE public."veiculo_id_seq" OWNER TO "postgres";
CREATE SEQUENCE public."viagem_correcao_id_seq" AS bigint INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1 NO CYCLE;
ALTER SEQUENCE public."viagem_correcao_id_seq" OWNER TO "supabase_admin";
CREATE SEQUENCE public."viagem_evidencia_id_seq" AS bigint INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1 NO CYCLE;
ALTER SEQUENCE public."viagem_evidencia_id_seq" OWNER TO "supabase_admin";
CREATE SEQUENCE public."viagem_id_seq" AS bigint INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1 NO CYCLE;
ALTER SEQUENCE public."viagem_id_seq" OWNER TO "postgres";
CREATE TABLE public."abastecimento" (
  "id" bigint DEFAULT nextval('abastecimento_id_seq'::regclass) NOT NULL,
  "veiculo_id" bigint NOT NULL,
  "motorista_id" bigint,
  "litragem" numeric(10,2) NOT NULL,
  "valor_total" numeric(10,2) NOT NULL,
  "quilometragem" integer,
  "data_abastecimento" date NOT NULL,
  "criado_em" timestamp without time zone DEFAULT now(),
  "posto" character varying(255),
  "tanque_completo" boolean DEFAULT false NOT NULL,
  "criado_por_id" bigint
);
ALTER TABLE public."abastecimento" OWNER TO "postgres";
CREATE TABLE public."abastecimento_comprovante" (
  "abastecimento_id" bigint NOT NULL,
  "nome" text NOT NULL,
  "tipo" text NOT NULL,
  "dados" bytea NOT NULL
);
ALTER TABLE public."abastecimento_comprovante" OWNER TO "supabase_admin";
CREATE TABLE public."anexo" (
  "id" bigint DEFAULT nextval('anexo_id_seq'::regclass) NOT NULL,
  "chave" uuid DEFAULT gen_random_uuid() NOT NULL,
  "nome" text NOT NULL,
  "tipo" text NOT NULL,
  "tamanho" integer NOT NULL,
  "sha256" text NOT NULL,
  "dados" bytea NOT NULL,
  "autor_id" bigint NOT NULL,
  "criado_em" timestamp with time zone DEFAULT clock_timestamp() NOT NULL,
  "solicitacao_viagem_id" bigint,
  "solicitacao_obito_id" bigint,
  "viagem_id" bigint,
  "ordem_coleta_id" bigint,
  "abastecimento_id" bigint,
  "veiculo_id" bigint,
  "motorista_id" bigint,
  "documento_veiculo_id" bigint
);
ALTER TABLE public."anexo" OWNER TO "supabase_admin";
CREATE TABLE public."anotacao" (
  "id" bigint DEFAULT nextval('anotacao_id_seq'::regclass) NOT NULL,
  "solicitacao_viagem_id" bigint,
  "solicitacao_obito_id" bigint,
  "viagem_id" bigint,
  "ordem_coleta_id" bigint,
  "veiculo_id" bigint,
  "texto" text NOT NULL,
  "autor_id" bigint NOT NULL,
  "criado_em" timestamp with time zone DEFAULT clock_timestamp() NOT NULL
);
ALTER TABLE public."anotacao" OWNER TO "supabase_admin";
CREATE TABLE public."documento_historico" (
  "id" bigint DEFAULT nextval('documento_historico_id_seq'::regclass) NOT NULL,
  "documento_veiculo_id" bigint,
  "motorista_id" bigint,
  "versao" integer NOT NULL,
  "tipo_documento" character varying(50),
  "data_vencimento" date NOT NULL,
  "status_regular" boolean,
  "numero_cnh" character varying(20),
  "categoria_cnh" character varying(5),
  "anexo_id" bigint,
  "autor_id" bigint NOT NULL,
  "criado_em" timestamp with time zone DEFAULT clock_timestamp() NOT NULL
);
ALTER TABLE public."documento_historico" OWNER TO "supabase_admin";
CREATE TABLE public."documento_veiculo" (
  "id" bigint DEFAULT nextval('documento_veiculo_id_seq'::regclass) NOT NULL,
  "veiculo_id" bigint,
  "tipo_documento" character varying(50) NOT NULL,
  "data_vencimento" date NOT NULL,
  "status_regular" boolean DEFAULT true,
  "arquivo_dados" bytea,
  "arquivo_nome" character varying(255),
  "arquivo_tipo" character varying(100)
);
ALTER TABLE public."documento_veiculo" OWNER TO "postgres";
CREATE TABLE public."escala_motorista" (
  "id" bigint DEFAULT nextval('escala_motorista_id_seq'::regclass) NOT NULL,
  "motorista_id" bigint NOT NULL,
  "inicio" timestamp with time zone NOT NULL,
  "fim" timestamp with time zone NOT NULL,
  "situacao" text NOT NULL,
  "estado" text DEFAULT 'VIGENTE'::text NOT NULL,
  "autor_id" bigint NOT NULL,
  "criado_em" timestamp with time zone DEFAULT clock_timestamp() NOT NULL,
  "cancelado_por_id" bigint,
  "cancelado_em" timestamp with time zone,
  "motivo_cancelamento" text
);
ALTER TABLE public."escala_motorista" OWNER TO "supabase_admin";
CREATE TABLE public."fornecedor_locacao" (
  "id" bigint DEFAULT nextval('fornecedor_locacao_id_seq'::regclass) NOT NULL,
  "razao_social" character varying(255) NOT NULL,
  "nome_fantasia" character varying(255) NOT NULL,
  "cnpj" character varying(14) NOT NULL,
  "telefone" character varying(32) NOT NULL,
  "email" character varying(254) NOT NULL,
  "endereco" character varying(500) NOT NULL,
  "ativo" boolean DEFAULT true NOT NULL,
  "criado_em" timestamp with time zone DEFAULT now() NOT NULL,
  "atualizado_em" timestamp with time zone DEFAULT now() NOT NULL
);
ALTER TABLE public."fornecedor_locacao" OWNER TO "supabase_admin";
CREATE TABLE public."habilitacao_categoria_veiculo" (
  "id" bigint DEFAULT nextval('habilitacao_categoria_veiculo_id_seq'::regclass) NOT NULL,
  "categoria_cnh" character varying(5) NOT NULL,
  "classe_veicular" text NOT NULL,
  "permitido" boolean NOT NULL,
  "fonte_normativa" text NOT NULL,
  "vigencia_inicio" date NOT NULL,
  "vigencia_fim" date,
  "autor_id" bigint NOT NULL,
  "criado_em" timestamp with time zone DEFAULT clock_timestamp() NOT NULL
);
ALTER TABLE public."habilitacao_categoria_veiculo" OWNER TO "supabase_admin";
CREATE TABLE public."indisponibilidade_motorista" (
  "id" bigint DEFAULT nextval('indisponibilidade_motorista_id_seq'::regclass) NOT NULL,
  "motorista_id" bigint NOT NULL,
  "tipo" text NOT NULL,
  "inicio" timestamp with time zone NOT NULL,
  "fim" timestamp with time zone,
  "estado" text DEFAULT 'VIGENTE'::text NOT NULL,
  "autor_id" bigint NOT NULL,
  "criado_em" timestamp with time zone DEFAULT clock_timestamp() NOT NULL,
  "cancelado_por_id" bigint,
  "cancelado_em" timestamp with time zone,
  "motivo_cancelamento" text
);
ALTER TABLE public."indisponibilidade_motorista" OWNER TO "supabase_admin";
CREATE TABLE public."log_atividade" (
  "id" bigint DEFAULT nextval('log_atividade_id_seq'::regclass) NOT NULL,
  "usuario_id" bigint,
  "descricao" text NOT NULL,
  "data_hora" timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
  "solicitacao_viagem_id" bigint,
  "tipo_evento" text
);
ALTER TABLE public."log_atividade" OWNER TO "postgres";
CREATE TABLE public."manutencao_alerta_revisao" (
  "manutencao_id" bigint NOT NULL,
  "alerta" text NOT NULL,
  "revisao" bigint DEFAULT 1 NOT NULL
);
ALTER TABLE public."manutencao_alerta_revisao" OWNER TO "supabase_admin";
CREATE TABLE public."manutencao_veiculo" (
  "id" bigint DEFAULT nextval('manutencao_veiculo_id_seq'::regclass) NOT NULL,
  "veiculo_id" bigint NOT NULL,
  "tipo" tipo_manutencao_veiculo NOT NULL,
  "descricao" text NOT NULL,
  "entrada_em" timestamp with time zone NOT NULL,
  "conclusao_prevista_em" timestamp with time zone NOT NULL,
  "iniciada_em" timestamp with time zone,
  "concluida_em" timestamp with time zone,
  "cancelada_em" timestamp with time zone,
  "quilometragem" integer NOT NULL,
  "custo" numeric,
  "prestador" text,
  "observacoes" text,
  "status" status_manutencao_veiculo NOT NULL,
  "criado_por_id" bigint NOT NULL,
  "atualizado_por_id" bigint NOT NULL,
  "criado_em" timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
  "atualizado_em" timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);
ALTER TABLE public."manutencao_veiculo" OWNER TO "supabase_admin";
CREATE TABLE public."manutencao_veiculo_historico" (
  "id" bigint DEFAULT nextval('manutencao_veiculo_historico_id_seq'::regclass) NOT NULL,
  "manutencao_id" bigint NOT NULL,
  "evento" text NOT NULL,
  "status_anterior" status_manutencao_veiculo NOT NULL,
  "status_posterior" status_manutencao_veiculo NOT NULL,
  "anterior_entrada_em" timestamp with time zone NOT NULL,
  "anterior_conclusao_prevista_em" timestamp with time zone NOT NULL,
  "anterior_iniciada_em" timestamp with time zone,
  "anterior_concluida_em" timestamp with time zone,
  "posterior_entrada_em" timestamp with time zone NOT NULL,
  "posterior_conclusao_prevista_em" timestamp with time zone NOT NULL,
  "posterior_iniciada_em" timestamp with time zone,
  "posterior_concluida_em" timestamp with time zone,
  "autor_id" bigint NOT NULL,
  "registrado_em" timestamp with time zone DEFAULT clock_timestamp() NOT NULL,
  "anterior_cancelada_em" timestamp with time zone,
  "posterior_cancelada_em" timestamp with time zone
);
ALTER TABLE public."manutencao_veiculo_historico" OWNER TO "supabase_admin";
CREATE TABLE public."motorista" (
  "id" bigint DEFAULT nextval('motorista_id_seq'::regclass) NOT NULL,
  "usuario_id" bigint,
  "nome" character varying(150) NOT NULL,
  "cnh" character varying(20) NOT NULL,
  "categoria_cnh" character varying(5) NOT NULL,
  "validade_cnh" date NOT NULL,
  "status" status_motorista DEFAULT 'DISPONIVEL'::status_motorista,
  "criado_em" timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
  "cpf" character varying(14),
  "telefone" character varying(20),
  "grupo_operacional" text
);
ALTER TABLE public."motorista" OWNER TO "postgres";
CREATE TABLE public."motorista_transicao_profissional" (
  "id" bigint DEFAULT nextval('motorista_transicao_profissional_id_seq'::regclass) NOT NULL,
  "motorista_id" bigint NOT NULL,
  "versao" integer NOT NULL,
  "versao_anterior" integer,
  "acao" text NOT NULL,
  "motivo" text NOT NULL,
  "autor_id" bigint NOT NULL,
  "criado_em" timestamp with time zone DEFAULT clock_timestamp() NOT NULL
);
ALTER TABLE public."motorista_transicao_profissional" OWNER TO "supabase_admin";
CREATE TABLE public."multa_recebida" (
  "id" bigint DEFAULT nextval('multa_recebida_id_seq'::regclass) NOT NULL,
  "veiculo_id" bigint NOT NULL,
  "auto_infracao" character varying(100) NOT NULL,
  "data_recebimento" date NOT NULL,
  "data_infracao" date NOT NULL,
  "descricao" character varying(1000) NOT NULL,
  "valor" numeric(12,2) NOT NULL,
  "data_vencimento" date,
  "arquivo_nome" character varying(255),
  "arquivo_tipo" character varying(32),
  "arquivo_dados" bytea,
  "autor_id" bigint NOT NULL,
  "criado_em" timestamp with time zone DEFAULT clock_timestamp() NOT NULL
);
ALTER TABLE public."multa_recebida" OWNER TO "supabase_admin";
CREATE TABLE public."notificacao" (
  "id" bigint DEFAULT nextval('notificacao_id_seq'::regclass) NOT NULL,
  "usuario_id" bigint NOT NULL,
  "chave" text NOT NULL,
  "titulo" character varying(200) NOT NULL,
  "descricao" text NOT NULL,
  "categoria" text NOT NULL,
  "criado_em" timestamp with time zone DEFAULT clock_timestamp() NOT NULL,
  "lida_em" timestamp with time zone,
  "tipo" text,
  "viagem_id" bigint
);
ALTER TABLE public."notificacao" OWNER TO "supabase_admin";
CREATE TABLE public."ordem_coleta" (
  "id" bigint DEFAULT nextval('ordem_coleta_id_seq'::regclass) NOT NULL,
  "solicitacao_obito_id" bigint,
  "veiculo_id" bigint,
  "motorista_id" bigint,
  "km_inicial" integer,
  "km_final" integer,
  "foto_odometro_inicio" character varying(255),
  "foto_odometro_fim" character varying(255),
  "data_inicio" timestamp without time zone,
  "data_fim" timestamp without time zone,
  "validada_por_svo" boolean DEFAULT false,
  "status" status_ordem_coleta DEFAULT 'PENDENTE_ALOCACAO'::status_ordem_coleta,
  "quantidade_corpos" smallint
);
ALTER TABLE public."ordem_coleta" OWNER TO "postgres";
CREATE TABLE public."solicitacao_obito" (
  "id" bigint DEFAULT nextval('solicitacao_obito_id_seq'::regclass) NOT NULL,
  "codigo" character varying(20) NOT NULL,
  "atendente_id" bigint,
  "nome_falecido" character varying(150),
  "local_falecimento" character varying(255) NOT NULL,
  "endereco_remocao" character varying(255) NOT NULL,
  "solicitante_nome" character varying(150) NOT NULL,
  "solicitante_parentesco" character varying(50),
  "solicitante_telefone" character varying(20),
  "observacoes_medicas" text,
  "criado_em" timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
  "status_triagem" status_triagem_svo DEFAULT 'AGUARDANDO_TRIAGEM'::status_triagem_svo,
  "canal_atendimento" character varying(20) DEFAULT 'TELEFONE'::character varying,
  "ponto_referencia" character varying(255),
  "triagem_observacoes" text,
  "triado_por_id" bigint,
  "triado_em" timestamp without time zone
);
ALTER TABLE public."solicitacao_obito" OWNER TO "postgres";
CREATE TABLE public."solicitacao_viagem" (
  "id" bigint DEFAULT nextval('solicitacao_viagem_id_seq'::regclass) NOT NULL,
  "codigo" character varying(20) NOT NULL,
  "solicitante_id" bigint,
  "origem" character varying(255) NOT NULL,
  "destino" character varying(255) NOT NULL,
  "data_hora_saida" timestamp without time zone NOT NULL,
  "qtd_passageiros" integer DEFAULT 1,
  "status" status_solicitacao DEFAULT 'PENDENTE'::status_solicitacao,
  "motivo_rejeicao" text,
  "criado_em" timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
  "veiculo_id" bigint,
  "motorista_id" bigint,
  "finalidade" text,
  "data_hora_retorno_previsto" timestamp without time zone
);
ALTER TABLE public."solicitacao_viagem" OWNER TO "postgres";
CREATE TABLE public."usuario" (
  "id" bigint DEFAULT nextval('usuario_id_seq'::regclass) NOT NULL,
  "nome" character varying(150) NOT NULL,
  "email" character varying(150) NOT NULL,
  "senha_hash" character varying(255) NOT NULL,
  "perfil" perfil_usuario DEFAULT 'SOLICITANTE_INTERNO'::perfil_usuario NOT NULL,
  "ativo" boolean DEFAULT true,
  "criado_em" timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);
ALTER TABLE public."usuario" OWNER TO "postgres";
CREATE TABLE public."veiculo" (
  "id" bigint DEFAULT nextval('veiculo_id_seq'::regclass) NOT NULL,
  "placa" character varying(10) NOT NULL,
  "modelo" character varying(100) NOT NULL,
  "marca" character varying(100),
  "ano" integer,
  "tipo" tipo_veiculo NOT NULL,
  "capacidade_obitos" integer DEFAULT 0,
  "quilometragem_atual" integer DEFAULT 0,
  "status" status_veiculo DEFAULT 'DISPONIVEL'::status_veiculo,
  "is_svo" boolean DEFAULT false,
  "criado_em" timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
  "capacidade_passageiros" integer DEFAULT 5,
  "vinculo" character varying(10) DEFAULT 'PROPRIO'::character varying NOT NULL,
  "fornecedor_locacao" character varying(255),
  "ativo" boolean,
  "capacidade_tanque" numeric,
  "fornecedor_locacao_id" bigint
);
ALTER TABLE public."veiculo" OWNER TO "postgres";
CREATE TABLE public."viagem" (
  "id" bigint DEFAULT nextval('viagem_id_seq'::regclass) NOT NULL,
  "solicitacao_id" bigint,
  "veiculo_id" bigint,
  "motorista_id" bigint,
  "km_inicial" integer,
  "km_final" integer,
  "foto_odometro_inicio" character varying(255),
  "foto_odometro_fim" character varying(255),
  "data_inicio" timestamp without time zone,
  "data_fim" timestamp without time zone,
  "validada_por_gestor" boolean DEFAULT false,
  "status" status_viagem DEFAULT 'AGENDADA'::status_viagem,
  "criado_em" timestamp with time zone DEFAULT clock_timestamp(),
  "validada_por_id" bigint,
  "validada_em" timestamp with time zone
);
ALTER TABLE public."viagem" OWNER TO "postgres";
CREATE TABLE public."viagem_correcao" (
  "id" bigint DEFAULT nextval('viagem_correcao_id_seq'::regclass) NOT NULL,
  "viagem_id" bigint NOT NULL,
  "versao" integer NOT NULL,
  "km_inicial_anterior" integer,
  "km_final_anterior" integer,
  "km_inicial" integer,
  "km_final" integer,
  "justificativa" text NOT NULL,
  "autor_id" bigint NOT NULL,
  "criado_em" timestamp with time zone DEFAULT clock_timestamp() NOT NULL
);
ALTER TABLE public."viagem_correcao" OWNER TO "supabase_admin";
CREATE TABLE public."viagem_evidencia" (
  "id" bigint DEFAULT nextval('viagem_evidencia_id_seq'::regclass) NOT NULL,
  "viagem_id" bigint NOT NULL,
  "momento" text NOT NULL,
  "versao" integer NOT NULL,
  "nome" text NOT NULL,
  "tipo" text NOT NULL,
  "dados" bytea NOT NULL,
  "enviado_por_id" bigint NOT NULL,
  "criado_em" timestamp with time zone DEFAULT clock_timestamp() NOT NULL
);
ALTER TABLE public."viagem_evidencia" OWNER TO "supabase_admin";
ALTER SEQUENCE public."abastecimento_id_seq" OWNED BY public."abastecimento"."id";
ALTER SEQUENCE public."anexo_id_seq" OWNED BY public."anexo"."id";
ALTER SEQUENCE public."anotacao_id_seq" OWNED BY public."anotacao"."id";
ALTER SEQUENCE public."documento_historico_id_seq" OWNED BY public."documento_historico"."id";
ALTER SEQUENCE public."documento_veiculo_id_seq" OWNED BY public."documento_veiculo"."id";
ALTER SEQUENCE public."escala_motorista_id_seq" OWNED BY public."escala_motorista"."id";
ALTER SEQUENCE public."fornecedor_locacao_id_seq" OWNED BY public."fornecedor_locacao"."id";
ALTER SEQUENCE public."habilitacao_categoria_veiculo_id_seq" OWNED BY public."habilitacao_categoria_veiculo"."id";
ALTER SEQUENCE public."indisponibilidade_motorista_id_seq" OWNED BY public."indisponibilidade_motorista"."id";
ALTER SEQUENCE public."log_atividade_id_seq" OWNED BY public."log_atividade"."id";
ALTER SEQUENCE public."manutencao_veiculo_historico_id_seq" OWNED BY public."manutencao_veiculo_historico"."id";
ALTER SEQUENCE public."manutencao_veiculo_id_seq" OWNED BY public."manutencao_veiculo"."id";
ALTER SEQUENCE public."motorista_id_seq" OWNED BY public."motorista"."id";
ALTER SEQUENCE public."motorista_transicao_profissional_id_seq" OWNED BY public."motorista_transicao_profissional"."id";
ALTER SEQUENCE public."multa_recebida_id_seq" OWNED BY public."multa_recebida"."id";
ALTER SEQUENCE public."notificacao_id_seq" OWNED BY public."notificacao"."id";
ALTER SEQUENCE public."ordem_coleta_id_seq" OWNED BY public."ordem_coleta"."id";
ALTER SEQUENCE public."solicitacao_obito_id_seq" OWNED BY public."solicitacao_obito"."id";
ALTER SEQUENCE public."solicitacao_viagem_id_seq" OWNED BY public."solicitacao_viagem"."id";
ALTER SEQUENCE public."usuario_id_seq" OWNED BY public."usuario"."id";
ALTER SEQUENCE public."veiculo_id_seq" OWNED BY public."veiculo"."id";
ALTER SEQUENCE public."viagem_correcao_id_seq" OWNED BY public."viagem_correcao"."id";
ALTER SEQUENCE public."viagem_evidencia_id_seq" OWNED BY public."viagem_evidencia"."id";
ALTER SEQUENCE public."viagem_id_seq" OWNED BY public."viagem"."id";
ALTER TABLE public."abastecimento" ADD CONSTRAINT "abastecimento_litragem_positiva" CHECK (litragem > 0::numeric AND litragem <> 'NaN'::numeric);
ALTER TABLE public."abastecimento" ADD CONSTRAINT "abastecimento_pkey" PRIMARY KEY (id);
ALTER TABLE public."abastecimento" ADD CONSTRAINT "abastecimento_quilometragem_valida" CHECK (quilometragem IS NULL OR quilometragem >= 0);
ALTER TABLE public."abastecimento" ADD CONSTRAINT "abastecimento_valor_positivo" CHECK (valor_total > 0::numeric AND valor_total <> 'NaN'::numeric);
ALTER TABLE public."abastecimento_comprovante" ADD CONSTRAINT "abastecimento_comprovante_nome_check" CHECK (length(nome) >= 1 AND length(nome) <= 255);
ALTER TABLE public."abastecimento_comprovante" ADD CONSTRAINT "abastecimento_comprovante_pkey" PRIMARY KEY (abastecimento_id);
ALTER TABLE public."abastecimento_comprovante" ADD CONSTRAINT "abastecimento_comprovante_tamanho_check" CHECK (octet_length(dados) >= 1 AND octet_length(dados) <= 1048576);
ALTER TABLE public."abastecimento_comprovante" ADD CONSTRAINT "abastecimento_comprovante_tipo_check" CHECK (tipo = ANY (ARRAY['image/jpeg'::text, 'image/png'::text]));
ALTER TABLE public."anexo" ADD CONSTRAINT "anexo_assinatura_check" CHECK (tipo = 'application/pdf'::text AND SUBSTRING(dados FROM 1 FOR 5) = decode('255044462d'::text, 'hex'::text) OR tipo = 'image/png'::text AND SUBSTRING(dados FROM 1 FOR 8) = decode('89504e470d0a1a0a'::text, 'hex'::text) OR tipo = 'image/jpeg'::text AND SUBSTRING(dados FROM 1 FOR 3) = decode('ffd8ff'::text, 'hex'::text));
ALTER TABLE public."anexo" ADD CONSTRAINT "anexo_chave_key" UNIQUE (chave);
ALTER TABLE public."anexo" ADD CONSTRAINT "anexo_documento_key" UNIQUE (id, documento_veiculo_id);
ALTER TABLE public."anexo" ADD CONSTRAINT "anexo_hash_check" CHECK (sha256 = encode(sha256(dados), 'hex'::text));
ALTER TABLE public."anexo" ADD CONSTRAINT "anexo_motorista_key" UNIQUE (id, motorista_id);
ALTER TABLE public."anexo" ADD CONSTRAINT "anexo_nome_check" CHECK (char_length(btrim(nome)) >= 1 AND char_length(btrim(nome)) <= 255 AND nome !~ '[[:cntrl:]/]'::text AND POSITION((chr(92)) IN (nome)) = 0 AND (nome <> ALL (ARRAY['.'::text, '..'::text])));
ALTER TABLE public."anexo" ADD CONSTRAINT "anexo_pkey" PRIMARY KEY (id);
ALTER TABLE public."anexo" ADD CONSTRAINT "anexo_registro_check" CHECK (num_nonnulls(solicitacao_viagem_id, solicitacao_obito_id, viagem_id, ordem_coleta_id, abastecimento_id, veiculo_id, motorista_id, documento_veiculo_id) = 1);
ALTER TABLE public."anexo" ADD CONSTRAINT "anexo_tamanho_check" CHECK (tamanho >= 1 AND tamanho <= 5242880 AND tamanho = octet_length(dados));
ALTER TABLE public."anotacao" ADD CONSTRAINT "anotacao_pkey" PRIMARY KEY (id);
ALTER TABLE public."anotacao" ADD CONSTRAINT "anotacao_registro_check" CHECK (num_nonnulls(solicitacao_viagem_id, solicitacao_obito_id, viagem_id, ordem_coleta_id, veiculo_id) = 1);
ALTER TABLE public."anotacao" ADD CONSTRAINT "anotacao_texto_check" CHECK (char_length(btrim(texto)) >= 1 AND char_length(btrim(texto)) <= 2000);
ALTER TABLE public."documento_historico" ADD CONSTRAINT "documento_historico_dados_check" CHECK (documento_veiculo_id IS NOT NULL AND tipo_documento IS NOT NULL AND btrim(tipo_documento::text) <> ''::text AND numero_cnh IS NULL AND categoria_cnh IS NULL OR motorista_id IS NOT NULL AND tipo_documento IS NULL AND status_regular IS NULL AND numero_cnh IS NOT NULL AND btrim(numero_cnh::text) <> ''::text AND categoria_cnh IS NOT NULL AND btrim(categoria_cnh::text) <> ''::text);
ALTER TABLE public."documento_historico" ADD CONSTRAINT "documento_historico_documento_versao_key" UNIQUE (documento_veiculo_id, versao);
ALTER TABLE public."documento_historico" ADD CONSTRAINT "documento_historico_motorista_versao_key" UNIQUE (motorista_id, versao);
ALTER TABLE public."documento_historico" ADD CONSTRAINT "documento_historico_pkey" PRIMARY KEY (id);
ALTER TABLE public."documento_historico" ADD CONSTRAINT "documento_historico_registro_check" CHECK (num_nonnulls(documento_veiculo_id, motorista_id) = 1);
ALTER TABLE public."documento_historico" ADD CONSTRAINT "documento_historico_versao_check" CHECK (versao >= 1);
ALTER TABLE public."documento_veiculo" ADD CONSTRAINT "documento_veiculo_pkey" PRIMARY KEY (id);
ALTER TABLE public."escala_motorista" ADD CONSTRAINT "escala_motorista_cancelamento_check" CHECK (estado = 'VIGENTE'::text AND cancelado_por_id IS NULL AND cancelado_em IS NULL AND motivo_cancelamento IS NULL OR estado = 'CANCELADA'::text AND cancelado_por_id IS NOT NULL AND cancelado_em IS NOT NULL AND cancelado_em >= criado_em AND motivo_cancelamento IS NOT NULL AND char_length(btrim(motivo_cancelamento)) >= 1 AND char_length(btrim(motivo_cancelamento)) <= 500);
ALTER TABLE public."escala_motorista" ADD CONSTRAINT "escala_motorista_estado_check" CHECK (estado = ANY (ARRAY['VIGENTE'::text, 'CANCELADA'::text]));
ALTER TABLE public."escala_motorista" ADD CONSTRAINT "escala_motorista_intervalo_check" CHECK (isfinite(inicio) AND isfinite(fim) AND inicio < fim);
ALTER TABLE public."escala_motorista" ADD CONSTRAINT "escala_motorista_pkey" PRIMARY KEY (id);
ALTER TABLE public."escala_motorista" ADD CONSTRAINT "escala_motorista_sem_sobreposicao" EXCLUDE USING gist (int8range(motorista_id, motorista_id, '[]'::text) WITH =, tstzrange(inicio, fim, '[)'::text) WITH &&) WHERE (estado = 'VIGENTE'::text);
ALTER TABLE public."escala_motorista" ADD CONSTRAINT "escala_motorista_situacao_check" CHECK (situacao = ANY (ARRAY['EM_ESCALA'::text, 'FORA_DE_ESCALA'::text]));
ALTER TABLE public."fornecedor_locacao" ADD CONSTRAINT "fornecedor_locacao_campos_preenchidos_check" CHECK (razao_social::text ~ '[^[:space:]]'::text AND nome_fantasia::text ~ '[^[:space:]]'::text AND telefone::text ~ '[^[:space:]]'::text AND email::text ~ '[^[:space:]]'::text AND endereco::text ~ '[^[:space:]]'::text);
ALTER TABLE public."fornecedor_locacao" ADD CONSTRAINT "fornecedor_locacao_cnpj_formato_check" CHECK (cnpj::text ~ '^[A-Z0-9]{12}[0-9]{2}$'::text);
ALTER TABLE public."fornecedor_locacao" ADD CONSTRAINT "fornecedor_locacao_cnpj_key" UNIQUE (cnpj);
ALTER TABLE public."fornecedor_locacao" ADD CONSTRAINT "fornecedor_locacao_pkey" PRIMARY KEY (id);
ALTER TABLE public."habilitacao_categoria_veiculo" ADD CONSTRAINT "habilitacao_categoria_veiculo_categoria_cnh_check" CHECK (categoria_cnh::text = ANY (ARRAY['A'::text, 'B'::text, 'C'::text, 'D'::text, 'E'::text]));
ALTER TABLE public."habilitacao_categoria_veiculo" ADD CONSTRAINT "habilitacao_categoria_veiculo_classe_veicular_check" CHECK (char_length(btrim(classe_veicular)) >= 1 AND char_length(btrim(classe_veicular)) <= 100);
ALTER TABLE public."habilitacao_categoria_veiculo" ADD CONSTRAINT "habilitacao_categoria_veiculo_fonte_normativa_check" CHECK (char_length(btrim(fonte_normativa)) >= 1 AND char_length(btrim(fonte_normativa)) <= 500);
ALTER TABLE public."habilitacao_categoria_veiculo" ADD CONSTRAINT "habilitacao_categoria_veiculo_pkey" PRIMARY KEY (id);
ALTER TABLE public."habilitacao_categoria_veiculo" ADD CONSTRAINT "habilitacao_categoria_veiculo_vigencia_check" CHECK (isfinite(vigencia_inicio) AND (vigencia_fim IS NULL OR isfinite(vigencia_fim) AND vigencia_inicio < vigencia_fim));
ALTER TABLE public."habilitacao_categoria_veiculo" ADD CONSTRAINT "habilitacao_categoria_veiculo_vigencia_key" UNIQUE (categoria_cnh, classe_veicular, vigencia_inicio);
ALTER TABLE public."indisponibilidade_motorista" ADD CONSTRAINT "indisponibilidade_motorista_cancelamento_check" CHECK (estado = 'VIGENTE'::text AND cancelado_por_id IS NULL AND cancelado_em IS NULL AND motivo_cancelamento IS NULL OR estado = 'CANCELADA'::text AND cancelado_por_id IS NOT NULL AND cancelado_em IS NOT NULL AND cancelado_em >= criado_em AND motivo_cancelamento IS NOT NULL AND char_length(btrim(motivo_cancelamento)) >= 1 AND char_length(btrim(motivo_cancelamento)) <= 500);
ALTER TABLE public."indisponibilidade_motorista" ADD CONSTRAINT "indisponibilidade_motorista_estado_check" CHECK (estado = ANY (ARRAY['VIGENTE'::text, 'CANCELADA'::text]));
ALTER TABLE public."indisponibilidade_motorista" ADD CONSTRAINT "indisponibilidade_motorista_intervalo_check" CHECK (isfinite(inicio) AND (fim IS NULL OR isfinite(fim) AND inicio < fim));
ALTER TABLE public."indisponibilidade_motorista" ADD CONSTRAINT "indisponibilidade_motorista_pkey" PRIMARY KEY (id);
ALTER TABLE public."indisponibilidade_motorista" ADD CONSTRAINT "indisponibilidade_motorista_sem_sobreposicao" EXCLUDE USING gist (int8range(motorista_id, motorista_id, '[]'::text) WITH =, tstzrange(inicio, fim, '[)'::text) WITH &&) WHERE (estado = 'VIGENTE'::text);
ALTER TABLE public."indisponibilidade_motorista" ADD CONSTRAINT "indisponibilidade_motorista_tipo_check" CHECK (tipo = ANY (ARRAY['FOLGA'::text, 'AFASTADO'::text]));
ALTER TABLE public."log_atividade" ADD CONSTRAINT "log_atividade_pkey" PRIMARY KEY (id);
ALTER TABLE public."manutencao_alerta_revisao" ADD CONSTRAINT "manutencao_alerta_revisao_alerta_check" CHECK (alerta = ANY (ARRAY['PREVENTIVA_PROXIMA'::text, 'ATRASO'::text]));
ALTER TABLE public."manutencao_alerta_revisao" ADD CONSTRAINT "manutencao_alerta_revisao_pk" PRIMARY KEY (manutencao_id, alerta);
ALTER TABLE public."manutencao_alerta_revisao" ADD CONSTRAINT "manutencao_alerta_revisao_revisao_check" CHECK (revisao > 0);
ALTER TABLE public."manutencao_veiculo" ADD CONSTRAINT "manutencao_veiculo_custo_check" CHECK (custo IS NULL OR custo >= 0::numeric AND custo < 'Infinity'::numeric);
ALTER TABLE public."manutencao_veiculo" ADD CONSTRAINT "manutencao_veiculo_descricao_check" CHECK (char_length(btrim(descricao)) >= 1 AND char_length(btrim(descricao)) <= 2000);
ALTER TABLE public."manutencao_veiculo" ADD CONSTRAINT "manutencao_veiculo_dias_check" CHECK (
CASE
    WHEN isfinite(entrada_em) AND isfinite(conclusao_prevista_em) THEN entrada_em = ((entrada_em AT TIME ZONE 'America/Maceio'::text)::date::timestamp without time zone AT TIME ZONE 'America/Maceio'::text) AND conclusao_prevista_em = ((conclusao_prevista_em AT TIME ZONE 'America/Maceio'::text)::date::timestamp without time zone AT TIME ZONE 'America/Maceio'::text) AND conclusao_prevista_em >= entrada_em
    ELSE false
END);
ALTER TABLE public."manutencao_veiculo" ADD CONSTRAINT "manutencao_veiculo_estado_check" CHECK (status = 'AGENDADA'::status_manutencao_veiculo AND iniciada_em IS NULL AND concluida_em IS NULL AND cancelada_em IS NULL OR status = 'EM_ANDAMENTO'::status_manutencao_veiculo AND iniciada_em IS NOT NULL AND concluida_em IS NULL AND cancelada_em IS NULL OR status = 'CONCLUIDA'::status_manutencao_veiculo AND iniciada_em IS NOT NULL AND concluida_em IS NOT NULL AND cancelada_em IS NULL OR status = 'CANCELADA'::status_manutencao_veiculo AND iniciada_em IS NULL AND concluida_em IS NULL AND cancelada_em IS NOT NULL);
ALTER TABLE public."manutencao_veiculo" ADD CONSTRAINT "manutencao_veiculo_instantes_check" CHECK ((iniciada_em IS NULL OR isfinite(iniciada_em)) AND (concluida_em IS NULL OR isfinite(concluida_em) AND concluida_em >= iniciada_em) AND (cancelada_em IS NULL OR isfinite(cancelada_em)) AND isfinite(criado_em) AND isfinite(atualizado_em) AND atualizado_em >= criado_em);
ALTER TABLE public."manutencao_veiculo" ADD CONSTRAINT "manutencao_veiculo_observacoes_check" CHECK (char_length(btrim(observacoes)) >= 1 AND char_length(btrim(observacoes)) <= 2000);
ALTER TABLE public."manutencao_veiculo" ADD CONSTRAINT "manutencao_veiculo_pkey" PRIMARY KEY (id);
ALTER TABLE public."manutencao_veiculo" ADD CONSTRAINT "manutencao_veiculo_prestador_check" CHECK (char_length(btrim(prestador)) >= 1 AND char_length(btrim(prestador)) <= 255);
ALTER TABLE public."manutencao_veiculo" ADD CONSTRAINT "manutencao_veiculo_quilometragem_check" CHECK (quilometragem >= 0);
ALTER TABLE public."manutencao_veiculo_historico" ADD CONSTRAINT "manutencao_veiculo_historico_dias_check" CHECK (
CASE
    WHEN isfinite(anterior_entrada_em) AND isfinite(anterior_conclusao_prevista_em) THEN anterior_entrada_em = ((anterior_entrada_em AT TIME ZONE 'America/Maceio'::text)::date::timestamp without time zone AT TIME ZONE 'America/Maceio'::text) AND anterior_conclusao_prevista_em = ((anterior_conclusao_prevista_em AT TIME ZONE 'America/Maceio'::text)::date::timestamp without time zone AT TIME ZONE 'America/Maceio'::text) AND anterior_conclusao_prevista_em >= anterior_entrada_em
    ELSE false
END AND
CASE
    WHEN isfinite(posterior_entrada_em) AND isfinite(posterior_conclusao_prevista_em) THEN posterior_entrada_em = ((posterior_entrada_em AT TIME ZONE 'America/Maceio'::text)::date::timestamp without time zone AT TIME ZONE 'America/Maceio'::text) AND posterior_conclusao_prevista_em = ((posterior_conclusao_prevista_em AT TIME ZONE 'America/Maceio'::text)::date::timestamp without time zone AT TIME ZONE 'America/Maceio'::text) AND posterior_conclusao_prevista_em >= posterior_entrada_em
    ELSE false
END);
ALTER TABLE public."manutencao_veiculo_historico" ADD CONSTRAINT "manutencao_veiculo_historico_estado_check" CHECK ((anterior_iniciada_em IS NOT NULL) = (status_anterior = ANY (ARRAY['EM_ANDAMENTO'::status_manutencao_veiculo, 'CONCLUIDA'::status_manutencao_veiculo])) AND (anterior_concluida_em IS NOT NULL) = (status_anterior = 'CONCLUIDA'::status_manutencao_veiculo) AND (anterior_cancelada_em IS NOT NULL) = (status_anterior = 'CANCELADA'::status_manutencao_veiculo) AND (posterior_iniciada_em IS NOT NULL) = (status_posterior = ANY (ARRAY['EM_ANDAMENTO'::status_manutencao_veiculo, 'CONCLUIDA'::status_manutencao_veiculo])) AND (posterior_concluida_em IS NOT NULL) = (status_posterior = 'CONCLUIDA'::status_manutencao_veiculo) AND (posterior_cancelada_em IS NOT NULL) = (status_posterior = 'CANCELADA'::status_manutencao_veiculo));
ALTER TABLE public."manutencao_veiculo_historico" ADD CONSTRAINT "manutencao_veiculo_historico_evento_check" CHECK (evento = 'CONCLUSAO'::text AND status_anterior = 'EM_ANDAMENTO'::status_manutencao_veiculo AND status_posterior = 'CONCLUIDA'::status_manutencao_veiculo OR evento = 'CORRECAO_DATAS'::text AND status_anterior = 'CONCLUIDA'::status_manutencao_veiculo AND status_posterior = 'CONCLUIDA'::status_manutencao_veiculo OR evento = 'REABERTURA'::text AND status_anterior = 'CONCLUIDA'::status_manutencao_veiculo AND (status_posterior = ANY (ARRAY['AGENDADA'::status_manutencao_veiculo, 'EM_ANDAMENTO'::status_manutencao_veiculo])) OR evento = 'CANCELAMENTO'::text AND status_anterior = 'AGENDADA'::status_manutencao_veiculo AND status_posterior = 'CANCELADA'::status_manutencao_veiculo OR evento = 'REATIVACAO'::text AND status_anterior = 'CANCELADA'::status_manutencao_veiculo AND (status_posterior = ANY (ARRAY['AGENDADA'::status_manutencao_veiculo, 'EM_ANDAMENTO'::status_manutencao_veiculo])));
ALTER TABLE public."manutencao_veiculo_historico" ADD CONSTRAINT "manutencao_veiculo_historico_instantes_check" CHECK (isfinite(registrado_em) AND (anterior_iniciada_em IS NULL OR isfinite(anterior_iniciada_em)) AND (anterior_concluida_em IS NULL OR isfinite(anterior_concluida_em) AND anterior_concluida_em >= anterior_iniciada_em) AND (anterior_cancelada_em IS NULL OR isfinite(anterior_cancelada_em)) AND (posterior_iniciada_em IS NULL OR isfinite(posterior_iniciada_em)) AND (posterior_concluida_em IS NULL OR isfinite(posterior_concluida_em) AND posterior_concluida_em >= posterior_iniciada_em) AND (posterior_cancelada_em IS NULL OR isfinite(posterior_cancelada_em)));
ALTER TABLE public."manutencao_veiculo_historico" ADD CONSTRAINT "manutencao_veiculo_historico_pkey" PRIMARY KEY (id);
ALTER TABLE public."motorista" ADD CONSTRAINT "motorista_cnh_key" UNIQUE (cnh);
ALTER TABLE public."motorista" ADD CONSTRAINT "motorista_cpf_key" UNIQUE (cpf);
ALTER TABLE public."motorista" ADD CONSTRAINT "motorista_grupo_operacional_check" CHECK (grupo_operacional IS NULL OR (grupo_operacional = ANY (ARRAY['SVO'::text, 'ADMINISTRATIVO'::text, 'AMBOS'::text])));
ALTER TABLE public."motorista" ADD CONSTRAINT "motorista_pkey" PRIMARY KEY (id);
ALTER TABLE public."motorista" ADD CONSTRAINT "motorista_usuario_id_key" UNIQUE (usuario_id);
ALTER TABLE public."motorista_transicao_profissional" ADD CONSTRAINT "motorista_transicao_profissional_acao_check" CHECK (acao = ANY (ARRAY['INATIVACAO'::text, 'REATIVACAO'::text]));
ALTER TABLE public."motorista_transicao_profissional" ADD CONSTRAINT "motorista_transicao_profissional_alternancia_check" CHECK ((acao = 'INATIVACAO'::text) = ((versao % 2) = 1));
ALTER TABLE public."motorista_transicao_profissional" ADD CONSTRAINT "motorista_transicao_profissional_motivo_check" CHECK (char_length(btrim(motivo)) >= 1 AND char_length(btrim(motivo)) <= 1000);
ALTER TABLE public."motorista_transicao_profissional" ADD CONSTRAINT "motorista_transicao_profissional_pkey" PRIMARY KEY (id);
ALTER TABLE public."motorista_transicao_profissional" ADD CONSTRAINT "motorista_transicao_profissional_sequencia_check" CHECK (versao = 1 AND versao_anterior IS NULL OR versao > 1 AND versao_anterior IS NOT NULL AND versao_anterior = (versao - 1));
ALTER TABLE public."motorista_transicao_profissional" ADD CONSTRAINT "motorista_transicao_profissional_versao_check" CHECK (versao >= 1);
ALTER TABLE public."motorista_transicao_profissional" ADD CONSTRAINT "motorista_transicao_profissional_versao_key" UNIQUE (motorista_id, versao);
ALTER TABLE public."multa_recebida" ADD CONSTRAINT "multa_recebida_arquivo_check" CHECK (arquivo_nome IS NULL AND arquivo_tipo IS NULL AND arquivo_dados IS NULL OR arquivo_nome IS NOT NULL AND arquivo_tipo IS NOT NULL AND arquivo_dados IS NOT NULL AND char_length(btrim(arquivo_nome::text)) >= 1 AND char_length(btrim(arquivo_nome::text)) <= 255 AND arquivo_nome::text !~ '[[:cntrl:]/]'::text AND POSITION((chr(92)) IN (arquivo_nome)) = 0 AND (arquivo_tipo::text = ANY (ARRAY['application/pdf'::character varying, 'image/jpeg'::character varying, 'image/png'::character varying]::text[])) AND octet_length(arquivo_dados) >= 1 AND octet_length(arquivo_dados) <= 5242880 AND (arquivo_tipo::text = 'application/pdf'::text AND SUBSTRING(arquivo_dados FROM 1 FOR 5) = decode('255044462d'::text, 'hex'::text) OR arquivo_tipo::text = 'image/jpeg'::text AND SUBSTRING(arquivo_dados FROM 1 FOR 3) = decode('ffd8ff'::text, 'hex'::text) OR arquivo_tipo::text = 'image/png'::text AND SUBSTRING(arquivo_dados FROM 1 FOR 8) = decode('89504e470d0a1a0a'::text, 'hex'::text)));
ALTER TABLE public."multa_recebida" ADD CONSTRAINT "multa_recebida_auto_check" CHECK (btrim(auto_infracao::text) <> ''::text);
ALTER TABLE public."multa_recebida" ADD CONSTRAINT "multa_recebida_datas_check" CHECK (data_infracao <= data_recebimento AND (data_vencimento IS NULL OR data_vencimento >= data_recebimento));
ALTER TABLE public."multa_recebida" ADD CONSTRAINT "multa_recebida_descricao_check" CHECK (btrim(descricao::text) <> ''::text);
ALTER TABLE public."multa_recebida" ADD CONSTRAINT "multa_recebida_pkey" PRIMARY KEY (id);
ALTER TABLE public."multa_recebida" ADD CONSTRAINT "multa_recebida_valor_check" CHECK (valor > 0::numeric);
ALTER TABLE public."notificacao" ADD CONSTRAINT "notificacao_categoria_check" CHECK (categoria = ANY (ARRAY['informacao'::text, 'atencao'::text, 'urgente'::text, 'sucesso'::text]));
ALTER TABLE public."notificacao" ADD CONSTRAINT "notificacao_demanda_check" CHECK (tipo IS NULL OR viagem_id IS NOT NULL AND chave ~~ (((('viagem:'::text || viagem_id::text) || ':'::text) || lower(tipo)) || ':%'::text));
ALTER TABLE public."notificacao" ADD CONSTRAINT "notificacao_pkey" PRIMARY KEY (id);
ALTER TABLE public."notificacao" ADD CONSTRAINT "notificacao_tipo_check" CHECK (tipo IS NULL OR (tipo = ANY (ARRAY['ATRIBUICAO'::text, 'LEMBRETE'::text])));
ALTER TABLE public."notificacao" ADD CONSTRAINT "notificacao_usuario_id_chave_key" UNIQUE (usuario_id, chave);
ALTER TABLE public."ordem_coleta" ADD CONSTRAINT "ordem_coleta_pkey" PRIMARY KEY (id);
ALTER TABLE public."ordem_coleta" ADD CONSTRAINT "ordem_coleta_quantidade_corpos_check" CHECK (quantidade_corpos >= 1 AND quantidade_corpos <= 4);
ALTER TABLE public."ordem_coleta" ADD CONSTRAINT "ordem_coleta_solicitacao_obito_id_key" UNIQUE (solicitacao_obito_id);
ALTER TABLE public."solicitacao_obito" ADD CONSTRAINT "solicitacao_obito_canal_check" CHECK (canal_atendimento IS NULL OR canal_atendimento::text = 'TELEFONE'::text);
ALTER TABLE public."solicitacao_obito" ADD CONSTRAINT "solicitacao_obito_codigo_key" UNIQUE (codigo);
ALTER TABLE public."solicitacao_obito" ADD CONSTRAINT "solicitacao_obito_pkey" PRIMARY KEY (id);
ALTER TABLE public."solicitacao_obito" ADD CONSTRAINT "solicitacao_obito_triagem_decisao_check" CHECK (status_triagem IS NULL OR status_triagem = 'AGUARDANDO_TRIAGEM'::status_triagem_svo AND triado_por_id IS NULL AND triado_em IS NULL OR (status_triagem = ANY (ARRAY['CONFIRMADA_SVO'::status_triagem_svo, 'ENCAMINHADA_IML'::status_triagem_svo])) AND triado_por_id IS NOT NULL AND triado_em IS NOT NULL);
ALTER TABLE public."solicitacao_viagem" ADD CONSTRAINT "solicitacao_viagem_codigo_key" UNIQUE (codigo);
ALTER TABLE public."solicitacao_viagem" ADD CONSTRAINT "solicitacao_viagem_pkey" PRIMARY KEY (id);
ALTER TABLE public."solicitacao_viagem" ADD CONSTRAINT "solicitacao_viagem_retorno_previsto_check" CHECK (data_hora_retorno_previsto IS NULL OR data_hora_retorno_previsto > data_hora_saida);
ALTER TABLE public."usuario" ADD CONSTRAINT "usuario_email_key" UNIQUE (email);
ALTER TABLE public."usuario" ADD CONSTRAINT "usuario_pkey" PRIMARY KEY (id);
ALTER TABLE public."veiculo" ADD CONSTRAINT "veiculo_capacidade_tanque_check" CHECK (capacidade_tanque IS NULL OR capacidade_tanque > 0::numeric);
ALTER TABLE public."veiculo" ADD CONSTRAINT "veiculo_fornecedor_locacao_vinculo_check" CHECK (fornecedor_locacao_id IS NULL OR vinculo::text = 'LOCADO'::text);
ALTER TABLE public."veiculo" ADD CONSTRAINT "veiculo_pkey" PRIMARY KEY (id);
ALTER TABLE public."veiculo" ADD CONSTRAINT "veiculo_placa_key" UNIQUE (placa);
ALTER TABLE public."veiculo" ADD CONSTRAINT "veiculo_vinculo_check" CHECK (vinculo IN ('PROPRIO', 'LOCADO'));
ALTER TABLE public."viagem" ADD CONSTRAINT "viagem_dados_obrigatorios_check" CHECK (solicitacao_id IS NOT NULL AND veiculo_id IS NOT NULL AND motorista_id IS NOT NULL AND status IS NOT NULL) NOT VALID;
ALTER TABLE public."viagem" ADD CONSTRAINT "viagem_execucao_status_check" CHECK ((status IS DISTINCT FROM 'EM_TRANSPORTE'::status_viagem OR data_inicio IS NOT NULL AND km_inicial IS NOT NULL) AND (status IS DISTINCT FROM 'CONCLUIDA'::status_viagem OR data_inicio IS NOT NULL AND km_inicial IS NOT NULL AND data_fim IS NOT NULL AND km_final IS NOT NULL)) NOT VALID;
ALTER TABLE public."viagem" ADD CONSTRAINT "viagem_km_final_check" CHECK (km_final IS NULL OR km_inicial IS NOT NULL AND km_final >= km_inicial) NOT VALID;
ALTER TABLE public."viagem" ADD CONSTRAINT "viagem_km_inicial_check" CHECK (km_inicial IS NULL OR km_inicial >= 0) NOT VALID;
ALTER TABLE public."viagem" ADD CONSTRAINT "viagem_periodo_check" CHECK (data_fim IS NULL OR data_inicio IS NOT NULL AND data_fim >= data_inicio) NOT VALID;
ALTER TABLE public."viagem" ADD CONSTRAINT "viagem_pkey" PRIMARY KEY (id);
ALTER TABLE public."viagem" ADD CONSTRAINT "viagem_solicitacao_id_key" UNIQUE (solicitacao_id);
ALTER TABLE public."viagem" ADD CONSTRAINT "viagem_validacao_check" CHECK (validada_por_gestor IS NOT TRUE AND validada_por_id IS NULL AND validada_em IS NULL OR validada_por_gestor IS TRUE AND validada_por_id IS NOT NULL AND validada_em IS NOT NULL AND NOT status IS DISTINCT FROM 'CONCLUIDA'::status_viagem) NOT VALID;
ALTER TABLE public."viagem_correcao" ADD CONSTRAINT "viagem_correcao_justificativa_check" CHECK (char_length(btrim(justificativa)) >= 1 AND char_length(btrim(justificativa)) <= 2000);
ALTER TABLE public."viagem_correcao" ADD CONSTRAINT "viagem_correcao_km_check" CHECK ((km_inicial IS NULL OR km_inicial >= 0) AND (km_final IS NULL OR km_inicial IS NOT NULL AND km_final >= km_inicial));
ALTER TABLE public."viagem_correcao" ADD CONSTRAINT "viagem_correcao_pkey" PRIMARY KEY (id);
ALTER TABLE public."viagem_correcao" ADD CONSTRAINT "viagem_correcao_versao_check" CHECK (versao >= 1);
ALTER TABLE public."viagem_correcao" ADD CONSTRAINT "viagem_correcao_versao_key" UNIQUE (viagem_id, versao);
ALTER TABLE public."viagem_evidencia" ADD CONSTRAINT "viagem_evidencia_momento_check" CHECK (momento = ANY (ARRAY['INICIAL'::text, 'FINAL'::text]));
ALTER TABLE public."viagem_evidencia" ADD CONSTRAINT "viagem_evidencia_nome_check" CHECK (char_length(nome) >= 1 AND char_length(nome) <= 255);
ALTER TABLE public."viagem_evidencia" ADD CONSTRAINT "viagem_evidencia_pkey" PRIMARY KEY (id);
ALTER TABLE public."viagem_evidencia" ADD CONSTRAINT "viagem_evidencia_tamanho_check" CHECK (octet_length(dados) >= 1 AND octet_length(dados) <= 1048576);
ALTER TABLE public."viagem_evidencia" ADD CONSTRAINT "viagem_evidencia_tipo_check" CHECK (tipo = ANY (ARRAY['image/jpeg'::text, 'image/png'::text]));
ALTER TABLE public."viagem_evidencia" ADD CONSTRAINT "viagem_evidencia_versao_check" CHECK (versao >= 1);
ALTER TABLE public."viagem_evidencia" ADD CONSTRAINT "viagem_evidencia_versao_key" UNIQUE (viagem_id, momento, versao);
ALTER TABLE public."abastecimento" ADD CONSTRAINT "abastecimento_criado_por_id_fkey" FOREIGN KEY (criado_por_id) REFERENCES usuario(id);
ALTER TABLE public."abastecimento" ADD CONSTRAINT "abastecimento_motorista_id_fkey" FOREIGN KEY (motorista_id) REFERENCES motorista(id);
ALTER TABLE public."abastecimento" ADD CONSTRAINT "abastecimento_veiculo_id_fkey" FOREIGN KEY (veiculo_id) REFERENCES veiculo(id);
ALTER TABLE public."abastecimento_comprovante" ADD CONSTRAINT "abastecimento_comprovante_abastecimento_id_fkey" FOREIGN KEY (abastecimento_id) REFERENCES abastecimento(id) ON DELETE CASCADE;
ALTER TABLE public."anexo" ADD CONSTRAINT "anexo_abastecimento_id_fkey" FOREIGN KEY (abastecimento_id) REFERENCES abastecimento(id);
ALTER TABLE public."anexo" ADD CONSTRAINT "anexo_autor_id_fkey" FOREIGN KEY (autor_id) REFERENCES usuario(id);
ALTER TABLE public."anexo" ADD CONSTRAINT "anexo_documento_veiculo_id_fkey" FOREIGN KEY (documento_veiculo_id) REFERENCES documento_veiculo(id);
ALTER TABLE public."anexo" ADD CONSTRAINT "anexo_motorista_id_fkey" FOREIGN KEY (motorista_id) REFERENCES motorista(id);
ALTER TABLE public."anexo" ADD CONSTRAINT "anexo_ordem_coleta_id_fkey" FOREIGN KEY (ordem_coleta_id) REFERENCES ordem_coleta(id);
ALTER TABLE public."anexo" ADD CONSTRAINT "anexo_solicitacao_obito_id_fkey" FOREIGN KEY (solicitacao_obito_id) REFERENCES solicitacao_obito(id);
ALTER TABLE public."anexo" ADD CONSTRAINT "anexo_solicitacao_viagem_id_fkey" FOREIGN KEY (solicitacao_viagem_id) REFERENCES solicitacao_viagem(id);
ALTER TABLE public."anexo" ADD CONSTRAINT "anexo_veiculo_id_fkey" FOREIGN KEY (veiculo_id) REFERENCES veiculo(id);
ALTER TABLE public."anexo" ADD CONSTRAINT "anexo_viagem_id_fkey" FOREIGN KEY (viagem_id) REFERENCES viagem(id);
ALTER TABLE public."anotacao" ADD CONSTRAINT "anotacao_autor_id_fkey" FOREIGN KEY (autor_id) REFERENCES usuario(id);
ALTER TABLE public."anotacao" ADD CONSTRAINT "anotacao_ordem_coleta_id_fkey" FOREIGN KEY (ordem_coleta_id) REFERENCES ordem_coleta(id);
ALTER TABLE public."anotacao" ADD CONSTRAINT "anotacao_solicitacao_obito_id_fkey" FOREIGN KEY (solicitacao_obito_id) REFERENCES solicitacao_obito(id);
ALTER TABLE public."anotacao" ADD CONSTRAINT "anotacao_solicitacao_viagem_id_fkey" FOREIGN KEY (solicitacao_viagem_id) REFERENCES solicitacao_viagem(id);
ALTER TABLE public."anotacao" ADD CONSTRAINT "anotacao_veiculo_id_fkey" FOREIGN KEY (veiculo_id) REFERENCES veiculo(id);
ALTER TABLE public."anotacao" ADD CONSTRAINT "anotacao_viagem_id_fkey" FOREIGN KEY (viagem_id) REFERENCES viagem(id);
ALTER TABLE public."documento_historico" ADD CONSTRAINT "documento_historico_anexo_documento_fk" FOREIGN KEY (anexo_id, documento_veiculo_id) REFERENCES anexo(id, documento_veiculo_id);
ALTER TABLE public."documento_historico" ADD CONSTRAINT "documento_historico_anexo_motorista_fk" FOREIGN KEY (anexo_id, motorista_id) REFERENCES anexo(id, motorista_id);
ALTER TABLE public."documento_historico" ADD CONSTRAINT "documento_historico_autor_id_fkey" FOREIGN KEY (autor_id) REFERENCES usuario(id);
ALTER TABLE public."documento_historico" ADD CONSTRAINT "documento_historico_documento_veiculo_id_fkey" FOREIGN KEY (documento_veiculo_id) REFERENCES documento_veiculo(id);
ALTER TABLE public."documento_historico" ADD CONSTRAINT "documento_historico_motorista_id_fkey" FOREIGN KEY (motorista_id) REFERENCES motorista(id);
ALTER TABLE public."documento_veiculo" ADD CONSTRAINT "documento_veiculo_veiculo_id_fkey" FOREIGN KEY (veiculo_id) REFERENCES veiculo(id);
ALTER TABLE public."escala_motorista" ADD CONSTRAINT "escala_motorista_autor_id_fkey" FOREIGN KEY (autor_id) REFERENCES usuario(id);
ALTER TABLE public."escala_motorista" ADD CONSTRAINT "escala_motorista_cancelado_por_id_fkey" FOREIGN KEY (cancelado_por_id) REFERENCES usuario(id);
ALTER TABLE public."escala_motorista" ADD CONSTRAINT "escala_motorista_motorista_id_fkey" FOREIGN KEY (motorista_id) REFERENCES motorista(id);
ALTER TABLE public."habilitacao_categoria_veiculo" ADD CONSTRAINT "habilitacao_categoria_veiculo_autor_id_fkey" FOREIGN KEY (autor_id) REFERENCES usuario(id);
ALTER TABLE public."indisponibilidade_motorista" ADD CONSTRAINT "indisponibilidade_motorista_autor_id_fkey" FOREIGN KEY (autor_id) REFERENCES usuario(id);
ALTER TABLE public."indisponibilidade_motorista" ADD CONSTRAINT "indisponibilidade_motorista_cancelado_por_id_fkey" FOREIGN KEY (cancelado_por_id) REFERENCES usuario(id);
ALTER TABLE public."indisponibilidade_motorista" ADD CONSTRAINT "indisponibilidade_motorista_motorista_id_fkey" FOREIGN KEY (motorista_id) REFERENCES motorista(id);
ALTER TABLE public."log_atividade" ADD CONSTRAINT "fk_log_atividade_usuario" FOREIGN KEY (usuario_id) REFERENCES usuario(id) ON DELETE SET NULL;
ALTER TABLE public."log_atividade" ADD CONSTRAINT "log_atividade_solicitacao_viagem_id_fkey" FOREIGN KEY (solicitacao_viagem_id) REFERENCES solicitacao_viagem(id);
ALTER TABLE public."log_atividade" ADD CONSTRAINT "log_atividade_usuario_id_fkey" FOREIGN KEY (usuario_id) REFERENCES usuario(id);
ALTER TABLE public."manutencao_alerta_revisao" ADD CONSTRAINT "manutencao_alerta_revisao_manutencao_fk" FOREIGN KEY (manutencao_id) REFERENCES manutencao_veiculo(id) ON DELETE RESTRICT;
ALTER TABLE public."manutencao_veiculo" ADD CONSTRAINT "manutencao_veiculo_atualizado_por_id_fkey" FOREIGN KEY (atualizado_por_id) REFERENCES usuario(id) ON DELETE RESTRICT;
ALTER TABLE public."manutencao_veiculo" ADD CONSTRAINT "manutencao_veiculo_criado_por_id_fkey" FOREIGN KEY (criado_por_id) REFERENCES usuario(id) ON DELETE RESTRICT;
ALTER TABLE public."manutencao_veiculo" ADD CONSTRAINT "manutencao_veiculo_veiculo_id_fkey" FOREIGN KEY (veiculo_id) REFERENCES veiculo(id) ON DELETE RESTRICT;
ALTER TABLE public."manutencao_veiculo_historico" ADD CONSTRAINT "manutencao_veiculo_historico_autor_id_fkey" FOREIGN KEY (autor_id) REFERENCES usuario(id) ON DELETE RESTRICT;
ALTER TABLE public."manutencao_veiculo_historico" ADD CONSTRAINT "manutencao_veiculo_historico_manutencao_id_fkey" FOREIGN KEY (manutencao_id) REFERENCES manutencao_veiculo(id) ON DELETE RESTRICT;
ALTER TABLE public."motorista" ADD CONSTRAINT "motorista_usuario_id_fkey" FOREIGN KEY (usuario_id) REFERENCES usuario(id) ON DELETE CASCADE;
ALTER TABLE public."motorista_transicao_profissional" ADD CONSTRAINT "motorista_transicao_profissional_anterior_fk" FOREIGN KEY (motorista_id, versao_anterior) REFERENCES motorista_transicao_profissional(motorista_id, versao);
ALTER TABLE public."motorista_transicao_profissional" ADD CONSTRAINT "motorista_transicao_profissional_autor_id_fkey" FOREIGN KEY (autor_id) REFERENCES usuario(id);
ALTER TABLE public."motorista_transicao_profissional" ADD CONSTRAINT "motorista_transicao_profissional_motorista_id_fkey" FOREIGN KEY (motorista_id) REFERENCES motorista(id);
ALTER TABLE public."multa_recebida" ADD CONSTRAINT "multa_recebida_autor_id_fkey" FOREIGN KEY (autor_id) REFERENCES usuario(id);
ALTER TABLE public."multa_recebida" ADD CONSTRAINT "multa_recebida_veiculo_id_fkey" FOREIGN KEY (veiculo_id) REFERENCES veiculo(id) ON DELETE RESTRICT;
ALTER TABLE public."notificacao" ADD CONSTRAINT "notificacao_usuario_id_fkey" FOREIGN KEY (usuario_id) REFERENCES usuario(id) ON DELETE CASCADE;
ALTER TABLE public."notificacao" ADD CONSTRAINT "notificacao_viagem_fk" FOREIGN KEY (viagem_id) REFERENCES viagem(id);
ALTER TABLE public."ordem_coleta" ADD CONSTRAINT "ordem_coleta_motorista_id_fkey" FOREIGN KEY (motorista_id) REFERENCES motorista(id);
ALTER TABLE public."ordem_coleta" ADD CONSTRAINT "ordem_coleta_solicitacao_obito_id_fkey" FOREIGN KEY (solicitacao_obito_id) REFERENCES solicitacao_obito(id);
ALTER TABLE public."ordem_coleta" ADD CONSTRAINT "ordem_coleta_veiculo_id_fkey" FOREIGN KEY (veiculo_id) REFERENCES veiculo(id);
ALTER TABLE public."solicitacao_obito" ADD CONSTRAINT "solicitacao_obito_atendente_id_fkey" FOREIGN KEY (atendente_id) REFERENCES usuario(id);
ALTER TABLE public."solicitacao_obito" ADD CONSTRAINT "solicitacao_obito_triador_fk" FOREIGN KEY (triado_por_id) REFERENCES usuario(id);
ALTER TABLE public."solicitacao_viagem" ADD CONSTRAINT "fk_solicitacao_viagem_motorista" FOREIGN KEY (motorista_id) REFERENCES motorista(id) ON DELETE SET NULL;
ALTER TABLE public."solicitacao_viagem" ADD CONSTRAINT "fk_solicitacao_viagem_veiculo" FOREIGN KEY (veiculo_id) REFERENCES veiculo(id) ON DELETE SET NULL;
ALTER TABLE public."solicitacao_viagem" ADD CONSTRAINT "solicitacao_viagem_solicitante_id_fkey" FOREIGN KEY (solicitante_id) REFERENCES usuario(id);
ALTER TABLE public."veiculo" ADD CONSTRAINT "veiculo_fornecedor_locacao_fk" FOREIGN KEY (fornecedor_locacao_id) REFERENCES fornecedor_locacao(id) ON DELETE RESTRICT;
ALTER TABLE public."viagem" ADD CONSTRAINT "viagem_motorista_id_fkey" FOREIGN KEY (motorista_id) REFERENCES motorista(id);
ALTER TABLE public."viagem" ADD CONSTRAINT "viagem_solicitacao_id_fkey" FOREIGN KEY (solicitacao_id) REFERENCES solicitacao_viagem(id);
ALTER TABLE public."viagem" ADD CONSTRAINT "viagem_validada_por_fk" FOREIGN KEY (validada_por_id) REFERENCES usuario(id);
ALTER TABLE public."viagem" ADD CONSTRAINT "viagem_veiculo_id_fkey" FOREIGN KEY (veiculo_id) REFERENCES veiculo(id);
ALTER TABLE public."viagem_correcao" ADD CONSTRAINT "viagem_correcao_autor_fk" FOREIGN KEY (autor_id) REFERENCES usuario(id);
ALTER TABLE public."viagem_correcao" ADD CONSTRAINT "viagem_correcao_viagem_fk" FOREIGN KEY (viagem_id) REFERENCES viagem(id);
ALTER TABLE public."viagem_evidencia" ADD CONSTRAINT "viagem_evidencia_autor_fk" FOREIGN KEY (enviado_por_id) REFERENCES usuario(id);
ALTER TABLE public."viagem_evidencia" ADD CONSTRAINT "viagem_evidencia_viagem_fk" FOREIGN KEY (viagem_id) REFERENCES viagem(id);
CREATE INDEX idx_abastecimento_data ON public.abastecimento USING btree (data_abastecimento DESC, id DESC);
CREATE INDEX idx_abastecimento_veiculo_data ON public.abastecimento USING btree (veiculo_id, data_abastecimento DESC, id DESC);
CREATE INDEX anexo_abastecimento_idx ON public.anexo USING btree (abastecimento_id, criado_em DESC, id DESC) WHERE (abastecimento_id IS NOT NULL);
CREATE INDEX anexo_documento_idx ON public.anexo USING btree (documento_veiculo_id, criado_em DESC, id DESC) WHERE (documento_veiculo_id IS NOT NULL);
CREATE INDEX anexo_motorista_idx ON public.anexo USING btree (motorista_id, criado_em DESC, id DESC) WHERE (motorista_id IS NOT NULL);
CREATE INDEX anexo_ordem_idx ON public.anexo USING btree (ordem_coleta_id, criado_em DESC, id DESC) WHERE (ordem_coleta_id IS NOT NULL);
CREATE INDEX anexo_solicitacao_obito_idx ON public.anexo USING btree (solicitacao_obito_id, criado_em DESC, id DESC) WHERE (solicitacao_obito_id IS NOT NULL);
CREATE INDEX anexo_solicitacao_viagem_idx ON public.anexo USING btree (solicitacao_viagem_id, criado_em DESC, id DESC) WHERE (solicitacao_viagem_id IS NOT NULL);
CREATE INDEX anexo_veiculo_idx ON public.anexo USING btree (veiculo_id, criado_em DESC, id DESC) WHERE (veiculo_id IS NOT NULL);
CREATE INDEX anexo_viagem_idx ON public.anexo USING btree (viagem_id, criado_em DESC, id DESC) WHERE (viagem_id IS NOT NULL);
CREATE INDEX anotacao_ordem_idx ON public.anotacao USING btree (ordem_coleta_id, criado_em DESC, id DESC) WHERE (ordem_coleta_id IS NOT NULL);
CREATE INDEX anotacao_solicitacao_obito_idx ON public.anotacao USING btree (solicitacao_obito_id, criado_em DESC, id DESC) WHERE (solicitacao_obito_id IS NOT NULL);
CREATE INDEX anotacao_solicitacao_viagem_idx ON public.anotacao USING btree (solicitacao_viagem_id, criado_em DESC, id DESC) WHERE (solicitacao_viagem_id IS NOT NULL);
CREATE INDEX anotacao_veiculo_idx ON public.anotacao USING btree (veiculo_id, criado_em DESC, id DESC) WHERE (veiculo_id IS NOT NULL);
CREATE INDEX anotacao_viagem_idx ON public.anotacao USING btree (viagem_id, criado_em DESC, id DESC) WHERE (viagem_id IS NOT NULL);
CREATE INDEX documento_historico_vencimento_idx ON public.documento_historico USING btree (data_vencimento, id);
CREATE INDEX documento_veiculo_vencimento_idx ON public.documento_veiculo USING btree (data_vencimento, id);
CREATE INDEX escala_motorista_motorista_idx ON public.escala_motorista USING btree (motorista_id, inicio, id);
CREATE INDEX indisponibilidade_motorista_motorista_idx ON public.indisponibilidade_motorista USING btree (motorista_id, inicio, id);
CREATE INDEX idx_log_atividade_solicitacao_viagem_id ON public.log_atividade USING btree (solicitacao_viagem_id);
CREATE INDEX manutencao_veiculo_bloqueios_idx ON public.manutencao_veiculo USING btree (veiculo_id, status, entrada_em) INCLUDE (conclusao_prevista_em, iniciada_em) WHERE (status = ANY (ARRAY['AGENDADA'::status_manutencao_veiculo, 'EM_ANDAMENTO'::status_manutencao_veiculo]));
CREATE INDEX manutencao_veiculo_periodo_idx ON public.manutencao_veiculo USING btree (entrada_em DESC, id DESC);
CREATE INDEX manutencao_veiculo_por_veiculo_idx ON public.manutencao_veiculo USING btree (veiculo_id, entrada_em DESC, id DESC);
CREATE INDEX manutencao_veiculo_status_previsao_idx ON public.manutencao_veiculo USING btree (status, conclusao_prevista_em, id);
CREATE INDEX manutencao_veiculo_historico_ocorrencia_idx ON public.manutencao_veiculo_historico USING btree (manutencao_id, registrado_em DESC, id DESC);
CREATE INDEX motorista_validade_cnh_idx ON public.motorista USING btree (validade_cnh, id);
CREATE INDEX multa_recebida_recebimento_idx ON public.multa_recebida USING btree (data_recebimento DESC, id DESC);
CREATE INDEX multa_recebida_veiculo_idx ON public.multa_recebida USING btree (veiculo_id, data_recebimento DESC, id DESC);
CREATE INDEX notificacao_caixa_idx ON public.notificacao USING btree (usuario_id, criado_em DESC, id DESC);
CREATE INDEX notificacao_nao_lida_idx ON public.notificacao USING btree (usuario_id) WHERE (lida_em IS NULL);
CREATE INDEX notificacao_viagem_idx ON public.notificacao USING btree (viagem_id) WHERE (viagem_id IS NOT NULL);
CREATE INDEX ordem_coleta_veiculo_status_idx ON public.ordem_coleta USING btree (veiculo_id, status) WHERE (veiculo_id IS NOT NULL);
CREATE INDEX solicitacao_obito_triagem_criado_idx ON public.solicitacao_obito USING btree (status_triagem, criado_em DESC);
CREATE INDEX solicitacao_viagem_autor_id_idx ON public.solicitacao_viagem USING btree (solicitante_id, id DESC);
CREATE INDEX solicitacao_viagem_fila_pendente_idx ON public.solicitacao_viagem USING btree (criado_em, id) WHERE (status = 'PENDENTE'::status_solicitacao);
CREATE INDEX solicitacao_viagem_motorista_reserva_idx ON public.solicitacao_viagem USING btree (motorista_id, data_hora_saida) INCLUDE (data_hora_retorno_previsto) WHERE (status = ANY (ARRAY['AGENDADA'::status_solicitacao, 'PRONTA_PARA_INICIAR'::status_solicitacao, 'EM_ANDAMENTO'::status_solicitacao]));
CREATE INDEX solicitacao_viagem_saida_status_idx ON public.solicitacao_viagem USING btree (data_hora_saida, status, id);
CREATE INDEX solicitacao_viagem_veiculo_reserva_idx ON public.solicitacao_viagem USING btree (veiculo_id, data_hora_saida) INCLUDE (data_hora_retorno_previsto) WHERE (status = ANY (ARRAY['AGENDADA'::status_solicitacao, 'PRONTA_PARA_INICIAR'::status_solicitacao, 'EM_ANDAMENTO'::status_solicitacao]));
CREATE INDEX veiculo_fornecedor_locacao_idx ON public.veiculo USING btree (fornecedor_locacao_id) WHERE (fornecedor_locacao_id IS NOT NULL);
CREATE INDEX viagem_motorista_status_idx ON public.viagem USING btree (motorista_id, status, data_inicio DESC);
CREATE INDEX viagem_status_periodo_idx ON public.viagem USING btree (status, data_inicio DESC);
ALTER TABLE public."abastecimento" DISABLE ROW LEVEL SECURITY;
ALTER TABLE public."abastecimento" NO FORCE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public."abastecimento" FROM PUBLIC, postgres, anon, authenticated, service_role;
GRANT INSERT ON TABLE public."abastecimento" TO "anon";
GRANT SELECT ON TABLE public."abastecimento" TO "anon";
GRANT UPDATE ON TABLE public."abastecimento" TO "anon";
GRANT DELETE ON TABLE public."abastecimento" TO "anon";
GRANT TRUNCATE ON TABLE public."abastecimento" TO "anon";
GRANT REFERENCES ON TABLE public."abastecimento" TO "anon";
GRANT TRIGGER ON TABLE public."abastecimento" TO "anon";
GRANT MAINTAIN ON TABLE public."abastecimento" TO "anon";
GRANT INSERT ON TABLE public."abastecimento" TO "authenticated";
GRANT SELECT ON TABLE public."abastecimento" TO "authenticated";
GRANT UPDATE ON TABLE public."abastecimento" TO "authenticated";
GRANT DELETE ON TABLE public."abastecimento" TO "authenticated";
GRANT TRUNCATE ON TABLE public."abastecimento" TO "authenticated";
GRANT REFERENCES ON TABLE public."abastecimento" TO "authenticated";
GRANT TRIGGER ON TABLE public."abastecimento" TO "authenticated";
GRANT MAINTAIN ON TABLE public."abastecimento" TO "authenticated";
GRANT INSERT ON TABLE public."abastecimento" TO "postgres";
GRANT SELECT ON TABLE public."abastecimento" TO "postgres";
GRANT UPDATE ON TABLE public."abastecimento" TO "postgres";
GRANT DELETE ON TABLE public."abastecimento" TO "postgres";
GRANT TRUNCATE ON TABLE public."abastecimento" TO "postgres";
GRANT REFERENCES ON TABLE public."abastecimento" TO "postgres";
GRANT TRIGGER ON TABLE public."abastecimento" TO "postgres";
GRANT MAINTAIN ON TABLE public."abastecimento" TO "postgres";
GRANT INSERT ON TABLE public."abastecimento" TO "service_role";
GRANT SELECT ON TABLE public."abastecimento" TO "service_role";
GRANT UPDATE ON TABLE public."abastecimento" TO "service_role";
GRANT DELETE ON TABLE public."abastecimento" TO "service_role";
GRANT TRUNCATE ON TABLE public."abastecimento" TO "service_role";
GRANT REFERENCES ON TABLE public."abastecimento" TO "service_role";
GRANT TRIGGER ON TABLE public."abastecimento" TO "service_role";
GRANT MAINTAIN ON TABLE public."abastecimento" TO "service_role";
ALTER TABLE public."abastecimento_comprovante" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."abastecimento_comprovante" NO FORCE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public."abastecimento_comprovante" FROM PUBLIC, postgres, anon, authenticated, service_role;
GRANT INSERT ON TABLE public."abastecimento_comprovante" TO "postgres";
GRANT SELECT ON TABLE public."abastecimento_comprovante" TO "postgres";
GRANT UPDATE ON TABLE public."abastecimento_comprovante" TO "postgres";
GRANT DELETE ON TABLE public."abastecimento_comprovante" TO "postgres";
GRANT TRUNCATE ON TABLE public."abastecimento_comprovante" TO "postgres";
GRANT REFERENCES ON TABLE public."abastecimento_comprovante" TO "postgres";
GRANT TRIGGER ON TABLE public."abastecimento_comprovante" TO "postgres";
GRANT MAINTAIN ON TABLE public."abastecimento_comprovante" TO "postgres";
GRANT INSERT ON TABLE public."abastecimento_comprovante" TO "service_role";
GRANT SELECT ON TABLE public."abastecimento_comprovante" TO "service_role";
GRANT UPDATE ON TABLE public."abastecimento_comprovante" TO "service_role";
GRANT DELETE ON TABLE public."abastecimento_comprovante" TO "service_role";
GRANT TRUNCATE ON TABLE public."abastecimento_comprovante" TO "service_role";
GRANT REFERENCES ON TABLE public."abastecimento_comprovante" TO "service_role";
GRANT TRIGGER ON TABLE public."abastecimento_comprovante" TO "service_role";
GRANT MAINTAIN ON TABLE public."abastecimento_comprovante" TO "service_role";
GRANT INSERT ON TABLE public."abastecimento_comprovante" TO "supabase_admin";
GRANT SELECT ON TABLE public."abastecimento_comprovante" TO "supabase_admin";
GRANT UPDATE ON TABLE public."abastecimento_comprovante" TO "supabase_admin";
GRANT DELETE ON TABLE public."abastecimento_comprovante" TO "supabase_admin";
GRANT TRUNCATE ON TABLE public."abastecimento_comprovante" TO "supabase_admin";
GRANT REFERENCES ON TABLE public."abastecimento_comprovante" TO "supabase_admin";
GRANT TRIGGER ON TABLE public."abastecimento_comprovante" TO "supabase_admin";
GRANT MAINTAIN ON TABLE public."abastecimento_comprovante" TO "supabase_admin";
ALTER TABLE public."anexo" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."anexo" NO FORCE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public."anexo" FROM PUBLIC, postgres, anon, authenticated, service_role;
GRANT INSERT ON TABLE public."anexo" TO "postgres";
GRANT SELECT ON TABLE public."anexo" TO "postgres";
GRANT REFERENCES ON TABLE public."anexo" TO "postgres";
GRANT TRIGGER ON TABLE public."anexo" TO "postgres";
GRANT MAINTAIN ON TABLE public."anexo" TO "postgres";
GRANT INSERT ON TABLE public."anexo" TO "service_role";
GRANT SELECT ON TABLE public."anexo" TO "service_role";
GRANT REFERENCES ON TABLE public."anexo" TO "service_role";
GRANT TRIGGER ON TABLE public."anexo" TO "service_role";
GRANT MAINTAIN ON TABLE public."anexo" TO "service_role";
GRANT INSERT ON TABLE public."anexo" TO "supabase_admin";
GRANT SELECT ON TABLE public."anexo" TO "supabase_admin";
GRANT UPDATE ON TABLE public."anexo" TO "supabase_admin";
GRANT DELETE ON TABLE public."anexo" TO "supabase_admin";
GRANT TRUNCATE ON TABLE public."anexo" TO "supabase_admin";
GRANT REFERENCES ON TABLE public."anexo" TO "supabase_admin";
GRANT TRIGGER ON TABLE public."anexo" TO "supabase_admin";
GRANT MAINTAIN ON TABLE public."anexo" TO "supabase_admin";
ALTER TABLE public."anotacao" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."anotacao" NO FORCE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public."anotacao" FROM PUBLIC, postgres, anon, authenticated, service_role;
GRANT INSERT ON TABLE public."anotacao" TO "postgres";
GRANT SELECT ON TABLE public."anotacao" TO "postgres";
GRANT REFERENCES ON TABLE public."anotacao" TO "postgres";
GRANT TRIGGER ON TABLE public."anotacao" TO "postgres";
GRANT MAINTAIN ON TABLE public."anotacao" TO "postgres";
GRANT INSERT ON TABLE public."anotacao" TO "service_role";
GRANT SELECT ON TABLE public."anotacao" TO "service_role";
GRANT REFERENCES ON TABLE public."anotacao" TO "service_role";
GRANT TRIGGER ON TABLE public."anotacao" TO "service_role";
GRANT MAINTAIN ON TABLE public."anotacao" TO "service_role";
GRANT INSERT ON TABLE public."anotacao" TO "supabase_admin";
GRANT SELECT ON TABLE public."anotacao" TO "supabase_admin";
GRANT UPDATE ON TABLE public."anotacao" TO "supabase_admin";
GRANT DELETE ON TABLE public."anotacao" TO "supabase_admin";
GRANT TRUNCATE ON TABLE public."anotacao" TO "supabase_admin";
GRANT REFERENCES ON TABLE public."anotacao" TO "supabase_admin";
GRANT TRIGGER ON TABLE public."anotacao" TO "supabase_admin";
GRANT MAINTAIN ON TABLE public."anotacao" TO "supabase_admin";
ALTER TABLE public."documento_historico" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."documento_historico" NO FORCE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public."documento_historico" FROM PUBLIC, postgres, anon, authenticated, service_role;
GRANT INSERT ON TABLE public."documento_historico" TO "postgres";
GRANT SELECT ON TABLE public."documento_historico" TO "postgres";
GRANT REFERENCES ON TABLE public."documento_historico" TO "postgres";
GRANT TRIGGER ON TABLE public."documento_historico" TO "postgres";
GRANT MAINTAIN ON TABLE public."documento_historico" TO "postgres";
GRANT INSERT ON TABLE public."documento_historico" TO "service_role";
GRANT SELECT ON TABLE public."documento_historico" TO "service_role";
GRANT REFERENCES ON TABLE public."documento_historico" TO "service_role";
GRANT TRIGGER ON TABLE public."documento_historico" TO "service_role";
GRANT MAINTAIN ON TABLE public."documento_historico" TO "service_role";
GRANT INSERT ON TABLE public."documento_historico" TO "supabase_admin";
GRANT SELECT ON TABLE public."documento_historico" TO "supabase_admin";
GRANT UPDATE ON TABLE public."documento_historico" TO "supabase_admin";
GRANT DELETE ON TABLE public."documento_historico" TO "supabase_admin";
GRANT TRUNCATE ON TABLE public."documento_historico" TO "supabase_admin";
GRANT REFERENCES ON TABLE public."documento_historico" TO "supabase_admin";
GRANT TRIGGER ON TABLE public."documento_historico" TO "supabase_admin";
GRANT MAINTAIN ON TABLE public."documento_historico" TO "supabase_admin";
ALTER TABLE public."documento_veiculo" DISABLE ROW LEVEL SECURITY;
ALTER TABLE public."documento_veiculo" NO FORCE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public."documento_veiculo" FROM PUBLIC, postgres, anon, authenticated, service_role;
GRANT INSERT ON TABLE public."documento_veiculo" TO "anon";
GRANT SELECT ON TABLE public."documento_veiculo" TO "anon";
GRANT UPDATE ON TABLE public."documento_veiculo" TO "anon";
GRANT DELETE ON TABLE public."documento_veiculo" TO "anon";
GRANT TRUNCATE ON TABLE public."documento_veiculo" TO "anon";
GRANT REFERENCES ON TABLE public."documento_veiculo" TO "anon";
GRANT TRIGGER ON TABLE public."documento_veiculo" TO "anon";
GRANT MAINTAIN ON TABLE public."documento_veiculo" TO "anon";
GRANT INSERT ON TABLE public."documento_veiculo" TO "authenticated";
GRANT SELECT ON TABLE public."documento_veiculo" TO "authenticated";
GRANT UPDATE ON TABLE public."documento_veiculo" TO "authenticated";
GRANT DELETE ON TABLE public."documento_veiculo" TO "authenticated";
GRANT TRUNCATE ON TABLE public."documento_veiculo" TO "authenticated";
GRANT REFERENCES ON TABLE public."documento_veiculo" TO "authenticated";
GRANT TRIGGER ON TABLE public."documento_veiculo" TO "authenticated";
GRANT MAINTAIN ON TABLE public."documento_veiculo" TO "authenticated";
GRANT INSERT ON TABLE public."documento_veiculo" TO "postgres";
GRANT SELECT ON TABLE public."documento_veiculo" TO "postgres";
GRANT UPDATE ON TABLE public."documento_veiculo" TO "postgres";
GRANT DELETE ON TABLE public."documento_veiculo" TO "postgres";
GRANT TRUNCATE ON TABLE public."documento_veiculo" TO "postgres";
GRANT REFERENCES ON TABLE public."documento_veiculo" TO "postgres";
GRANT TRIGGER ON TABLE public."documento_veiculo" TO "postgres";
GRANT MAINTAIN ON TABLE public."documento_veiculo" TO "postgres";
GRANT INSERT ON TABLE public."documento_veiculo" TO "service_role";
GRANT SELECT ON TABLE public."documento_veiculo" TO "service_role";
GRANT UPDATE ON TABLE public."documento_veiculo" TO "service_role";
GRANT DELETE ON TABLE public."documento_veiculo" TO "service_role";
GRANT TRUNCATE ON TABLE public."documento_veiculo" TO "service_role";
GRANT REFERENCES ON TABLE public."documento_veiculo" TO "service_role";
GRANT TRIGGER ON TABLE public."documento_veiculo" TO "service_role";
GRANT MAINTAIN ON TABLE public."documento_veiculo" TO "service_role";
ALTER TABLE public."escala_motorista" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."escala_motorista" NO FORCE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public."escala_motorista" FROM PUBLIC, postgres, anon, authenticated, service_role;
GRANT INSERT ON TABLE public."escala_motorista" TO "postgres";
GRANT SELECT ON TABLE public."escala_motorista" TO "postgres";
GRANT REFERENCES ON TABLE public."escala_motorista" TO "postgres";
GRANT TRIGGER ON TABLE public."escala_motorista" TO "postgres";
GRANT MAINTAIN ON TABLE public."escala_motorista" TO "postgres";
GRANT INSERT ON TABLE public."escala_motorista" TO "service_role";
GRANT SELECT ON TABLE public."escala_motorista" TO "service_role";
GRANT REFERENCES ON TABLE public."escala_motorista" TO "service_role";
GRANT TRIGGER ON TABLE public."escala_motorista" TO "service_role";
GRANT MAINTAIN ON TABLE public."escala_motorista" TO "service_role";
GRANT INSERT ON TABLE public."escala_motorista" TO "supabase_admin";
GRANT SELECT ON TABLE public."escala_motorista" TO "supabase_admin";
GRANT UPDATE ON TABLE public."escala_motorista" TO "supabase_admin";
GRANT DELETE ON TABLE public."escala_motorista" TO "supabase_admin";
GRANT TRUNCATE ON TABLE public."escala_motorista" TO "supabase_admin";
GRANT REFERENCES ON TABLE public."escala_motorista" TO "supabase_admin";
GRANT TRIGGER ON TABLE public."escala_motorista" TO "supabase_admin";
GRANT MAINTAIN ON TABLE public."escala_motorista" TO "supabase_admin";
ALTER TABLE public."fornecedor_locacao" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."fornecedor_locacao" NO FORCE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public."fornecedor_locacao" FROM PUBLIC, postgres, anon, authenticated, service_role;
GRANT INSERT ON TABLE public."fornecedor_locacao" TO "postgres";
GRANT SELECT ON TABLE public."fornecedor_locacao" TO "postgres";
GRANT UPDATE ON TABLE public."fornecedor_locacao" TO "postgres";
GRANT INSERT ON TABLE public."fornecedor_locacao" TO "supabase_admin";
GRANT SELECT ON TABLE public."fornecedor_locacao" TO "supabase_admin";
GRANT UPDATE ON TABLE public."fornecedor_locacao" TO "supabase_admin";
GRANT DELETE ON TABLE public."fornecedor_locacao" TO "supabase_admin";
GRANT TRUNCATE ON TABLE public."fornecedor_locacao" TO "supabase_admin";
GRANT REFERENCES ON TABLE public."fornecedor_locacao" TO "supabase_admin";
GRANT TRIGGER ON TABLE public."fornecedor_locacao" TO "supabase_admin";
GRANT MAINTAIN ON TABLE public."fornecedor_locacao" TO "supabase_admin";
ALTER TABLE public."habilitacao_categoria_veiculo" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."habilitacao_categoria_veiculo" NO FORCE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public."habilitacao_categoria_veiculo" FROM PUBLIC, postgres, anon, authenticated, service_role;
GRANT INSERT ON TABLE public."habilitacao_categoria_veiculo" TO "postgres";
GRANT SELECT ON TABLE public."habilitacao_categoria_veiculo" TO "postgres";
GRANT REFERENCES ON TABLE public."habilitacao_categoria_veiculo" TO "postgres";
GRANT TRIGGER ON TABLE public."habilitacao_categoria_veiculo" TO "postgres";
GRANT MAINTAIN ON TABLE public."habilitacao_categoria_veiculo" TO "postgres";
GRANT INSERT ON TABLE public."habilitacao_categoria_veiculo" TO "service_role";
GRANT SELECT ON TABLE public."habilitacao_categoria_veiculo" TO "service_role";
GRANT REFERENCES ON TABLE public."habilitacao_categoria_veiculo" TO "service_role";
GRANT TRIGGER ON TABLE public."habilitacao_categoria_veiculo" TO "service_role";
GRANT MAINTAIN ON TABLE public."habilitacao_categoria_veiculo" TO "service_role";
GRANT INSERT ON TABLE public."habilitacao_categoria_veiculo" TO "supabase_admin";
GRANT SELECT ON TABLE public."habilitacao_categoria_veiculo" TO "supabase_admin";
GRANT UPDATE ON TABLE public."habilitacao_categoria_veiculo" TO "supabase_admin";
GRANT DELETE ON TABLE public."habilitacao_categoria_veiculo" TO "supabase_admin";
GRANT TRUNCATE ON TABLE public."habilitacao_categoria_veiculo" TO "supabase_admin";
GRANT REFERENCES ON TABLE public."habilitacao_categoria_veiculo" TO "supabase_admin";
GRANT TRIGGER ON TABLE public."habilitacao_categoria_veiculo" TO "supabase_admin";
GRANT MAINTAIN ON TABLE public."habilitacao_categoria_veiculo" TO "supabase_admin";
ALTER TABLE public."indisponibilidade_motorista" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."indisponibilidade_motorista" NO FORCE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public."indisponibilidade_motorista" FROM PUBLIC, postgres, anon, authenticated, service_role;
GRANT INSERT ON TABLE public."indisponibilidade_motorista" TO "postgres";
GRANT SELECT ON TABLE public."indisponibilidade_motorista" TO "postgres";
GRANT REFERENCES ON TABLE public."indisponibilidade_motorista" TO "postgres";
GRANT TRIGGER ON TABLE public."indisponibilidade_motorista" TO "postgres";
GRANT MAINTAIN ON TABLE public."indisponibilidade_motorista" TO "postgres";
GRANT INSERT ON TABLE public."indisponibilidade_motorista" TO "service_role";
GRANT SELECT ON TABLE public."indisponibilidade_motorista" TO "service_role";
GRANT REFERENCES ON TABLE public."indisponibilidade_motorista" TO "service_role";
GRANT TRIGGER ON TABLE public."indisponibilidade_motorista" TO "service_role";
GRANT MAINTAIN ON TABLE public."indisponibilidade_motorista" TO "service_role";
GRANT INSERT ON TABLE public."indisponibilidade_motorista" TO "supabase_admin";
GRANT SELECT ON TABLE public."indisponibilidade_motorista" TO "supabase_admin";
GRANT UPDATE ON TABLE public."indisponibilidade_motorista" TO "supabase_admin";
GRANT DELETE ON TABLE public."indisponibilidade_motorista" TO "supabase_admin";
GRANT TRUNCATE ON TABLE public."indisponibilidade_motorista" TO "supabase_admin";
GRANT REFERENCES ON TABLE public."indisponibilidade_motorista" TO "supabase_admin";
GRANT TRIGGER ON TABLE public."indisponibilidade_motorista" TO "supabase_admin";
GRANT MAINTAIN ON TABLE public."indisponibilidade_motorista" TO "supabase_admin";
ALTER TABLE public."log_atividade" DISABLE ROW LEVEL SECURITY;
ALTER TABLE public."log_atividade" NO FORCE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public."log_atividade" FROM PUBLIC, postgres, anon, authenticated, service_role;
GRANT INSERT ON TABLE public."log_atividade" TO "anon";
GRANT SELECT ON TABLE public."log_atividade" TO "anon";
GRANT UPDATE ON TABLE public."log_atividade" TO "anon";
GRANT DELETE ON TABLE public."log_atividade" TO "anon";
GRANT TRUNCATE ON TABLE public."log_atividade" TO "anon";
GRANT REFERENCES ON TABLE public."log_atividade" TO "anon";
GRANT TRIGGER ON TABLE public."log_atividade" TO "anon";
GRANT MAINTAIN ON TABLE public."log_atividade" TO "anon";
GRANT INSERT ON TABLE public."log_atividade" TO "authenticated";
GRANT SELECT ON TABLE public."log_atividade" TO "authenticated";
GRANT UPDATE ON TABLE public."log_atividade" TO "authenticated";
GRANT DELETE ON TABLE public."log_atividade" TO "authenticated";
GRANT TRUNCATE ON TABLE public."log_atividade" TO "authenticated";
GRANT REFERENCES ON TABLE public."log_atividade" TO "authenticated";
GRANT TRIGGER ON TABLE public."log_atividade" TO "authenticated";
GRANT MAINTAIN ON TABLE public."log_atividade" TO "authenticated";
GRANT INSERT ON TABLE public."log_atividade" TO "postgres";
GRANT SELECT ON TABLE public."log_atividade" TO "postgres";
GRANT UPDATE ON TABLE public."log_atividade" TO "postgres";
GRANT DELETE ON TABLE public."log_atividade" TO "postgres";
GRANT TRUNCATE ON TABLE public."log_atividade" TO "postgres";
GRANT REFERENCES ON TABLE public."log_atividade" TO "postgres";
GRANT TRIGGER ON TABLE public."log_atividade" TO "postgres";
GRANT MAINTAIN ON TABLE public."log_atividade" TO "postgres";
GRANT INSERT ON TABLE public."log_atividade" TO "service_role";
GRANT SELECT ON TABLE public."log_atividade" TO "service_role";
GRANT UPDATE ON TABLE public."log_atividade" TO "service_role";
GRANT DELETE ON TABLE public."log_atividade" TO "service_role";
GRANT TRUNCATE ON TABLE public."log_atividade" TO "service_role";
GRANT REFERENCES ON TABLE public."log_atividade" TO "service_role";
GRANT TRIGGER ON TABLE public."log_atividade" TO "service_role";
GRANT MAINTAIN ON TABLE public."log_atividade" TO "service_role";
ALTER TABLE public."manutencao_alerta_revisao" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."manutencao_alerta_revisao" NO FORCE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public."manutencao_alerta_revisao" FROM PUBLIC, postgres, anon, authenticated, service_role;
GRANT INSERT ON TABLE public."manutencao_alerta_revisao" TO "postgres";
GRANT SELECT ON TABLE public."manutencao_alerta_revisao" TO "postgres";
GRANT UPDATE ON TABLE public."manutencao_alerta_revisao" TO "postgres";
GRANT INSERT ON TABLE public."manutencao_alerta_revisao" TO "supabase_admin";
GRANT SELECT ON TABLE public."manutencao_alerta_revisao" TO "supabase_admin";
GRANT UPDATE ON TABLE public."manutencao_alerta_revisao" TO "supabase_admin";
GRANT DELETE ON TABLE public."manutencao_alerta_revisao" TO "supabase_admin";
GRANT TRUNCATE ON TABLE public."manutencao_alerta_revisao" TO "supabase_admin";
GRANT REFERENCES ON TABLE public."manutencao_alerta_revisao" TO "supabase_admin";
GRANT TRIGGER ON TABLE public."manutencao_alerta_revisao" TO "supabase_admin";
GRANT MAINTAIN ON TABLE public."manutencao_alerta_revisao" TO "supabase_admin";
ALTER TABLE public."manutencao_veiculo" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."manutencao_veiculo" NO FORCE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public."manutencao_veiculo" FROM PUBLIC, postgres, anon, authenticated, service_role;
GRANT INSERT ON TABLE public."manutencao_veiculo" TO "postgres";
GRANT SELECT ON TABLE public."manutencao_veiculo" TO "postgres";
GRANT UPDATE ON TABLE public."manutencao_veiculo" TO "postgres";
GRANT INSERT ON TABLE public."manutencao_veiculo" TO "supabase_admin";
GRANT SELECT ON TABLE public."manutencao_veiculo" TO "supabase_admin";
GRANT UPDATE ON TABLE public."manutencao_veiculo" TO "supabase_admin";
GRANT DELETE ON TABLE public."manutencao_veiculo" TO "supabase_admin";
GRANT TRUNCATE ON TABLE public."manutencao_veiculo" TO "supabase_admin";
GRANT REFERENCES ON TABLE public."manutencao_veiculo" TO "supabase_admin";
GRANT TRIGGER ON TABLE public."manutencao_veiculo" TO "supabase_admin";
GRANT MAINTAIN ON TABLE public."manutencao_veiculo" TO "supabase_admin";
ALTER TABLE public."manutencao_veiculo_historico" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."manutencao_veiculo_historico" NO FORCE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public."manutencao_veiculo_historico" FROM PUBLIC, postgres, anon, authenticated, service_role;
GRANT INSERT ON TABLE public."manutencao_veiculo_historico" TO "postgres";
GRANT SELECT ON TABLE public."manutencao_veiculo_historico" TO "postgres";
GRANT INSERT ON TABLE public."manutencao_veiculo_historico" TO "supabase_admin";
GRANT SELECT ON TABLE public."manutencao_veiculo_historico" TO "supabase_admin";
GRANT UPDATE ON TABLE public."manutencao_veiculo_historico" TO "supabase_admin";
GRANT DELETE ON TABLE public."manutencao_veiculo_historico" TO "supabase_admin";
GRANT TRUNCATE ON TABLE public."manutencao_veiculo_historico" TO "supabase_admin";
GRANT REFERENCES ON TABLE public."manutencao_veiculo_historico" TO "supabase_admin";
GRANT TRIGGER ON TABLE public."manutencao_veiculo_historico" TO "supabase_admin";
GRANT MAINTAIN ON TABLE public."manutencao_veiculo_historico" TO "supabase_admin";
ALTER TABLE public."motorista" DISABLE ROW LEVEL SECURITY;
ALTER TABLE public."motorista" NO FORCE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public."motorista" FROM PUBLIC, postgres, anon, authenticated, service_role;
GRANT INSERT ON TABLE public."motorista" TO "anon";
GRANT SELECT ON TABLE public."motorista" TO "anon";
GRANT UPDATE ON TABLE public."motorista" TO "anon";
GRANT DELETE ON TABLE public."motorista" TO "anon";
GRANT TRUNCATE ON TABLE public."motorista" TO "anon";
GRANT REFERENCES ON TABLE public."motorista" TO "anon";
GRANT TRIGGER ON TABLE public."motorista" TO "anon";
GRANT MAINTAIN ON TABLE public."motorista" TO "anon";
GRANT INSERT ON TABLE public."motorista" TO "authenticated";
GRANT SELECT ON TABLE public."motorista" TO "authenticated";
GRANT UPDATE ON TABLE public."motorista" TO "authenticated";
GRANT DELETE ON TABLE public."motorista" TO "authenticated";
GRANT TRUNCATE ON TABLE public."motorista" TO "authenticated";
GRANT REFERENCES ON TABLE public."motorista" TO "authenticated";
GRANT TRIGGER ON TABLE public."motorista" TO "authenticated";
GRANT MAINTAIN ON TABLE public."motorista" TO "authenticated";
GRANT INSERT ON TABLE public."motorista" TO "postgres";
GRANT SELECT ON TABLE public."motorista" TO "postgres";
GRANT UPDATE ON TABLE public."motorista" TO "postgres";
GRANT DELETE ON TABLE public."motorista" TO "postgres";
GRANT TRUNCATE ON TABLE public."motorista" TO "postgres";
GRANT REFERENCES ON TABLE public."motorista" TO "postgres";
GRANT TRIGGER ON TABLE public."motorista" TO "postgres";
GRANT MAINTAIN ON TABLE public."motorista" TO "postgres";
GRANT INSERT ON TABLE public."motorista" TO "service_role";
GRANT SELECT ON TABLE public."motorista" TO "service_role";
GRANT UPDATE ON TABLE public."motorista" TO "service_role";
GRANT DELETE ON TABLE public."motorista" TO "service_role";
GRANT TRUNCATE ON TABLE public."motorista" TO "service_role";
GRANT REFERENCES ON TABLE public."motorista" TO "service_role";
GRANT TRIGGER ON TABLE public."motorista" TO "service_role";
GRANT MAINTAIN ON TABLE public."motorista" TO "service_role";
ALTER TABLE public."motorista_transicao_profissional" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."motorista_transicao_profissional" NO FORCE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public."motorista_transicao_profissional" FROM PUBLIC, postgres, anon, authenticated, service_role;
GRANT INSERT ON TABLE public."motorista_transicao_profissional" TO "postgres";
GRANT SELECT ON TABLE public."motorista_transicao_profissional" TO "postgres";
GRANT REFERENCES ON TABLE public."motorista_transicao_profissional" TO "postgres";
GRANT TRIGGER ON TABLE public."motorista_transicao_profissional" TO "postgres";
GRANT MAINTAIN ON TABLE public."motorista_transicao_profissional" TO "postgres";
GRANT INSERT ON TABLE public."motorista_transicao_profissional" TO "service_role";
GRANT SELECT ON TABLE public."motorista_transicao_profissional" TO "service_role";
GRANT REFERENCES ON TABLE public."motorista_transicao_profissional" TO "service_role";
GRANT TRIGGER ON TABLE public."motorista_transicao_profissional" TO "service_role";
GRANT MAINTAIN ON TABLE public."motorista_transicao_profissional" TO "service_role";
GRANT INSERT ON TABLE public."motorista_transicao_profissional" TO "supabase_admin";
GRANT SELECT ON TABLE public."motorista_transicao_profissional" TO "supabase_admin";
GRANT UPDATE ON TABLE public."motorista_transicao_profissional" TO "supabase_admin";
GRANT DELETE ON TABLE public."motorista_transicao_profissional" TO "supabase_admin";
GRANT TRUNCATE ON TABLE public."motorista_transicao_profissional" TO "supabase_admin";
GRANT REFERENCES ON TABLE public."motorista_transicao_profissional" TO "supabase_admin";
GRANT TRIGGER ON TABLE public."motorista_transicao_profissional" TO "supabase_admin";
GRANT MAINTAIN ON TABLE public."motorista_transicao_profissional" TO "supabase_admin";
ALTER TABLE public."multa_recebida" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."multa_recebida" NO FORCE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public."multa_recebida" FROM PUBLIC, postgres, anon, authenticated, service_role;
GRANT INSERT ON TABLE public."multa_recebida" TO "postgres";
GRANT SELECT ON TABLE public."multa_recebida" TO "postgres";
GRANT UPDATE ON TABLE public."multa_recebida" TO "postgres";
GRANT DELETE ON TABLE public."multa_recebida" TO "postgres";
GRANT TRUNCATE ON TABLE public."multa_recebida" TO "postgres";
GRANT REFERENCES ON TABLE public."multa_recebida" TO "postgres";
GRANT TRIGGER ON TABLE public."multa_recebida" TO "postgres";
GRANT MAINTAIN ON TABLE public."multa_recebida" TO "postgres";
GRANT INSERT ON TABLE public."multa_recebida" TO "supabase_admin";
GRANT SELECT ON TABLE public."multa_recebida" TO "supabase_admin";
GRANT UPDATE ON TABLE public."multa_recebida" TO "supabase_admin";
GRANT DELETE ON TABLE public."multa_recebida" TO "supabase_admin";
GRANT TRUNCATE ON TABLE public."multa_recebida" TO "supabase_admin";
GRANT REFERENCES ON TABLE public."multa_recebida" TO "supabase_admin";
GRANT TRIGGER ON TABLE public."multa_recebida" TO "supabase_admin";
GRANT MAINTAIN ON TABLE public."multa_recebida" TO "supabase_admin";
ALTER TABLE public."notificacao" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."notificacao" NO FORCE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public."notificacao" FROM PUBLIC, postgres, anon, authenticated, service_role;
GRANT INSERT ON TABLE public."notificacao" TO "postgres";
GRANT SELECT ON TABLE public."notificacao" TO "postgres";
GRANT UPDATE ON TABLE public."notificacao" TO "postgres";
GRANT DELETE ON TABLE public."notificacao" TO "postgres";
GRANT TRUNCATE ON TABLE public."notificacao" TO "postgres";
GRANT REFERENCES ON TABLE public."notificacao" TO "postgres";
GRANT TRIGGER ON TABLE public."notificacao" TO "postgres";
GRANT MAINTAIN ON TABLE public."notificacao" TO "postgres";
GRANT INSERT ON TABLE public."notificacao" TO "service_role";
GRANT SELECT ON TABLE public."notificacao" TO "service_role";
GRANT UPDATE ON TABLE public."notificacao" TO "service_role";
GRANT DELETE ON TABLE public."notificacao" TO "service_role";
GRANT TRUNCATE ON TABLE public."notificacao" TO "service_role";
GRANT REFERENCES ON TABLE public."notificacao" TO "service_role";
GRANT TRIGGER ON TABLE public."notificacao" TO "service_role";
GRANT MAINTAIN ON TABLE public."notificacao" TO "service_role";
GRANT INSERT ON TABLE public."notificacao" TO "supabase_admin";
GRANT SELECT ON TABLE public."notificacao" TO "supabase_admin";
GRANT UPDATE ON TABLE public."notificacao" TO "supabase_admin";
GRANT DELETE ON TABLE public."notificacao" TO "supabase_admin";
GRANT TRUNCATE ON TABLE public."notificacao" TO "supabase_admin";
GRANT REFERENCES ON TABLE public."notificacao" TO "supabase_admin";
GRANT TRIGGER ON TABLE public."notificacao" TO "supabase_admin";
GRANT MAINTAIN ON TABLE public."notificacao" TO "supabase_admin";
ALTER TABLE public."ordem_coleta" DISABLE ROW LEVEL SECURITY;
ALTER TABLE public."ordem_coleta" NO FORCE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public."ordem_coleta" FROM PUBLIC, postgres, anon, authenticated, service_role;
GRANT INSERT ON TABLE public."ordem_coleta" TO "anon";
GRANT SELECT ON TABLE public."ordem_coleta" TO "anon";
GRANT UPDATE ON TABLE public."ordem_coleta" TO "anon";
GRANT DELETE ON TABLE public."ordem_coleta" TO "anon";
GRANT TRUNCATE ON TABLE public."ordem_coleta" TO "anon";
GRANT REFERENCES ON TABLE public."ordem_coleta" TO "anon";
GRANT TRIGGER ON TABLE public."ordem_coleta" TO "anon";
GRANT MAINTAIN ON TABLE public."ordem_coleta" TO "anon";
GRANT INSERT ON TABLE public."ordem_coleta" TO "authenticated";
GRANT SELECT ON TABLE public."ordem_coleta" TO "authenticated";
GRANT UPDATE ON TABLE public."ordem_coleta" TO "authenticated";
GRANT DELETE ON TABLE public."ordem_coleta" TO "authenticated";
GRANT TRUNCATE ON TABLE public."ordem_coleta" TO "authenticated";
GRANT REFERENCES ON TABLE public."ordem_coleta" TO "authenticated";
GRANT TRIGGER ON TABLE public."ordem_coleta" TO "authenticated";
GRANT MAINTAIN ON TABLE public."ordem_coleta" TO "authenticated";
GRANT INSERT ON TABLE public."ordem_coleta" TO "postgres";
GRANT SELECT ON TABLE public."ordem_coleta" TO "postgres";
GRANT UPDATE ON TABLE public."ordem_coleta" TO "postgres";
GRANT DELETE ON TABLE public."ordem_coleta" TO "postgres";
GRANT TRUNCATE ON TABLE public."ordem_coleta" TO "postgres";
GRANT REFERENCES ON TABLE public."ordem_coleta" TO "postgres";
GRANT TRIGGER ON TABLE public."ordem_coleta" TO "postgres";
GRANT MAINTAIN ON TABLE public."ordem_coleta" TO "postgres";
GRANT INSERT ON TABLE public."ordem_coleta" TO "service_role";
GRANT SELECT ON TABLE public."ordem_coleta" TO "service_role";
GRANT UPDATE ON TABLE public."ordem_coleta" TO "service_role";
GRANT DELETE ON TABLE public."ordem_coleta" TO "service_role";
GRANT TRUNCATE ON TABLE public."ordem_coleta" TO "service_role";
GRANT REFERENCES ON TABLE public."ordem_coleta" TO "service_role";
GRANT TRIGGER ON TABLE public."ordem_coleta" TO "service_role";
GRANT MAINTAIN ON TABLE public."ordem_coleta" TO "service_role";
ALTER TABLE public."solicitacao_obito" DISABLE ROW LEVEL SECURITY;
ALTER TABLE public."solicitacao_obito" NO FORCE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public."solicitacao_obito" FROM PUBLIC, postgres, anon, authenticated, service_role;
GRANT INSERT ON TABLE public."solicitacao_obito" TO "anon";
GRANT SELECT ON TABLE public."solicitacao_obito" TO "anon";
GRANT UPDATE ON TABLE public."solicitacao_obito" TO "anon";
GRANT DELETE ON TABLE public."solicitacao_obito" TO "anon";
GRANT TRUNCATE ON TABLE public."solicitacao_obito" TO "anon";
GRANT REFERENCES ON TABLE public."solicitacao_obito" TO "anon";
GRANT TRIGGER ON TABLE public."solicitacao_obito" TO "anon";
GRANT MAINTAIN ON TABLE public."solicitacao_obito" TO "anon";
GRANT INSERT ON TABLE public."solicitacao_obito" TO "authenticated";
GRANT SELECT ON TABLE public."solicitacao_obito" TO "authenticated";
GRANT UPDATE ON TABLE public."solicitacao_obito" TO "authenticated";
GRANT DELETE ON TABLE public."solicitacao_obito" TO "authenticated";
GRANT TRUNCATE ON TABLE public."solicitacao_obito" TO "authenticated";
GRANT REFERENCES ON TABLE public."solicitacao_obito" TO "authenticated";
GRANT TRIGGER ON TABLE public."solicitacao_obito" TO "authenticated";
GRANT MAINTAIN ON TABLE public."solicitacao_obito" TO "authenticated";
GRANT INSERT ON TABLE public."solicitacao_obito" TO "postgres";
GRANT SELECT ON TABLE public."solicitacao_obito" TO "postgres";
GRANT UPDATE ON TABLE public."solicitacao_obito" TO "postgres";
GRANT DELETE ON TABLE public."solicitacao_obito" TO "postgres";
GRANT TRUNCATE ON TABLE public."solicitacao_obito" TO "postgres";
GRANT REFERENCES ON TABLE public."solicitacao_obito" TO "postgres";
GRANT TRIGGER ON TABLE public."solicitacao_obito" TO "postgres";
GRANT MAINTAIN ON TABLE public."solicitacao_obito" TO "postgres";
GRANT INSERT ON TABLE public."solicitacao_obito" TO "service_role";
GRANT SELECT ON TABLE public."solicitacao_obito" TO "service_role";
GRANT UPDATE ON TABLE public."solicitacao_obito" TO "service_role";
GRANT DELETE ON TABLE public."solicitacao_obito" TO "service_role";
GRANT TRUNCATE ON TABLE public."solicitacao_obito" TO "service_role";
GRANT REFERENCES ON TABLE public."solicitacao_obito" TO "service_role";
GRANT TRIGGER ON TABLE public."solicitacao_obito" TO "service_role";
GRANT MAINTAIN ON TABLE public."solicitacao_obito" TO "service_role";
ALTER TABLE public."solicitacao_viagem" DISABLE ROW LEVEL SECURITY;
ALTER TABLE public."solicitacao_viagem" NO FORCE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public."solicitacao_viagem" FROM PUBLIC, postgres, anon, authenticated, service_role;
GRANT INSERT ON TABLE public."solicitacao_viagem" TO "anon";
GRANT SELECT ON TABLE public."solicitacao_viagem" TO "anon";
GRANT UPDATE ON TABLE public."solicitacao_viagem" TO "anon";
GRANT DELETE ON TABLE public."solicitacao_viagem" TO "anon";
GRANT TRUNCATE ON TABLE public."solicitacao_viagem" TO "anon";
GRANT REFERENCES ON TABLE public."solicitacao_viagem" TO "anon";
GRANT TRIGGER ON TABLE public."solicitacao_viagem" TO "anon";
GRANT MAINTAIN ON TABLE public."solicitacao_viagem" TO "anon";
GRANT INSERT ON TABLE public."solicitacao_viagem" TO "authenticated";
GRANT SELECT ON TABLE public."solicitacao_viagem" TO "authenticated";
GRANT UPDATE ON TABLE public."solicitacao_viagem" TO "authenticated";
GRANT DELETE ON TABLE public."solicitacao_viagem" TO "authenticated";
GRANT TRUNCATE ON TABLE public."solicitacao_viagem" TO "authenticated";
GRANT REFERENCES ON TABLE public."solicitacao_viagem" TO "authenticated";
GRANT TRIGGER ON TABLE public."solicitacao_viagem" TO "authenticated";
GRANT MAINTAIN ON TABLE public."solicitacao_viagem" TO "authenticated";
GRANT INSERT ON TABLE public."solicitacao_viagem" TO "postgres";
GRANT SELECT ON TABLE public."solicitacao_viagem" TO "postgres";
GRANT UPDATE ON TABLE public."solicitacao_viagem" TO "postgres";
GRANT DELETE ON TABLE public."solicitacao_viagem" TO "postgres";
GRANT TRUNCATE ON TABLE public."solicitacao_viagem" TO "postgres";
GRANT REFERENCES ON TABLE public."solicitacao_viagem" TO "postgres";
GRANT TRIGGER ON TABLE public."solicitacao_viagem" TO "postgres";
GRANT MAINTAIN ON TABLE public."solicitacao_viagem" TO "postgres";
GRANT INSERT ON TABLE public."solicitacao_viagem" TO "service_role";
GRANT SELECT ON TABLE public."solicitacao_viagem" TO "service_role";
GRANT UPDATE ON TABLE public."solicitacao_viagem" TO "service_role";
GRANT DELETE ON TABLE public."solicitacao_viagem" TO "service_role";
GRANT TRUNCATE ON TABLE public."solicitacao_viagem" TO "service_role";
GRANT REFERENCES ON TABLE public."solicitacao_viagem" TO "service_role";
GRANT TRIGGER ON TABLE public."solicitacao_viagem" TO "service_role";
GRANT MAINTAIN ON TABLE public."solicitacao_viagem" TO "service_role";
ALTER TABLE public."usuario" DISABLE ROW LEVEL SECURITY;
ALTER TABLE public."usuario" NO FORCE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public."usuario" FROM PUBLIC, postgres, anon, authenticated, service_role;
GRANT INSERT ON TABLE public."usuario" TO "anon";
GRANT SELECT ON TABLE public."usuario" TO "anon";
GRANT UPDATE ON TABLE public."usuario" TO "anon";
GRANT DELETE ON TABLE public."usuario" TO "anon";
GRANT TRUNCATE ON TABLE public."usuario" TO "anon";
GRANT REFERENCES ON TABLE public."usuario" TO "anon";
GRANT TRIGGER ON TABLE public."usuario" TO "anon";
GRANT MAINTAIN ON TABLE public."usuario" TO "anon";
GRANT INSERT ON TABLE public."usuario" TO "authenticated";
GRANT SELECT ON TABLE public."usuario" TO "authenticated";
GRANT UPDATE ON TABLE public."usuario" TO "authenticated";
GRANT DELETE ON TABLE public."usuario" TO "authenticated";
GRANT TRUNCATE ON TABLE public."usuario" TO "authenticated";
GRANT REFERENCES ON TABLE public."usuario" TO "authenticated";
GRANT TRIGGER ON TABLE public."usuario" TO "authenticated";
GRANT MAINTAIN ON TABLE public."usuario" TO "authenticated";
GRANT INSERT ON TABLE public."usuario" TO "postgres";
GRANT SELECT ON TABLE public."usuario" TO "postgres";
GRANT UPDATE ON TABLE public."usuario" TO "postgres";
GRANT DELETE ON TABLE public."usuario" TO "postgres";
GRANT TRUNCATE ON TABLE public."usuario" TO "postgres";
GRANT REFERENCES ON TABLE public."usuario" TO "postgres";
GRANT TRIGGER ON TABLE public."usuario" TO "postgres";
GRANT MAINTAIN ON TABLE public."usuario" TO "postgres";
GRANT INSERT ON TABLE public."usuario" TO "service_role";
GRANT SELECT ON TABLE public."usuario" TO "service_role";
GRANT UPDATE ON TABLE public."usuario" TO "service_role";
GRANT DELETE ON TABLE public."usuario" TO "service_role";
GRANT TRUNCATE ON TABLE public."usuario" TO "service_role";
GRANT REFERENCES ON TABLE public."usuario" TO "service_role";
GRANT TRIGGER ON TABLE public."usuario" TO "service_role";
GRANT MAINTAIN ON TABLE public."usuario" TO "service_role";
ALTER TABLE public."veiculo" DISABLE ROW LEVEL SECURITY;
ALTER TABLE public."veiculo" NO FORCE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public."veiculo" FROM PUBLIC, postgres, anon, authenticated, service_role;
GRANT INSERT ON TABLE public."veiculo" TO "anon";
GRANT SELECT ON TABLE public."veiculo" TO "anon";
GRANT UPDATE ON TABLE public."veiculo" TO "anon";
GRANT DELETE ON TABLE public."veiculo" TO "anon";
GRANT TRUNCATE ON TABLE public."veiculo" TO "anon";
GRANT REFERENCES ON TABLE public."veiculo" TO "anon";
GRANT TRIGGER ON TABLE public."veiculo" TO "anon";
GRANT MAINTAIN ON TABLE public."veiculo" TO "anon";
GRANT INSERT ON TABLE public."veiculo" TO "authenticated";
GRANT SELECT ON TABLE public."veiculo" TO "authenticated";
GRANT UPDATE ON TABLE public."veiculo" TO "authenticated";
GRANT DELETE ON TABLE public."veiculo" TO "authenticated";
GRANT TRUNCATE ON TABLE public."veiculo" TO "authenticated";
GRANT REFERENCES ON TABLE public."veiculo" TO "authenticated";
GRANT TRIGGER ON TABLE public."veiculo" TO "authenticated";
GRANT MAINTAIN ON TABLE public."veiculo" TO "authenticated";
GRANT INSERT ON TABLE public."veiculo" TO "postgres";
GRANT SELECT ON TABLE public."veiculo" TO "postgres";
GRANT UPDATE ON TABLE public."veiculo" TO "postgres";
GRANT DELETE ON TABLE public."veiculo" TO "postgres";
GRANT TRUNCATE ON TABLE public."veiculo" TO "postgres";
GRANT REFERENCES ON TABLE public."veiculo" TO "postgres";
GRANT TRIGGER ON TABLE public."veiculo" TO "postgres";
GRANT MAINTAIN ON TABLE public."veiculo" TO "postgres";
GRANT INSERT ON TABLE public."veiculo" TO "service_role";
GRANT SELECT ON TABLE public."veiculo" TO "service_role";
GRANT UPDATE ON TABLE public."veiculo" TO "service_role";
GRANT DELETE ON TABLE public."veiculo" TO "service_role";
GRANT TRUNCATE ON TABLE public."veiculo" TO "service_role";
GRANT REFERENCES ON TABLE public."veiculo" TO "service_role";
GRANT TRIGGER ON TABLE public."veiculo" TO "service_role";
GRANT MAINTAIN ON TABLE public."veiculo" TO "service_role";
ALTER TABLE public."viagem" DISABLE ROW LEVEL SECURITY;
ALTER TABLE public."viagem" NO FORCE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public."viagem" FROM PUBLIC, postgres, anon, authenticated, service_role;
GRANT INSERT ON TABLE public."viagem" TO "anon";
GRANT SELECT ON TABLE public."viagem" TO "anon";
GRANT UPDATE ON TABLE public."viagem" TO "anon";
GRANT DELETE ON TABLE public."viagem" TO "anon";
GRANT TRUNCATE ON TABLE public."viagem" TO "anon";
GRANT REFERENCES ON TABLE public."viagem" TO "anon";
GRANT TRIGGER ON TABLE public."viagem" TO "anon";
GRANT MAINTAIN ON TABLE public."viagem" TO "anon";
GRANT INSERT ON TABLE public."viagem" TO "authenticated";
GRANT SELECT ON TABLE public."viagem" TO "authenticated";
GRANT UPDATE ON TABLE public."viagem" TO "authenticated";
GRANT DELETE ON TABLE public."viagem" TO "authenticated";
GRANT TRUNCATE ON TABLE public."viagem" TO "authenticated";
GRANT REFERENCES ON TABLE public."viagem" TO "authenticated";
GRANT TRIGGER ON TABLE public."viagem" TO "authenticated";
GRANT MAINTAIN ON TABLE public."viagem" TO "authenticated";
GRANT INSERT ON TABLE public."viagem" TO "postgres";
GRANT SELECT ON TABLE public."viagem" TO "postgres";
GRANT UPDATE ON TABLE public."viagem" TO "postgres";
GRANT DELETE ON TABLE public."viagem" TO "postgres";
GRANT TRUNCATE ON TABLE public."viagem" TO "postgres";
GRANT REFERENCES ON TABLE public."viagem" TO "postgres";
GRANT TRIGGER ON TABLE public."viagem" TO "postgres";
GRANT MAINTAIN ON TABLE public."viagem" TO "postgres";
GRANT INSERT ON TABLE public."viagem" TO "service_role";
GRANT SELECT ON TABLE public."viagem" TO "service_role";
GRANT UPDATE ON TABLE public."viagem" TO "service_role";
GRANT DELETE ON TABLE public."viagem" TO "service_role";
GRANT TRUNCATE ON TABLE public."viagem" TO "service_role";
GRANT REFERENCES ON TABLE public."viagem" TO "service_role";
GRANT TRIGGER ON TABLE public."viagem" TO "service_role";
GRANT MAINTAIN ON TABLE public."viagem" TO "service_role";
ALTER TABLE public."viagem_correcao" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."viagem_correcao" NO FORCE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public."viagem_correcao" FROM PUBLIC, postgres, anon, authenticated, service_role;
GRANT INSERT ON TABLE public."viagem_correcao" TO "postgres";
GRANT SELECT ON TABLE public."viagem_correcao" TO "postgres";
GRANT REFERENCES ON TABLE public."viagem_correcao" TO "postgres";
GRANT TRIGGER ON TABLE public."viagem_correcao" TO "postgres";
GRANT MAINTAIN ON TABLE public."viagem_correcao" TO "postgres";
GRANT INSERT ON TABLE public."viagem_correcao" TO "service_role";
GRANT SELECT ON TABLE public."viagem_correcao" TO "service_role";
GRANT REFERENCES ON TABLE public."viagem_correcao" TO "service_role";
GRANT TRIGGER ON TABLE public."viagem_correcao" TO "service_role";
GRANT MAINTAIN ON TABLE public."viagem_correcao" TO "service_role";
GRANT INSERT ON TABLE public."viagem_correcao" TO "supabase_admin";
GRANT SELECT ON TABLE public."viagem_correcao" TO "supabase_admin";
GRANT UPDATE ON TABLE public."viagem_correcao" TO "supabase_admin";
GRANT DELETE ON TABLE public."viagem_correcao" TO "supabase_admin";
GRANT TRUNCATE ON TABLE public."viagem_correcao" TO "supabase_admin";
GRANT REFERENCES ON TABLE public."viagem_correcao" TO "supabase_admin";
GRANT TRIGGER ON TABLE public."viagem_correcao" TO "supabase_admin";
GRANT MAINTAIN ON TABLE public."viagem_correcao" TO "supabase_admin";
ALTER TABLE public."viagem_evidencia" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."viagem_evidencia" NO FORCE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public."viagem_evidencia" FROM PUBLIC, postgres, anon, authenticated, service_role;
GRANT INSERT ON TABLE public."viagem_evidencia" TO "postgres";
GRANT SELECT ON TABLE public."viagem_evidencia" TO "postgres";
GRANT REFERENCES ON TABLE public."viagem_evidencia" TO "postgres";
GRANT TRIGGER ON TABLE public."viagem_evidencia" TO "postgres";
GRANT MAINTAIN ON TABLE public."viagem_evidencia" TO "postgres";
GRANT INSERT ON TABLE public."viagem_evidencia" TO "service_role";
GRANT SELECT ON TABLE public."viagem_evidencia" TO "service_role";
GRANT REFERENCES ON TABLE public."viagem_evidencia" TO "service_role";
GRANT TRIGGER ON TABLE public."viagem_evidencia" TO "service_role";
GRANT MAINTAIN ON TABLE public."viagem_evidencia" TO "service_role";
GRANT INSERT ON TABLE public."viagem_evidencia" TO "supabase_admin";
GRANT SELECT ON TABLE public."viagem_evidencia" TO "supabase_admin";
GRANT UPDATE ON TABLE public."viagem_evidencia" TO "supabase_admin";
GRANT DELETE ON TABLE public."viagem_evidencia" TO "supabase_admin";
GRANT TRUNCATE ON TABLE public."viagem_evidencia" TO "supabase_admin";
GRANT REFERENCES ON TABLE public."viagem_evidencia" TO "supabase_admin";
GRANT TRIGGER ON TABLE public."viagem_evidencia" TO "supabase_admin";
GRANT MAINTAIN ON TABLE public."viagem_evidencia" TO "supabase_admin";
REVOKE ALL ON SEQUENCE public."abastecimento_id_seq" FROM PUBLIC, postgres, anon, authenticated, service_role;
GRANT SELECT ON SEQUENCE public."abastecimento_id_seq" TO "anon";
GRANT UPDATE ON SEQUENCE public."abastecimento_id_seq" TO "anon";
GRANT USAGE ON SEQUENCE public."abastecimento_id_seq" TO "anon";
GRANT SELECT ON SEQUENCE public."abastecimento_id_seq" TO "authenticated";
GRANT UPDATE ON SEQUENCE public."abastecimento_id_seq" TO "authenticated";
GRANT USAGE ON SEQUENCE public."abastecimento_id_seq" TO "authenticated";
GRANT SELECT ON SEQUENCE public."abastecimento_id_seq" TO "postgres";
GRANT UPDATE ON SEQUENCE public."abastecimento_id_seq" TO "postgres";
GRANT USAGE ON SEQUENCE public."abastecimento_id_seq" TO "postgres";
GRANT SELECT ON SEQUENCE public."abastecimento_id_seq" TO "service_role";
GRANT UPDATE ON SEQUENCE public."abastecimento_id_seq" TO "service_role";
GRANT USAGE ON SEQUENCE public."abastecimento_id_seq" TO "service_role";
REVOKE ALL ON SEQUENCE public."anexo_id_seq" FROM PUBLIC, postgres, anon, authenticated, service_role;
GRANT SELECT ON SEQUENCE public."anexo_id_seq" TO "postgres";
GRANT UPDATE ON SEQUENCE public."anexo_id_seq" TO "postgres";
GRANT USAGE ON SEQUENCE public."anexo_id_seq" TO "postgres";
GRANT SELECT ON SEQUENCE public."anexo_id_seq" TO "service_role";
GRANT UPDATE ON SEQUENCE public."anexo_id_seq" TO "service_role";
GRANT USAGE ON SEQUENCE public."anexo_id_seq" TO "service_role";
GRANT SELECT ON SEQUENCE public."anexo_id_seq" TO "supabase_admin";
GRANT UPDATE ON SEQUENCE public."anexo_id_seq" TO "supabase_admin";
GRANT USAGE ON SEQUENCE public."anexo_id_seq" TO "supabase_admin";
REVOKE ALL ON SEQUENCE public."anotacao_id_seq" FROM PUBLIC, postgres, anon, authenticated, service_role;
GRANT SELECT ON SEQUENCE public."anotacao_id_seq" TO "postgres";
GRANT UPDATE ON SEQUENCE public."anotacao_id_seq" TO "postgres";
GRANT USAGE ON SEQUENCE public."anotacao_id_seq" TO "postgres";
GRANT SELECT ON SEQUENCE public."anotacao_id_seq" TO "service_role";
GRANT UPDATE ON SEQUENCE public."anotacao_id_seq" TO "service_role";
GRANT USAGE ON SEQUENCE public."anotacao_id_seq" TO "service_role";
GRANT SELECT ON SEQUENCE public."anotacao_id_seq" TO "supabase_admin";
GRANT UPDATE ON SEQUENCE public."anotacao_id_seq" TO "supabase_admin";
GRANT USAGE ON SEQUENCE public."anotacao_id_seq" TO "supabase_admin";
REVOKE ALL ON SEQUENCE public."documento_historico_id_seq" FROM PUBLIC, postgres, anon, authenticated, service_role;
GRANT SELECT ON SEQUENCE public."documento_historico_id_seq" TO "postgres";
GRANT UPDATE ON SEQUENCE public."documento_historico_id_seq" TO "postgres";
GRANT USAGE ON SEQUENCE public."documento_historico_id_seq" TO "postgres";
GRANT SELECT ON SEQUENCE public."documento_historico_id_seq" TO "service_role";
GRANT UPDATE ON SEQUENCE public."documento_historico_id_seq" TO "service_role";
GRANT USAGE ON SEQUENCE public."documento_historico_id_seq" TO "service_role";
GRANT SELECT ON SEQUENCE public."documento_historico_id_seq" TO "supabase_admin";
GRANT UPDATE ON SEQUENCE public."documento_historico_id_seq" TO "supabase_admin";
GRANT USAGE ON SEQUENCE public."documento_historico_id_seq" TO "supabase_admin";
REVOKE ALL ON SEQUENCE public."documento_veiculo_id_seq" FROM PUBLIC, postgres, anon, authenticated, service_role;
GRANT SELECT ON SEQUENCE public."documento_veiculo_id_seq" TO "anon";
GRANT UPDATE ON SEQUENCE public."documento_veiculo_id_seq" TO "anon";
GRANT USAGE ON SEQUENCE public."documento_veiculo_id_seq" TO "anon";
GRANT SELECT ON SEQUENCE public."documento_veiculo_id_seq" TO "authenticated";
GRANT UPDATE ON SEQUENCE public."documento_veiculo_id_seq" TO "authenticated";
GRANT USAGE ON SEQUENCE public."documento_veiculo_id_seq" TO "authenticated";
GRANT SELECT ON SEQUENCE public."documento_veiculo_id_seq" TO "postgres";
GRANT UPDATE ON SEQUENCE public."documento_veiculo_id_seq" TO "postgres";
GRANT USAGE ON SEQUENCE public."documento_veiculo_id_seq" TO "postgres";
GRANT SELECT ON SEQUENCE public."documento_veiculo_id_seq" TO "service_role";
GRANT UPDATE ON SEQUENCE public."documento_veiculo_id_seq" TO "service_role";
GRANT USAGE ON SEQUENCE public."documento_veiculo_id_seq" TO "service_role";
REVOKE ALL ON SEQUENCE public."escala_motorista_id_seq" FROM PUBLIC, postgres, anon, authenticated, service_role;
GRANT SELECT ON SEQUENCE public."escala_motorista_id_seq" TO "postgres";
GRANT UPDATE ON SEQUENCE public."escala_motorista_id_seq" TO "postgres";
GRANT USAGE ON SEQUENCE public."escala_motorista_id_seq" TO "postgres";
GRANT SELECT ON SEQUENCE public."escala_motorista_id_seq" TO "service_role";
GRANT UPDATE ON SEQUENCE public."escala_motorista_id_seq" TO "service_role";
GRANT USAGE ON SEQUENCE public."escala_motorista_id_seq" TO "service_role";
GRANT SELECT ON SEQUENCE public."escala_motorista_id_seq" TO "supabase_admin";
GRANT UPDATE ON SEQUENCE public."escala_motorista_id_seq" TO "supabase_admin";
GRANT USAGE ON SEQUENCE public."escala_motorista_id_seq" TO "supabase_admin";
REVOKE ALL ON SEQUENCE public."fornecedor_locacao_id_seq" FROM PUBLIC, postgres, anon, authenticated, service_role;
GRANT USAGE ON SEQUENCE public."fornecedor_locacao_id_seq" TO "postgres";
GRANT SELECT ON SEQUENCE public."fornecedor_locacao_id_seq" TO "supabase_admin";
GRANT UPDATE ON SEQUENCE public."fornecedor_locacao_id_seq" TO "supabase_admin";
GRANT USAGE ON SEQUENCE public."fornecedor_locacao_id_seq" TO "supabase_admin";
REVOKE ALL ON SEQUENCE public."habilitacao_categoria_veiculo_id_seq" FROM PUBLIC, postgres, anon, authenticated, service_role;
GRANT SELECT ON SEQUENCE public."habilitacao_categoria_veiculo_id_seq" TO "postgres";
GRANT UPDATE ON SEQUENCE public."habilitacao_categoria_veiculo_id_seq" TO "postgres";
GRANT USAGE ON SEQUENCE public."habilitacao_categoria_veiculo_id_seq" TO "postgres";
GRANT SELECT ON SEQUENCE public."habilitacao_categoria_veiculo_id_seq" TO "service_role";
GRANT UPDATE ON SEQUENCE public."habilitacao_categoria_veiculo_id_seq" TO "service_role";
GRANT USAGE ON SEQUENCE public."habilitacao_categoria_veiculo_id_seq" TO "service_role";
GRANT SELECT ON SEQUENCE public."habilitacao_categoria_veiculo_id_seq" TO "supabase_admin";
GRANT UPDATE ON SEQUENCE public."habilitacao_categoria_veiculo_id_seq" TO "supabase_admin";
GRANT USAGE ON SEQUENCE public."habilitacao_categoria_veiculo_id_seq" TO "supabase_admin";
REVOKE ALL ON SEQUENCE public."indisponibilidade_motorista_id_seq" FROM PUBLIC, postgres, anon, authenticated, service_role;
GRANT SELECT ON SEQUENCE public."indisponibilidade_motorista_id_seq" TO "postgres";
GRANT UPDATE ON SEQUENCE public."indisponibilidade_motorista_id_seq" TO "postgres";
GRANT USAGE ON SEQUENCE public."indisponibilidade_motorista_id_seq" TO "postgres";
GRANT SELECT ON SEQUENCE public."indisponibilidade_motorista_id_seq" TO "service_role";
GRANT UPDATE ON SEQUENCE public."indisponibilidade_motorista_id_seq" TO "service_role";
GRANT USAGE ON SEQUENCE public."indisponibilidade_motorista_id_seq" TO "service_role";
GRANT SELECT ON SEQUENCE public."indisponibilidade_motorista_id_seq" TO "supabase_admin";
GRANT UPDATE ON SEQUENCE public."indisponibilidade_motorista_id_seq" TO "supabase_admin";
GRANT USAGE ON SEQUENCE public."indisponibilidade_motorista_id_seq" TO "supabase_admin";
REVOKE ALL ON SEQUENCE public."log_atividade_id_seq" FROM PUBLIC, postgres, anon, authenticated, service_role;
GRANT SELECT ON SEQUENCE public."log_atividade_id_seq" TO "anon";
GRANT UPDATE ON SEQUENCE public."log_atividade_id_seq" TO "anon";
GRANT USAGE ON SEQUENCE public."log_atividade_id_seq" TO "anon";
GRANT SELECT ON SEQUENCE public."log_atividade_id_seq" TO "authenticated";
GRANT UPDATE ON SEQUENCE public."log_atividade_id_seq" TO "authenticated";
GRANT USAGE ON SEQUENCE public."log_atividade_id_seq" TO "authenticated";
GRANT SELECT ON SEQUENCE public."log_atividade_id_seq" TO "postgres";
GRANT UPDATE ON SEQUENCE public."log_atividade_id_seq" TO "postgres";
GRANT USAGE ON SEQUENCE public."log_atividade_id_seq" TO "postgres";
GRANT SELECT ON SEQUENCE public."log_atividade_id_seq" TO "service_role";
GRANT UPDATE ON SEQUENCE public."log_atividade_id_seq" TO "service_role";
GRANT USAGE ON SEQUENCE public."log_atividade_id_seq" TO "service_role";
REVOKE ALL ON SEQUENCE public."manutencao_veiculo_historico_id_seq" FROM PUBLIC, postgres, anon, authenticated, service_role;
GRANT USAGE ON SEQUENCE public."manutencao_veiculo_historico_id_seq" TO "postgres";
GRANT SELECT ON SEQUENCE public."manutencao_veiculo_historico_id_seq" TO "supabase_admin";
GRANT UPDATE ON SEQUENCE public."manutencao_veiculo_historico_id_seq" TO "supabase_admin";
GRANT USAGE ON SEQUENCE public."manutencao_veiculo_historico_id_seq" TO "supabase_admin";
REVOKE ALL ON SEQUENCE public."manutencao_veiculo_id_seq" FROM PUBLIC, postgres, anon, authenticated, service_role;
GRANT USAGE ON SEQUENCE public."manutencao_veiculo_id_seq" TO "postgres";
GRANT SELECT ON SEQUENCE public."manutencao_veiculo_id_seq" TO "supabase_admin";
GRANT UPDATE ON SEQUENCE public."manutencao_veiculo_id_seq" TO "supabase_admin";
GRANT USAGE ON SEQUENCE public."manutencao_veiculo_id_seq" TO "supabase_admin";
REVOKE ALL ON SEQUENCE public."motorista_id_seq" FROM PUBLIC, postgres, anon, authenticated, service_role;
GRANT SELECT ON SEQUENCE public."motorista_id_seq" TO "anon";
GRANT UPDATE ON SEQUENCE public."motorista_id_seq" TO "anon";
GRANT USAGE ON SEQUENCE public."motorista_id_seq" TO "anon";
GRANT SELECT ON SEQUENCE public."motorista_id_seq" TO "authenticated";
GRANT UPDATE ON SEQUENCE public."motorista_id_seq" TO "authenticated";
GRANT USAGE ON SEQUENCE public."motorista_id_seq" TO "authenticated";
GRANT SELECT ON SEQUENCE public."motorista_id_seq" TO "postgres";
GRANT UPDATE ON SEQUENCE public."motorista_id_seq" TO "postgres";
GRANT USAGE ON SEQUENCE public."motorista_id_seq" TO "postgres";
GRANT SELECT ON SEQUENCE public."motorista_id_seq" TO "service_role";
GRANT UPDATE ON SEQUENCE public."motorista_id_seq" TO "service_role";
GRANT USAGE ON SEQUENCE public."motorista_id_seq" TO "service_role";
REVOKE ALL ON SEQUENCE public."motorista_transicao_profissional_id_seq" FROM PUBLIC, postgres, anon, authenticated, service_role;
GRANT SELECT ON SEQUENCE public."motorista_transicao_profissional_id_seq" TO "postgres";
GRANT UPDATE ON SEQUENCE public."motorista_transicao_profissional_id_seq" TO "postgres";
GRANT USAGE ON SEQUENCE public."motorista_transicao_profissional_id_seq" TO "postgres";
GRANT SELECT ON SEQUENCE public."motorista_transicao_profissional_id_seq" TO "service_role";
GRANT UPDATE ON SEQUENCE public."motorista_transicao_profissional_id_seq" TO "service_role";
GRANT USAGE ON SEQUENCE public."motorista_transicao_profissional_id_seq" TO "service_role";
GRANT SELECT ON SEQUENCE public."motorista_transicao_profissional_id_seq" TO "supabase_admin";
GRANT UPDATE ON SEQUENCE public."motorista_transicao_profissional_id_seq" TO "supabase_admin";
GRANT USAGE ON SEQUENCE public."motorista_transicao_profissional_id_seq" TO "supabase_admin";
REVOKE ALL ON SEQUENCE public."multa_recebida_id_seq" FROM PUBLIC, postgres, anon, authenticated, service_role;
GRANT SELECT ON SEQUENCE public."multa_recebida_id_seq" TO "postgres";
GRANT UPDATE ON SEQUENCE public."multa_recebida_id_seq" TO "postgres";
GRANT USAGE ON SEQUENCE public."multa_recebida_id_seq" TO "postgres";
GRANT SELECT ON SEQUENCE public."multa_recebida_id_seq" TO "supabase_admin";
GRANT UPDATE ON SEQUENCE public."multa_recebida_id_seq" TO "supabase_admin";
GRANT USAGE ON SEQUENCE public."multa_recebida_id_seq" TO "supabase_admin";
REVOKE ALL ON SEQUENCE public."notificacao_id_seq" FROM PUBLIC, postgres, anon, authenticated, service_role;
GRANT SELECT ON SEQUENCE public."notificacao_id_seq" TO "postgres";
GRANT UPDATE ON SEQUENCE public."notificacao_id_seq" TO "postgres";
GRANT USAGE ON SEQUENCE public."notificacao_id_seq" TO "postgres";
GRANT SELECT ON SEQUENCE public."notificacao_id_seq" TO "service_role";
GRANT UPDATE ON SEQUENCE public."notificacao_id_seq" TO "service_role";
GRANT USAGE ON SEQUENCE public."notificacao_id_seq" TO "service_role";
GRANT SELECT ON SEQUENCE public."notificacao_id_seq" TO "supabase_admin";
GRANT UPDATE ON SEQUENCE public."notificacao_id_seq" TO "supabase_admin";
GRANT USAGE ON SEQUENCE public."notificacao_id_seq" TO "supabase_admin";
REVOKE ALL ON SEQUENCE public."ordem_coleta_id_seq" FROM PUBLIC, postgres, anon, authenticated, service_role;
GRANT SELECT ON SEQUENCE public."ordem_coleta_id_seq" TO "anon";
GRANT UPDATE ON SEQUENCE public."ordem_coleta_id_seq" TO "anon";
GRANT USAGE ON SEQUENCE public."ordem_coleta_id_seq" TO "anon";
GRANT SELECT ON SEQUENCE public."ordem_coleta_id_seq" TO "authenticated";
GRANT UPDATE ON SEQUENCE public."ordem_coleta_id_seq" TO "authenticated";
GRANT USAGE ON SEQUENCE public."ordem_coleta_id_seq" TO "authenticated";
GRANT SELECT ON SEQUENCE public."ordem_coleta_id_seq" TO "postgres";
GRANT UPDATE ON SEQUENCE public."ordem_coleta_id_seq" TO "postgres";
GRANT USAGE ON SEQUENCE public."ordem_coleta_id_seq" TO "postgres";
GRANT SELECT ON SEQUENCE public."ordem_coleta_id_seq" TO "service_role";
GRANT UPDATE ON SEQUENCE public."ordem_coleta_id_seq" TO "service_role";
GRANT USAGE ON SEQUENCE public."ordem_coleta_id_seq" TO "service_role";
REVOKE ALL ON SEQUENCE public."solicitacao_obito_id_seq" FROM PUBLIC, postgres, anon, authenticated, service_role;
GRANT SELECT ON SEQUENCE public."solicitacao_obito_id_seq" TO "anon";
GRANT UPDATE ON SEQUENCE public."solicitacao_obito_id_seq" TO "anon";
GRANT USAGE ON SEQUENCE public."solicitacao_obito_id_seq" TO "anon";
GRANT SELECT ON SEQUENCE public."solicitacao_obito_id_seq" TO "authenticated";
GRANT UPDATE ON SEQUENCE public."solicitacao_obito_id_seq" TO "authenticated";
GRANT USAGE ON SEQUENCE public."solicitacao_obito_id_seq" TO "authenticated";
GRANT SELECT ON SEQUENCE public."solicitacao_obito_id_seq" TO "postgres";
GRANT UPDATE ON SEQUENCE public."solicitacao_obito_id_seq" TO "postgres";
GRANT USAGE ON SEQUENCE public."solicitacao_obito_id_seq" TO "postgres";
GRANT SELECT ON SEQUENCE public."solicitacao_obito_id_seq" TO "service_role";
GRANT UPDATE ON SEQUENCE public."solicitacao_obito_id_seq" TO "service_role";
GRANT USAGE ON SEQUENCE public."solicitacao_obito_id_seq" TO "service_role";
REVOKE ALL ON SEQUENCE public."solicitacao_viagem_id_seq" FROM PUBLIC, postgres, anon, authenticated, service_role;
GRANT SELECT ON SEQUENCE public."solicitacao_viagem_id_seq" TO "anon";
GRANT UPDATE ON SEQUENCE public."solicitacao_viagem_id_seq" TO "anon";
GRANT USAGE ON SEQUENCE public."solicitacao_viagem_id_seq" TO "anon";
GRANT SELECT ON SEQUENCE public."solicitacao_viagem_id_seq" TO "authenticated";
GRANT UPDATE ON SEQUENCE public."solicitacao_viagem_id_seq" TO "authenticated";
GRANT USAGE ON SEQUENCE public."solicitacao_viagem_id_seq" TO "authenticated";
GRANT SELECT ON SEQUENCE public."solicitacao_viagem_id_seq" TO "postgres";
GRANT UPDATE ON SEQUENCE public."solicitacao_viagem_id_seq" TO "postgres";
GRANT USAGE ON SEQUENCE public."solicitacao_viagem_id_seq" TO "postgres";
GRANT SELECT ON SEQUENCE public."solicitacao_viagem_id_seq" TO "service_role";
GRANT UPDATE ON SEQUENCE public."solicitacao_viagem_id_seq" TO "service_role";
GRANT USAGE ON SEQUENCE public."solicitacao_viagem_id_seq" TO "service_role";
REVOKE ALL ON SEQUENCE public."usuario_id_seq" FROM PUBLIC, postgres, anon, authenticated, service_role;
GRANT SELECT ON SEQUENCE public."usuario_id_seq" TO "anon";
GRANT UPDATE ON SEQUENCE public."usuario_id_seq" TO "anon";
GRANT USAGE ON SEQUENCE public."usuario_id_seq" TO "anon";
GRANT SELECT ON SEQUENCE public."usuario_id_seq" TO "authenticated";
GRANT UPDATE ON SEQUENCE public."usuario_id_seq" TO "authenticated";
GRANT USAGE ON SEQUENCE public."usuario_id_seq" TO "authenticated";
GRANT SELECT ON SEQUENCE public."usuario_id_seq" TO "postgres";
GRANT UPDATE ON SEQUENCE public."usuario_id_seq" TO "postgres";
GRANT USAGE ON SEQUENCE public."usuario_id_seq" TO "postgres";
GRANT SELECT ON SEQUENCE public."usuario_id_seq" TO "service_role";
GRANT UPDATE ON SEQUENCE public."usuario_id_seq" TO "service_role";
GRANT USAGE ON SEQUENCE public."usuario_id_seq" TO "service_role";
REVOKE ALL ON SEQUENCE public."veiculo_id_seq" FROM PUBLIC, postgres, anon, authenticated, service_role;
GRANT SELECT ON SEQUENCE public."veiculo_id_seq" TO "anon";
GRANT UPDATE ON SEQUENCE public."veiculo_id_seq" TO "anon";
GRANT USAGE ON SEQUENCE public."veiculo_id_seq" TO "anon";
GRANT SELECT ON SEQUENCE public."veiculo_id_seq" TO "authenticated";
GRANT UPDATE ON SEQUENCE public."veiculo_id_seq" TO "authenticated";
GRANT USAGE ON SEQUENCE public."veiculo_id_seq" TO "authenticated";
GRANT SELECT ON SEQUENCE public."veiculo_id_seq" TO "postgres";
GRANT UPDATE ON SEQUENCE public."veiculo_id_seq" TO "postgres";
GRANT USAGE ON SEQUENCE public."veiculo_id_seq" TO "postgres";
GRANT SELECT ON SEQUENCE public."veiculo_id_seq" TO "service_role";
GRANT UPDATE ON SEQUENCE public."veiculo_id_seq" TO "service_role";
GRANT USAGE ON SEQUENCE public."veiculo_id_seq" TO "service_role";
REVOKE ALL ON SEQUENCE public."viagem_correcao_id_seq" FROM PUBLIC, postgres, anon, authenticated, service_role;
GRANT SELECT ON SEQUENCE public."viagem_correcao_id_seq" TO "postgres";
GRANT UPDATE ON SEQUENCE public."viagem_correcao_id_seq" TO "postgres";
GRANT USAGE ON SEQUENCE public."viagem_correcao_id_seq" TO "postgres";
GRANT SELECT ON SEQUENCE public."viagem_correcao_id_seq" TO "service_role";
GRANT UPDATE ON SEQUENCE public."viagem_correcao_id_seq" TO "service_role";
GRANT USAGE ON SEQUENCE public."viagem_correcao_id_seq" TO "service_role";
GRANT SELECT ON SEQUENCE public."viagem_correcao_id_seq" TO "supabase_admin";
GRANT UPDATE ON SEQUENCE public."viagem_correcao_id_seq" TO "supabase_admin";
GRANT USAGE ON SEQUENCE public."viagem_correcao_id_seq" TO "supabase_admin";
REVOKE ALL ON SEQUENCE public."viagem_evidencia_id_seq" FROM PUBLIC, postgres, anon, authenticated, service_role;
GRANT SELECT ON SEQUENCE public."viagem_evidencia_id_seq" TO "postgres";
GRANT UPDATE ON SEQUENCE public."viagem_evidencia_id_seq" TO "postgres";
GRANT USAGE ON SEQUENCE public."viagem_evidencia_id_seq" TO "postgres";
GRANT SELECT ON SEQUENCE public."viagem_evidencia_id_seq" TO "service_role";
GRANT UPDATE ON SEQUENCE public."viagem_evidencia_id_seq" TO "service_role";
GRANT USAGE ON SEQUENCE public."viagem_evidencia_id_seq" TO "service_role";
GRANT SELECT ON SEQUENCE public."viagem_evidencia_id_seq" TO "supabase_admin";
GRANT UPDATE ON SEQUENCE public."viagem_evidencia_id_seq" TO "supabase_admin";
GRANT USAGE ON SEQUENCE public."viagem_evidencia_id_seq" TO "supabase_admin";
REVOKE ALL ON SEQUENCE public."viagem_id_seq" FROM PUBLIC, postgres, anon, authenticated, service_role;
GRANT SELECT ON SEQUENCE public."viagem_id_seq" TO "anon";
GRANT UPDATE ON SEQUENCE public."viagem_id_seq" TO "anon";
GRANT USAGE ON SEQUENCE public."viagem_id_seq" TO "anon";
GRANT SELECT ON SEQUENCE public."viagem_id_seq" TO "authenticated";
GRANT UPDATE ON SEQUENCE public."viagem_id_seq" TO "authenticated";
GRANT USAGE ON SEQUENCE public."viagem_id_seq" TO "authenticated";
GRANT SELECT ON SEQUENCE public."viagem_id_seq" TO "postgres";
GRANT UPDATE ON SEQUENCE public."viagem_id_seq" TO "postgres";
GRANT USAGE ON SEQUENCE public."viagem_id_seq" TO "postgres";
GRANT SELECT ON SEQUENCE public."viagem_id_seq" TO "service_role";
GRANT UPDATE ON SEQUENCE public."viagem_id_seq" TO "service_role";
GRANT USAGE ON SEQUENCE public."viagem_id_seq" TO "service_role";
ALTER SCHEMA public OWNER TO "pg_database_owner";
REVOKE ALL ON SCHEMA public FROM PUBLIC, postgres, anon, authenticated, service_role, pg_database_owner;
GRANT USAGE ON SCHEMA public TO PUBLIC;
GRANT USAGE ON SCHEMA public TO "anon";
GRANT USAGE ON SCHEMA public TO "authenticated";
GRANT USAGE ON SCHEMA public TO "pg_database_owner";
GRANT CREATE ON SCHEMA public TO "pg_database_owner";
GRANT USAGE ON SCHEMA public TO "postgres";
GRANT USAGE ON SCHEMA public TO "service_role";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA public REVOKE ALL ON FUNCTIONS FROM PUBLIC, postgres, anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA public GRANT EXECUTE ON FUNCTIONS TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA public GRANT EXECUTE ON FUNCTIONS TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA public GRANT EXECUTE ON FUNCTIONS TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA public GRANT EXECUTE ON FUNCTIONS TO "service_role";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA public REVOKE ALL ON TABLES FROM PUBLIC, postgres, anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA public GRANT INSERT ON TABLES TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA public GRANT SELECT ON TABLES TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA public GRANT UPDATE ON TABLES TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA public GRANT DELETE ON TABLES TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA public GRANT TRUNCATE ON TABLES TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA public GRANT REFERENCES ON TABLES TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA public GRANT TRIGGER ON TABLES TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA public GRANT MAINTAIN ON TABLES TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA public GRANT INSERT ON TABLES TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA public GRANT SELECT ON TABLES TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA public GRANT UPDATE ON TABLES TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA public GRANT DELETE ON TABLES TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA public GRANT TRUNCATE ON TABLES TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA public GRANT REFERENCES ON TABLES TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA public GRANT TRIGGER ON TABLES TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA public GRANT MAINTAIN ON TABLES TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA public GRANT INSERT ON TABLES TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA public GRANT SELECT ON TABLES TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA public GRANT UPDATE ON TABLES TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA public GRANT DELETE ON TABLES TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA public GRANT TRUNCATE ON TABLES TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA public GRANT REFERENCES ON TABLES TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA public GRANT TRIGGER ON TABLES TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA public GRANT MAINTAIN ON TABLES TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA public GRANT INSERT ON TABLES TO "service_role";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA public GRANT SELECT ON TABLES TO "service_role";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA public GRANT UPDATE ON TABLES TO "service_role";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA public GRANT DELETE ON TABLES TO "service_role";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA public GRANT TRUNCATE ON TABLES TO "service_role";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA public GRANT REFERENCES ON TABLES TO "service_role";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA public GRANT TRIGGER ON TABLES TO "service_role";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA public GRANT MAINTAIN ON TABLES TO "service_role";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA public REVOKE ALL ON SEQUENCES FROM PUBLIC, postgres, anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA public GRANT SELECT ON SEQUENCES TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA public GRANT UPDATE ON SEQUENCES TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA public GRANT USAGE ON SEQUENCES TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA public GRANT SELECT ON SEQUENCES TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA public GRANT UPDATE ON SEQUENCES TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA public GRANT USAGE ON SEQUENCES TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA public GRANT SELECT ON SEQUENCES TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA public GRANT UPDATE ON SEQUENCES TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA public GRANT USAGE ON SEQUENCES TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA public GRANT SELECT ON SEQUENCES TO "service_role";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA public GRANT UPDATE ON SEQUENCES TO "service_role";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA public GRANT USAGE ON SEQUENCES TO "service_role";
ALTER DEFAULT PRIVILEGES FOR ROLE "supabase_admin" IN SCHEMA public REVOKE ALL ON FUNCTIONS FROM PUBLIC, postgres, anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES FOR ROLE "supabase_admin" IN SCHEMA public GRANT EXECUTE ON FUNCTIONS TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "supabase_admin" IN SCHEMA public GRANT EXECUTE ON FUNCTIONS TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "supabase_admin" IN SCHEMA public GRANT EXECUTE ON FUNCTIONS TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "supabase_admin" IN SCHEMA public GRANT EXECUTE ON FUNCTIONS TO "service_role";
ALTER DEFAULT PRIVILEGES FOR ROLE "supabase_admin" IN SCHEMA public REVOKE ALL ON TABLES FROM PUBLIC, postgres, anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES FOR ROLE "supabase_admin" IN SCHEMA public GRANT INSERT ON TABLES TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "supabase_admin" IN SCHEMA public GRANT SELECT ON TABLES TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "supabase_admin" IN SCHEMA public GRANT UPDATE ON TABLES TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "supabase_admin" IN SCHEMA public GRANT DELETE ON TABLES TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "supabase_admin" IN SCHEMA public GRANT TRUNCATE ON TABLES TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "supabase_admin" IN SCHEMA public GRANT REFERENCES ON TABLES TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "supabase_admin" IN SCHEMA public GRANT TRIGGER ON TABLES TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "supabase_admin" IN SCHEMA public GRANT MAINTAIN ON TABLES TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "supabase_admin" IN SCHEMA public GRANT INSERT ON TABLES TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "supabase_admin" IN SCHEMA public GRANT SELECT ON TABLES TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "supabase_admin" IN SCHEMA public GRANT UPDATE ON TABLES TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "supabase_admin" IN SCHEMA public GRANT DELETE ON TABLES TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "supabase_admin" IN SCHEMA public GRANT TRUNCATE ON TABLES TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "supabase_admin" IN SCHEMA public GRANT REFERENCES ON TABLES TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "supabase_admin" IN SCHEMA public GRANT TRIGGER ON TABLES TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "supabase_admin" IN SCHEMA public GRANT MAINTAIN ON TABLES TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "supabase_admin" IN SCHEMA public GRANT INSERT ON TABLES TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "supabase_admin" IN SCHEMA public GRANT SELECT ON TABLES TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "supabase_admin" IN SCHEMA public GRANT UPDATE ON TABLES TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "supabase_admin" IN SCHEMA public GRANT DELETE ON TABLES TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "supabase_admin" IN SCHEMA public GRANT TRUNCATE ON TABLES TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "supabase_admin" IN SCHEMA public GRANT REFERENCES ON TABLES TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "supabase_admin" IN SCHEMA public GRANT TRIGGER ON TABLES TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "supabase_admin" IN SCHEMA public GRANT MAINTAIN ON TABLES TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "supabase_admin" IN SCHEMA public GRANT INSERT ON TABLES TO "service_role";
ALTER DEFAULT PRIVILEGES FOR ROLE "supabase_admin" IN SCHEMA public GRANT SELECT ON TABLES TO "service_role";
ALTER DEFAULT PRIVILEGES FOR ROLE "supabase_admin" IN SCHEMA public GRANT UPDATE ON TABLES TO "service_role";
ALTER DEFAULT PRIVILEGES FOR ROLE "supabase_admin" IN SCHEMA public GRANT DELETE ON TABLES TO "service_role";
ALTER DEFAULT PRIVILEGES FOR ROLE "supabase_admin" IN SCHEMA public GRANT TRUNCATE ON TABLES TO "service_role";
ALTER DEFAULT PRIVILEGES FOR ROLE "supabase_admin" IN SCHEMA public GRANT REFERENCES ON TABLES TO "service_role";
ALTER DEFAULT PRIVILEGES FOR ROLE "supabase_admin" IN SCHEMA public GRANT TRIGGER ON TABLES TO "service_role";
ALTER DEFAULT PRIVILEGES FOR ROLE "supabase_admin" IN SCHEMA public GRANT MAINTAIN ON TABLES TO "service_role";
ALTER DEFAULT PRIVILEGES FOR ROLE "supabase_admin" IN SCHEMA public REVOKE ALL ON SEQUENCES FROM PUBLIC, postgres, anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES FOR ROLE "supabase_admin" IN SCHEMA public GRANT SELECT ON SEQUENCES TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "supabase_admin" IN SCHEMA public GRANT UPDATE ON SEQUENCES TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "supabase_admin" IN SCHEMA public GRANT USAGE ON SEQUENCES TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "supabase_admin" IN SCHEMA public GRANT SELECT ON SEQUENCES TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "supabase_admin" IN SCHEMA public GRANT UPDATE ON SEQUENCES TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "supabase_admin" IN SCHEMA public GRANT USAGE ON SEQUENCES TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "supabase_admin" IN SCHEMA public GRANT SELECT ON SEQUENCES TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "supabase_admin" IN SCHEMA public GRANT UPDATE ON SEQUENCES TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "supabase_admin" IN SCHEMA public GRANT USAGE ON SEQUENCES TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "supabase_admin" IN SCHEMA public GRANT SELECT ON SEQUENCES TO "service_role";
ALTER DEFAULT PRIVILEGES FOR ROLE "supabase_admin" IN SCHEMA public GRANT UPDATE ON SEQUENCES TO "service_role";
ALTER DEFAULT PRIVILEGES FOR ROLE "supabase_admin" IN SCHEMA public GRANT USAGE ON SEQUENCES TO "service_role";
