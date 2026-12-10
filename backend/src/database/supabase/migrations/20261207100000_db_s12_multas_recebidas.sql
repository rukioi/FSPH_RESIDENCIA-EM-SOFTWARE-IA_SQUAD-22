BEGIN;

SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '60s';

CREATE TABLE public.multa_recebida (
  id bigserial PRIMARY KEY,
  veiculo_id bigint NOT NULL REFERENCES public.veiculo(id) ON DELETE RESTRICT,
  auto_infracao varchar(100) NOT NULL,
  data_recebimento date NOT NULL,
  data_infracao date NOT NULL,
  descricao varchar(1000) NOT NULL,
  valor numeric(12,2) NOT NULL,
  data_vencimento date,
  arquivo_nome varchar(255),
  arquivo_tipo varchar(32),
  arquivo_dados bytea,
  autor_id bigint NOT NULL REFERENCES public.usuario(id),
  criado_em timestamptz NOT NULL DEFAULT clock_timestamp(),
  CONSTRAINT multa_recebida_auto_check CHECK (btrim(auto_infracao) <> ''),
  CONSTRAINT multa_recebida_descricao_check CHECK (btrim(descricao) <> ''),
  CONSTRAINT multa_recebida_valor_check CHECK (valor > 0),
  CONSTRAINT multa_recebida_datas_check CHECK (
    data_infracao <= data_recebimento
    AND (data_vencimento IS NULL OR data_vencimento >= data_recebimento)
  ),
  CONSTRAINT multa_recebida_arquivo_check CHECK (
    (arquivo_nome IS NULL AND arquivo_tipo IS NULL AND arquivo_dados IS NULL)
    OR (arquivo_nome IS NOT NULL AND arquivo_tipo IS NOT NULL AND arquivo_dados IS NOT NULL
      AND char_length(btrim(arquivo_nome)) BETWEEN 1 AND 255
      AND arquivo_nome !~ '[[:cntrl:]/]' AND position(chr(92) in arquivo_nome) = 0
      AND arquivo_tipo IN ('application/pdf', 'image/jpeg', 'image/png')
      AND octet_length(arquivo_dados) BETWEEN 1 AND 5242880
      AND ((arquivo_tipo = 'application/pdf' AND substring(arquivo_dados FROM 1 FOR 5) = decode('255044462d', 'hex'))
        OR (arquivo_tipo = 'image/jpeg' AND substring(arquivo_dados FROM 1 FOR 3) = decode('ffd8ff', 'hex'))
        OR (arquivo_tipo = 'image/png' AND substring(arquivo_dados FROM 1 FOR 8) = decode('89504e470d0a1a0a', 'hex')))
  ))
);

CREATE INDEX multa_recebida_recebimento_idx
  ON public.multa_recebida (data_recebimento DESC, id DESC);
CREATE INDEX multa_recebida_veiculo_idx
  ON public.multa_recebida (veiculo_id, data_recebimento DESC, id DESC);

ALTER TABLE public.multa_recebida ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.multa_recebida FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON SEQUENCE public.multa_recebida_id_seq FROM PUBLIC, anon, authenticated, service_role;
GRANT SELECT, INSERT ON TABLE public.multa_recebida TO postgres;
GRANT USAGE ON SEQUENCE public.multa_recebida_id_seq TO postgres;

COMMIT;
