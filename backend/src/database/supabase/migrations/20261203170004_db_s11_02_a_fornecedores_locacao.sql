BEGIN;

CREATE TABLE public.fornecedor_locacao (
  id bigserial PRIMARY KEY,
  razao_social varchar(255) NOT NULL,
  nome_fantasia varchar(255) NOT NULL,
  cnpj varchar(14) NOT NULL,
  telefone varchar(32) NOT NULL,
  email varchar(254) NOT NULL,
  endereco varchar(500) NOT NULL,
  ativo boolean NOT NULL DEFAULT true,
  criado_em timestamptz NOT NULL DEFAULT now(),
  atualizado_em timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT fornecedor_locacao_cnpj_key UNIQUE (cnpj),
  CONSTRAINT fornecedor_locacao_cnpj_formato_check CHECK (cnpj ~ '^[A-Z0-9]{12}[0-9]{2}$'),
  CONSTRAINT fornecedor_locacao_campos_preenchidos_check CHECK (
    razao_social ~ '[^[:space:]]' AND nome_fantasia ~ '[^[:space:]]'
    AND telefone ~ '[^[:space:]]' AND email ~ '[^[:space:]]' AND endereco ~ '[^[:space:]]'
  )
);

ALTER TABLE public.fornecedor_locacao ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.fornecedor_locacao FROM PUBLIC, anon, authenticated, postgres, service_role;
REVOKE ALL ON SEQUENCE public.fornecedor_locacao_id_seq FROM PUBLIC, anon, authenticated, postgres, service_role;
GRANT SELECT, INSERT, UPDATE ON TABLE public.fornecedor_locacao TO postgres;
GRANT USAGE ON SEQUENCE public.fornecedor_locacao_id_seq TO postgres;

ALTER TABLE public.veiculo
  ADD COLUMN fornecedor_locacao_id bigint,
  ADD CONSTRAINT veiculo_fornecedor_locacao_fk
    FOREIGN KEY (fornecedor_locacao_id) REFERENCES public.fornecedor_locacao(id) ON DELETE RESTRICT,
  ADD CONSTRAINT veiculo_fornecedor_locacao_vinculo_check
    CHECK (fornecedor_locacao_id IS NULL OR vinculo = 'LOCADO');

CREATE INDEX veiculo_fornecedor_locacao_idx ON public.veiculo (fornecedor_locacao_id)
  WHERE fornecedor_locacao_id IS NOT NULL;

COMMIT;
