BEGIN;

LOCK TABLE public.veiculo IN ACCESS EXCLUSIVE MODE;
LOCK TABLE public.fornecedor_locacao IN ACCESS EXCLUSIVE MODE;

DO $$
BEGIN
  IF EXISTS (SELECT FROM public.fornecedor_locacao)
    OR EXISTS (SELECT FROM public.veiculo WHERE fornecedor_locacao_id IS NOT NULL) THEN
    RAISE EXCEPTION 'Retorno recusado: há fornecedores ou veículos vinculados.';
  END IF;
END $$;

ALTER TABLE public.veiculo
  DROP CONSTRAINT veiculo_fornecedor_locacao_vinculo_check,
  DROP CONSTRAINT veiculo_fornecedor_locacao_fk,
  DROP COLUMN fornecedor_locacao_id;

DROP TABLE public.fornecedor_locacao;

COMMIT;
