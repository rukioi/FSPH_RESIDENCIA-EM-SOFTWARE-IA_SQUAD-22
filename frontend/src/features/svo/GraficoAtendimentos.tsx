import { Link } from '../../app/routes/router';
import { ROTAS } from '../../app/routes/rotas';
import { DistribuicaoGestor } from '../dashboard/DistribuicaoGestor';
import type { DashboardOperacionalSvo } from '../../shared/types/svo';

const categorias = [
  { chave: 'aguardandoTriagem', rotulo: 'Aguardando triagem', cor: '#c98200' },
  { chave: 'confirmadasSvo', rotulo: 'Confirmadas SVO', cor: '#21864b' },
  { chave: 'encaminhadasIml', rotulo: 'Encaminhadas ao IML', cor: '#2866c7' },
  { chave: 'semClassificacao', rotulo: 'Sem classificação', cor: '#64748b' },
] as const;

/** Usa a mesma distribuição do ADM com os estados de atendimento do SVO. */
export function GraficoAtendimentos({ dados, periodo, carregando = false }: {
  dados: DashboardOperacionalSvo['visaoGeral'] | null;
  periodo: string;
  carregando?: boolean;
}) {
  const itens = dados && categorias.map(({ chave, rotulo, cor }) => ({
    status: chave,
    total: dados[chave],
    rotulo,
    cor,
  }));
  const temSolicitacoes = itens?.some(item => item.total > 0);

  return (
    <section className="painel-operacional gestor-painel">
      <h2>Visão geral dos atendimentos</h2>
      <small>{periodo}</small>
      <DistribuicaoGestor
        itens={temSolicitacoes ? itens ?? [] : []}
        unidade="solicitações"
        dadosDisponiveis={dados !== null}
        mensagemVazia={dados ? 'Nenhuma solicitação criada no período.'
          : carregando ? 'Carregando distribuição…' : 'Distribuição indisponível.'}
      />
      <Link para={ROTAS.svoSolicitacoes}>Ver solicitações →</Link>
    </section>
  );
}
