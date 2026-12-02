-- SCRUM-276: armazena a capacidade de tanque informada pela planilha.
ALTER TABLE public.veiculo
  ADD COLUMN IF NOT EXISTS capacidade_tanque numeric;

ALTER TABLE public.veiculo
  DROP CONSTRAINT IF EXISTS veiculo_capacidade_tanque_check;

ALTER TABLE public.veiculo
  ADD CONSTRAINT veiculo_capacidade_tanque_check
  CHECK (capacidade_tanque IS NULL OR capacidade_tanque > 0);
