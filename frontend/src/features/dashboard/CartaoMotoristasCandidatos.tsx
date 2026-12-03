import { Link } from '../../app/routes/router';
import { ROTAS } from '../../app/routes/rotas';
import type { ApiSchemas } from '../../shared/api/generated/schema';

type DisponibilidadeMotoristas = Extract<
  ApiSchemas['DashboardConsolidado']['data'], { visao: 'GESTAO' }
>['disponibilidadeMotoristas'];

/** Mostra o total informativo de candidatos no período e abre o cadastro de motoristas. */
export function CartaoMotoristasCandidatos({ candidatos, motivo }: DisponibilidadeMotoristas) {
  return (
    <article className="card-kpi">
      <span>{candidatos === 1 ? 'Candidato provisório' : 'Candidatos provisórios'}</span>
      <strong>{candidatos}</strong>
      <small>
        {motivo === 'SEM_ESCALA_E_MATRIZ_CNH' && 'A escala não está confirmada para todos os candidatos no período. '}
        A aptidão por veículo depende da matriz de CNH.
      </small>
      <Link para={ROTAS.motoristasGestor}>Consultar motoristas →</Link>
    </article>
  );
}
