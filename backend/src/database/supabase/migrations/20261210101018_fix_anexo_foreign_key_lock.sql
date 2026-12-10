BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '60s';

-- A versão 20261210101018 já está no histórico do Supabase compartilhado.
-- O harness tem outro proprietário e já consegue validar as chaves estrangeiras.
DO $migration$
DECLARE
  proprietario name;
  rls_ativo boolean;
BEGIN
  SELECT pg_catalog.pg_get_userbyid(relowner), relrowsecurity
  INTO STRICT proprietario, rls_ativo
  FROM pg_catalog.pg_class
  WHERE oid = 'public.anexo'::regclass;

  IF NOT rls_ativo THEN
    RAISE EXCEPTION 'RLS de public.anexo deve estar ativo antes do hotfix.';
  END IF;

  IF proprietario <> 'postgres'
     AND pg_catalog.has_any_column_privilege(proprietario, 'public.anexo', 'UPDATE') THEN
    RETURN;
  END IF;

  IF proprietario <> 'postgres'
     OR pg_catalog.has_any_column_privilege('postgres', 'public.anexo', 'UPDATE')
     OR pg_catalog.has_table_privilege('postgres', 'public.anexo', 'DELETE,TRUNCATE') THEN
    RAISE EXCEPTION 'O estado de public.anexo mudou. Revise o owner, o RLS e os privilégios antes de aplicar.';
  END IF;

  CREATE FUNCTION public.anexo_bloquear_edicao()
  RETURNS trigger
  LANGUAGE plpgsql
  SECURITY INVOKER
  SET search_path = pg_catalog
  AS $function$
  BEGIN
    RAISE EXCEPTION USING
      ERRCODE = '42501',
      MESSAGE = 'public.anexo aceita inclusão, mas não permite UPDATE';
  END;
  $function$;

  CREATE TRIGGER anexo_bloquear_edicao
  BEFORE UPDATE ON public.anexo
  FOR EACH STATEMENT
  EXECUTE FUNCTION public.anexo_bloquear_edicao();

  REVOKE ALL ON FUNCTION public.anexo_bloquear_edicao()
  FROM PUBLIC, anon, authenticated, service_role;

  -- O PostgreSQL exige UPDATE em pelo menos uma coluna para o FOR KEY SHARE.
  GRANT UPDATE (id) ON TABLE public.anexo TO postgres;
END;
$migration$;

COMMIT;
