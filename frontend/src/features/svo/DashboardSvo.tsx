import { AguardandoDespacho } from './AguardandoDespacho'
import { OrdensColetaRecentes, type ConsultaRecentes } from './OrdensColetaRecentes'
import { ResumoDashboardSvo } from './ResumoDashboardSvo'
import type { FilasOperacionaisSvo } from '../../shared/types/svo'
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
    <section className="svo-dashboard">
      <ResumoDashboardSvo
        novaSolicitacao={() => navegar(ROTAS.svoNovaSolicitacao)}
      >
        {filas.error && <p role="alert">{filas.error}</p>}

        {filas.error && (
          <button
            type="button"
            className="svo-dashboard__tentar-novamente"
            onClick={onTentarNovamente}
          >
            Tentar novamente
          </button>
        )}

        <div className="svo-dashboard__paineis">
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