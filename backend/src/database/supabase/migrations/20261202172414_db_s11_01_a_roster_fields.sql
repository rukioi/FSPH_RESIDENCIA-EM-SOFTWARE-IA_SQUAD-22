-- SCRUM-276: preserva as classificações da planilha sem sobrecarregar estado de disponibilidade.
ALTER TABLE public.motorista
  ADD COLUMN IF NOT EXISTS grupo_operacional text;

ALTER TABLE public.motorista
  DROP CONSTRAINT IF EXISTS motorista_grupo_operacional_check;

ALTER TABLE public.motorista
  ADD CONSTRAINT motorista_grupo_operacional_check
  CHECK (
    grupo_operacional IS NULL
    OR grupo_operacional IN ('SVO', 'ADMINISTRATIVO', 'AMBOS')
  );

ALTER TABLE public.veiculo
  ADD COLUMN IF NOT EXISTS ativo boolean;

ALTER TABLE public.veiculo
  ALTER COLUMN marca DROP NOT NULL;

ALTER TABLE public.veiculo
  ALTER COLUMN ano DROP NOT NULL;
