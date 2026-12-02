import './AguardandoDespacho.css';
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
    <section className="svo-despacho" aria-labelledby="svo-despacho-titulo">
      <header className="svo-despacho__cabecalho">
        <div>
          <h2 id="svo-despacho-titulo">Aguardando despacho</h2>
          <p>{fila?.total === 1 ? '1 ordem que precisa de motorista e veículo'
            : `${fila ? `${fila.total} ordens` : 'Ordens de coleta'} que precisam de motorista e veículo`}</p>
        </div>
        <Link className="svo-atalho" para={ROTAS.svoOrdens + '?status=PENDENTE_ALOCACAO'}>Ver todas</Link>
      </header>

      {carregando && <p className="svo-despacho__estado" role="status">Carregando ordens...</p>}
      {fila && !fila.itens.length && <p className="svo-despacho__estado">Nenhuma ordem aguardando despacho.</p>}
      {fila && fila.itens.length > 0 && (
        <ul className="svo-despacho__lista">
          {fila.itens.map(ordem => (
            <li className="svo-despacho__item" key={ordem.id}>
              <div>
                <strong>{ordem.codigo}</strong>
                <span className="svo-despacho__status">Aguardando despacho</span>
                <p className="svo-despacho__dados">
                  Solicitação {ordem.solicitacaoCodigo} · Corpos: {ordem.quantidadeCorpos ?? 'não informado'}
                </p>
              </div>
              <button type="button" className="svo-despacho__botao" onClick={() => onPrepararDespacho(ordem)}>
                Preparar despacho
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
