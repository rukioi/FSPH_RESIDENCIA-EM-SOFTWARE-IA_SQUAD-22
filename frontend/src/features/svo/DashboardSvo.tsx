import { AguardandoDespacho } from './AguardandoDespacho'
import { OrdensColetaRecentes, type ConsultaRecentes } from './OrdensColetaRecentes'
import { ResumoDashboardSvo } from './ResumoDashboardSvo'
import type { FilasOperacionaisSvo } from '../../shared/types/svo'
import '../dashboard/Widgets.css'
import '../../pages/gerente/DashboardGestor.css'
import './DashboardSvo.css'
import { navegar } from '../../app/routes/router'
import { ROTAS, rotaDespachoSvo } from '../../app/routes/rotas'

type DashboardSvoProps = {
  filas: { data: FilasOperacionaisSvo | null; loading: boolean; error: string }
  recentes: ConsultaRecentes
  onTentarNovamente: () => void
}

/** Apresenta os indicadores oficiais do SVO e as ordens recentes. */
export function DashboardSvo({
  filas,
  recentes,
  onTentarNovamente,
}: DashboardSvoProps) {
  const filasAtuais = !filas.loading && !filas.error ? filas.data : null

  return (
    <section className="gestor-dashboard svo-dashboard">
      <ResumoDashboardSvo
        novaSolicitacao={() => navegar(ROTAS.svoNovaSolicitacao)}
      >
        {filas.error && <p role="alert">{filas.error}</p>}

        {filas.error && (
          <button
            type="button"
            className="dashboard-atualizar"
            onClick={onTentarNovamente}
          >
            Tentar novamente
          </button>
        )}

        <div className="dashboard-modulos svo-dashboard__grade">
          <AguardandoDespacho
            fila={filasAtuais?.aguardandoDespacho ?? null}
            carregando={filas.loading}
            onPrepararDespacho={ordem => navegar(rotaDespachoSvo(ordem.id))}
          />
          <OrdensColetaRecentes {...recentes} />
        </div>
      </ResumoDashboardSvo>
    </section>
  )
}