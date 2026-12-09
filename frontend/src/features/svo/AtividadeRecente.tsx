import { useState } from 'react';
import { Link } from '../../app/routes/router';
import { ROTAS } from '../../app/routes/rotas';
import type { AtividadesRecentesSvo } from '../../shared/types/svo';
import { dataCivilSvo } from './apresentacaoSvo';

const ATIVIDADES_POR_PAGINA = 3;

/** Pagina a lista de eventos recentes já devolvida pelo painel SVO. */
export function AtividadeRecente({ dados, carregando, erro, tentar }: {
  dados: AtividadesRecentesSvo | null;
  carregando: boolean;
  erro: string;
  tentar: () => void;
}) {
  const [paginaEscolhida, setPagina] = useState(1);
  const eventos = dados?.data ?? [];
  const totalPaginas = Math.ceil(eventos.length / ATIVIDADES_POR_PAGINA);
  const pagina = Math.min(paginaEscolhida, Math.max(1, totalPaginas));
  const inicio = (pagina - 1) * ATIVIDADES_POR_PAGINA;

  return (
    <section className="painel-operacional gestor-painel" aria-labelledby="svo-dashboard-atividade">
      <h2 id="svo-dashboard-atividade">Atividade recente</h2>
      {carregando && <p role="status">Carregando atividades…</p>}
      {erro && <div className="gestor-aviso" role="alert">
        <span>Histórico de atividades indisponível. {erro}</span>
        <button type="button" onClick={tentar}>Tentar atividades novamente</button>
      </div>}
      {!carregando && !erro && dados && (
        <>
          <ul className="dashboard-lista" aria-label="Eventos recentes">
            {eventos.slice(inicio, inicio + ATIVIDADES_POR_PAGINA).map(item => (
              <li key={item.id}>
                <span><time dateTime={item.dataHora ?? undefined}>{dataCivilSvo(item.dataHora)}</time> · {item.descricao}
                  <br />{item.usuarioNome ?? 'Responsável não informado'}</span>
              </li>
            ))}
            {eventos.length === 0 && <li>Nenhuma atividade SVO registrada.</li>}
          </ul>
          {totalPaginas > 1 && (
            <nav className="svo-atividade__paginacao" aria-label="Páginas de atividade recente">
              <div className="paginacao__botoes">
                {Array.from({ length: totalPaginas }, (_, indice) => indice + 1).map(numero => (
                  <button type="button" key={numero} aria-label={`Página ${numero}`}
                    aria-current={numero === pagina ? 'page' : undefined}
                    onClick={() => setPagina(numero)}>{numero}</button>
                ))}
              </div>
            </nav>
          )}
        </>
      )}
      <Link para={ROTAS.notificacoes}>Ver todas</Link>
    </section>
  );
}
