import type { ApiSchemas } from '../../shared/api/generated/schema';
import { Link } from '../../app/routes/router';
import { ROTAS } from '../../app/routes/rotas';
import './ResumoAbastecimentos.css';

type GestaoDashboard = Extract<ApiSchemas['DashboardConsolidado']['data'], { visao: 'GESTAO' }>;
type IndicadoresAbastecimento = GestaoDashboard['abastecimentos'];

function numero(valor: string) {
  const [inteiro, fracao] = valor.split('.');
  return `${new Intl.NumberFormat('pt-BR').format(BigInt(inteiro))}${fracao ? `,${fracao}` : ''}`;
}

function moeda(valor: string) {
  const [inteiro, fracao = ''] = valor.split('.');
  return `R$ ${new Intl.NumberFormat('pt-BR').format(BigInt(inteiro))},${fracao.padEnd(2, '0')}`;
}

function nomeMes(mes: string) {
  const [ano, numeroMes] = mes.split('-').map(Number);
  return new Intl.DateTimeFormat('pt-BR', { month: 'short', year: 'numeric', timeZone: 'UTC' })
    .format(new Date(Date.UTC(ano, numeroMes - 1, 1)));
}

/** Resume os indicadores agregados de abastecimento recebidos pelo dashboard. */
export function ResumoAbastecimentos({ dados }: { dados: IndicadoresAbastecimento }) {
  const nota = dados.estado === 'SEM_ABASTECIMENTOS'
    ? 'Nenhum abastecimento registrado no período selecionado.'
    : `${dados.quantidade} abastecimentos no período selecionado.`;
  const maiorMes = Math.max(0, ...dados.litrosPorMes.map(item => Number(item.litros)));
  const maiorVeiculo = Math.max(0, ...dados.litrosPorVeiculo.map(item => Number(item.litros)));

  return <section className="painel-operacional gestor-painel dashboard-resumo dashboard-resumo--abastecimentos" aria-labelledby="dashboard-abastecimentos-titulo">
    <h2 id="dashboard-abastecimentos-titulo">Consumo de combustível</h2>
    <p>Abastecimentos registrados · período selecionado</p>
    <div className="dashboard-resumo__metricas">
      <article><span>Litros abastecidos</span><strong>{numero(dados.totalLitros)} L</strong></article>
      <article><span>Gastos registrados</span><strong>{moeda(dados.totalCusto)}</strong></article>
    </div>
    <p className="dashboard-resumo__nota">{nota}</p>
    <div className="dashboard-resumo__graficos">
      <section className="dashboard-resumo__grafico" aria-labelledby="dashboard-abastecimentos-mes">
        <h3 id="dashboard-abastecimentos-mes">Litros por mês</h3>
        {dados.litrosPorMes.length
          ? <ol tabIndex={0} aria-label="Litros abastecidos por mês">{dados.litrosPorMes.map(item => <li key={item.mes}>
            <span>{nomeMes(item.mes)}</span>
            <span className="dashboard-resumo__barra" aria-hidden="true"><span style={{ width: `${maiorMes ? Number(item.litros) / maiorMes * 100 : 0}%` }} /></span>
            <strong>{numero(item.litros)} L</strong>
          </li>)}</ol>
          : <p className="dashboard-resumo__sem-dados">Nenhum abastecimento no período.</p>}
      </section>
      <section className="dashboard-resumo__grafico" aria-labelledby="dashboard-abastecimentos-veiculo">
        <h3 id="dashboard-abastecimentos-veiculo">Litros por veículo</h3>
        {dados.litrosPorVeiculo.length
          ? <ol tabIndex={0} aria-label="Litros abastecidos por veículo">{dados.litrosPorVeiculo.map(item => <li key={item.veiculoId}>
            <span title={`${item.placa} · ${item.modelo}`}>{item.placa} · {item.modelo}</span>
            <span className="dashboard-resumo__barra" aria-hidden="true"><span style={{ width: `${maiorVeiculo ? Number(item.litros) / maiorVeiculo * 100 : 0}%` }} /></span>
            <strong>{numero(item.litros)} L</strong>
          </li>)}</ol>
          : <p className="dashboard-resumo__sem-dados">Nenhum abastecimento no período.</p>}
      </section>
    </div>
    <Link para={ROTAS.indicadoresAbastecimentosGestor}>Ver indicadores de abastecimento →</Link>
  </section>;
}
