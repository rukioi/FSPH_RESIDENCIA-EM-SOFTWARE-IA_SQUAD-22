import { DashboardSvo } from './DashboardSvo';
import { consultarFilasSvo, consultarOrdensSvo } from '../../shared/services/svo.service';
import { useRemoteData } from '../../shared/api/useRemoteData';

const carregarRecentes = (signal: AbortSignal) => consultarOrdensSvo({ page: 1 }, signal);

/** Consulta a fila oficial; o despacho acontece na página "Preparar despacho". */
export function Svo() {
  const filas = useRemoteData(consultarFilasSvo, null);
  const recentes = useRemoteData(carregarRecentes, null);
  const recursos = useRemoteData(consultarRecursosDisponiveisSvo, null);

  return (
    <DashboardSvo
      filas={filas}
      recentes={recentes}
      onTentarNovamente={() => { filas.retry(); recentes.retry(); }}
    />
  );
}

