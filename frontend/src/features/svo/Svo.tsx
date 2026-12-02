import { DashboardSvo } from './DashboardSvo';
import {
  consultarFilasSvo,
  consultarOrdensSvo,
  consultarRecursosDisponiveisSvo,
  despacharOrdemSvo,
} from '../../shared/services/svo.service';
import { useRemoteData } from '../../shared/api/useRemoteData';
import { ApiError } from '../../shared/api/errors';

const carregarRecentes = (signal: AbortSignal) => consultarOrdensSvo({ page: 1 }, signal);

/** Consulta a fila oficial e revalida ordens e recursos após o despacho. */
export function Svo() {
  const filas = useRemoteData(consultarFilasSvo, null);
  const recentes = useRemoteData(carregarRecentes, null);
  const recursos = useRemoteData(consultarRecursosDisponiveisSvo, null);

  async function confirmarDespacho(ordemId: string, motoristaId: number, veiculoId: number) {
    try {
      await despacharOrdemSvo(ordemId, motoristaId, veiculoId);
    } catch (erro) {
      if (erro instanceof ApiError && [404, 409].includes(erro.status)) {
        recursos.retry();
        filas.retry();
      }
      throw erro;
    }
    recursos.retry();
    recentes.retry();
    filas.retry();
  }

  return (
    <DashboardSvo
      filas={filas}
      recentes={recentes}
      erroRecursos={recursos.error}
      carregandoRecursos={recursos.loading}
      onAtualizarRecursos={recursos.retry}
      onTentarNovamente={() => { filas.retry(); recursos.retry(); recentes.retry(); }}
      motoristas={recursos.data?.motoristas ?? []}
      veiculos={recursos.data?.veiculos ?? []}
      onConfirmarDespacho={confirmarDespacho}
    />
  );
}
