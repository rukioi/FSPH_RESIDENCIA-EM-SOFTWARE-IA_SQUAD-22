import { Link } from '../../app/routes/router';
import { ROTAS } from '../../app/routes/rotas';
import type { FilasOperacionaisSvo } from '../../shared/types/svo';

type FilaDespacho = FilasOperacionaisSvo['aguardandoDespacho'];
export type OrdemFilaDespacho = FilaDespacho['itens'][number];

export type OrdemColeta = {
  apiId: string;
  id: string;
  solicitacaoCodigo?: string;
  falecido: string;
  endereco: string;
  horario: string;
};

/** Mostra a fila atual na ordem entregue pelo painel operacional. */
export function AguardandoDespacho({
  fila,
  carregando,
  onPrepararDespacho,
}: {
  fila: FilaDespacho | null;
  carregando: boolean;
  onPrepararDespacho: (ordem: OrdemFilaDespacho) => void;
}) {
  return (
    <section className="painel-operacional gestor-painel" aria-labelledby="svo-despacho-titulo">
      <h2 id="svo-despacho-titulo">Aguardando despacho</h2>
      <p>{fila?.total === 1 ? '1 ordem que precisa de motorista e veículo'
        : `${fila ? `${fila.total} ordens` : 'Ordens de coleta'} que precisam de motorista e veículo`}</p>

      {carregando && <p role="status">Carregando ordens...</p>}
      {fila && !fila.itens.length && <p>Nenhuma ordem aguardando despacho.</p>}
      {fila && fila.itens.length > 0 && (
        <ul className="dashboard-lista">
          {fila.itens.map(ordem => (
            <li className="svo-dashboard__acoes-linha" key={ordem.id}>
              <span>
                <strong>{ordem.codigo}</strong>
                {' '}<span className="badge badge--amarelo">Aguardando despacho</span>
                <br />Solicitação {ordem.solicitacaoCodigo} · Corpos: {ordem.quantidadeCorpos ?? 'não informado'}
              </span>
              <button type="button" className="btn btn--secundario" onClick={() => onPrepararDespacho(ordem)}>
                Preparar despacho
              </button>
            </li>
          ))}
        </ul>
      )}
      <Link para={ROTAS.svoOrdens + '?status=PENDENTE_ALOCACAO'}>Ver todas</Link>
    </section>
  );
}
