import { useState } from "react";
import {
  AguardandoDespacho,
  type OrdemFilaDespacho,
} from "./AguardandoDespacho";
import { OrdensColetaRecentes, type ConsultaRecentes } from "./OrdensColetaRecentes";
import { PrepararDespachoModal } from "./PrepararDespachoModal";
import { ResumoDashboardSvo } from './ResumoDashboardSvo';
import type { FilasOperacionaisSvo, RecursosDisponiveisSvo } from "../../shared/types/svo";
import "./DashboardSvo.css";
import { navegar } from '../../app/routes/router';
import { ROTAS } from '../../app/routes/rotas';

type DashboardSvoProps = {
  filas: { data: FilasOperacionaisSvo | null; loading: boolean; error: string };
  recentes: ConsultaRecentes;
  erroRecursos: string;
  carregandoRecursos: boolean;
  onAtualizarRecursos: () => void;
  onTentarNovamente: () => void;
  motoristas: RecursosDisponiveisSvo['motoristas'];
  veiculos: RecursosDisponiveisSvo['veiculos'];
  onConfirmarDespacho: (
    ordemId: string,
    motoristaId: number,
    veiculoId: number,
  ) => void | Promise<void>;
};

/** Mantém o despacho existente e apresenta agregações oficiais da SCRUM-149. */
export function DashboardSvo({
  filas,
  recentes,
  erroRecursos,
  carregandoRecursos,
  onAtualizarRecursos,
  onTentarNovamente,
  motoristas,
  veiculos,
  onConfirmarDespacho,
}: DashboardSvoProps) {
  const [ordemSelecionada, setOrdemSelecionada] =
    useState<OrdemFilaDespacho | null>(null);
  const [revisao, setRevisao] = useState(0);
  const filasAtuais = !filas.loading && !filas.error ? filas.data : null;

  async function confirmarDespacho(
    motoristaId: number,
    veiculoId: number,
  ) {
    if (!ordemSelecionada) {
      return;
    }

    await onConfirmarDespacho(
      ordemSelecionada.id,
      motoristaId,
      veiculoId,
    );

    setOrdemSelecionada(null);
    setRevisao(valor => valor + 1);
  }

  return (
    <section className="svo-dashboard">
      <ResumoDashboardSvo
        revisao={revisao}
        atualizar={() => { setRevisao(valor => valor + 1); onTentarNovamente(); }}
        novaSolicitacao={() => navegar(ROTAS.svoNovaSolicitacao)}
        filaTriagem={filasAtuais?.aguardandoTriagem ?? null}
      >
        {filas.error && <p role="alert">{filas.error}</p>}
        {erroRecursos && <p role="alert">{erroRecursos}</p>}
        {(filas.error || erroRecursos) &&
          <button type="button" className="svo-dashboard__tentar-novamente" onClick={onTentarNovamente}>Tentar novamente</button>}
        <div className="svo-dashboard__paineis">
          <AguardandoDespacho
            fila={filasAtuais?.aguardandoDespacho ?? null}
            carregando={filas.loading}
            onPrepararDespacho={ordem => { setOrdemSelecionada(ordem); onAtualizarRecursos(); }}
          />
          <OrdensColetaRecentes {...recentes} />
        </div>
      </ResumoDashboardSvo>

      {ordemSelecionada && (
        <PrepararDespachoModal
          ordemId={ordemSelecionada.codigo.replace(/^#/, '')}
          ordemApiId={ordemSelecionada.id}
          motoristas={motoristas}
          veiculos={veiculos}
          carregandoRecursos={carregandoRecursos}
          erroRecursos={erroRecursos}
          onAtualizarRecursos={onAtualizarRecursos}
          onFechar={() => setOrdemSelecionada(null)}
          onConfirmar={confirmarDespacho}
        />
      )}
    </section>
  );
}
