import type { ListaOrdensSvo } from '../../shared/types/svo';
import { Link } from '../../app/routes/router';
import { ROTAS, rotaOrdemSvo } from '../../app/routes/rotas';
import { estadosOrdem, nomeStatusSvo } from './apresentacaoSvo';

export type ConsultaRecentes = {
  data: ListaOrdensSvo | null;
  loading: boolean;
  error: string;
  retry: () => void;
};

type VarianteStatus = 'amarelo' | 'azul' | 'vermelho' | 'verde' | 'cinza';

function varianteStatus(status: string | null): VarianteStatus {
  switch (status) {
    case 'PENDENTE_ALOCACAO':
      return 'amarelo';
    case 'EM_DESLOCAMENTO':
    case 'EM_TRANSPORTE':
      return 'azul';
    case 'CANCELADA':
      return 'vermelho';
    case 'CONCLUIDA':
      return 'verde';
    default:
      return 'cinza';
  }
}

/** A primeira página da API já vem ordenada por ID decrescente e inclui todos os estados. */
export function OrdensColetaRecentes({ data, loading, error, retry }: ConsultaRecentes) {
  return (
    <section id="svo-ordens-recentes" tabIndex={-1} className="painel-operacional gestor-painel" aria-labelledby="svo-recentes-titulo">
      <h2 id="svo-recentes-titulo">Ordens de coleta recentes</h2>

      {loading && <p role="status">Consultando ordens recentes…</p>}
      {error && (
        <div className="gestor-aviso" role="alert">
          <span>{error}</span>
          <button type="button" onClick={retry}>Tentar consultar ordens recentes</button>
        </div>
      )}

      {!loading && !error && data && (
        <ul className="dashboard-lista">
          {!data.data.length && <li>Nenhuma ordem de coleta registrada.</li>}

          {data.data.slice(0, 3).map((ordem) => {
            const variante = varianteStatus(ordem.status);

            return (
              <li key={ordem.id} className="svo-dashboard__acoes-linha">
                <span>
                  <strong>{ordem.codigo}</strong>{' '}
                  <span className={`badge badge--${variante}`}>
                    ● {nomeStatusSvo(ordem.status, estadosOrdem)}
                  </span>
                  <br />
                  Solicitação {ordem.solicitacaoCodigo} · Quantidade de corpos:{' '}
                  {ordem.quantidadeCorpos ?? "não informada"}
                </span>

                {/^[1-9]\d*$/.test(ordem.id) && (
                  <Link para={rotaOrdemSvo(ordem.id)}>
                    Ver ordem
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      )}
      <Link para={ROTAS.svoOrdens}>Ver todas</Link>
    </section>
  );
}
