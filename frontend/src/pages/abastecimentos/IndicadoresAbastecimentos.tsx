import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link, navegar } from '../../app/routes/router';
import { ROTAS } from '../../app/routes/rotas';
import { useRemoteData } from '../../shared/api/useRemoteData';
import { buscarVeiculos } from '../../shared/services/veiculos.service';
import {
  buscarIndicadoresAbastecimento, filtroIndicadoresAbastecimentos, type FiltrosIndicadoresAbastecimento,
} from '../../shared/services/abastecimentos.service';
import { IconeGestor } from '../../shared/components/IconeGestor';
import './Abastecimentos.css';

const base = ROTAS.indicadoresAbastecimentosGestor;
const campos = ['veiculoId', 'inicio', 'fim'] as const;
const catalogoInicial: Awaited<ReturnType<typeof buscarVeiculos>> = [];
const filtroVeiculo = filtroIndicadoresAbastecimentos.shape.veiculoId;
const avisoVeiculo = 'Selecione um veículo com identificador positivo ou Todos os veículos.';

function lerFiltros(search: string) {
  const params = new URLSearchParams(search);
  const valores = Object.fromEntries(campos.map(campo => [campo, params.get(campo) ?? ''])) as Record<typeof campos[number], string>;
  const estruturaValida = [...params.keys()].every(chave => campos.some(campo => campo === chave)) &&
    campos.every(campo => params.getAll(campo).length <= 1);
  return { valores, filtros: estruturaValida ? filtroIndicadoresAbastecimentos.safeParse(Object.fromEntries(params)) : null };
}

function formatarDecimal(valor: string) {
  const [inteiro, fracao] = valor.split('.');
  return new Intl.NumberFormat('pt-BR').format(BigInt(inteiro)) + (fracao ? ',' + fracao : '');
}

export function IndicadoresAbastecimentos() {
  const [search, setSearch] = useState(() => window.location.search);
  const [rascunho, setRascunho] = useState(() => lerFiltros(search).valores);
  const [validacao, setValidacao] = useState('');
  const catalogo = useRemoteData(buscarVeiculos, catalogoInicial);
  const recorte = lerFiltros(search);
  const recorteValido = recorte.filtros?.success === true;
  const veiculoIncompativel = !filtroVeiculo.safeParse(rascunho.veiculoId || undefined).success;

  useEffect(() => {
    function restaurar() {
      const atual = window.location.search;
      setSearch(atual);
      setRascunho(lerFiltros(atual).valores);
      setValidacao('');
    }
    window.addEventListener('popstate', restaurar);
    return () => window.removeEventListener('popstate', restaurar);
  }, []);

  const carregar = useCallback(async (signal: AbortSignal) => {
    const filtros = lerFiltros(search).filtros;
    if (!filtros?.success) return null;
    return { search, dados: await buscarIndicadoresAbastecimento(filtros.data, signal) };
  }, [search]);
  const remoto = useRemoteData(carregar, null);
  const dados = remoto.data?.search === search ? remoto.data.dados : null;

  function aplicar(filtros: FiltrosIndicadoresAbastecimento) {
    const params = new URLSearchParams();
    for (const campo of campos) {
      const valor = filtros[campo];
      if (valor) params.set(campo, valor);
    }
    const query = params.size ? '?' + params.toString() : '';
    if (query !== search) navegar(base + query);
    setSearch(query);
    setRascunho(lerFiltros(query).valores);
    setValidacao('');
  }

  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (veiculoIncompativel) return;
    const filtros = filtroIndicadoresAbastecimentos.safeParse(
      Object.fromEntries(campos.filter(campo => rascunho[campo]).map(campo => [campo, rascunho[campo]])),
    );
    if (!filtros.success) {
      setValidacao('Informe datas válidas. A data inicial não pode ser posterior à data final.');
      return;
    }
    aplicar(filtros.data);
  }

  return (
    <section className="abastecimentos abastecimentos--indicadores">
      <header className="abastecimentos__cabecalho">
        <div><h1>Indicadores de abastecimento</h1><p>Acompanhe os gastos e o consumo de combustível da frota.</p></div>
        <Link className="btn btn--secundario" para={ROTAS.abastecimentosGestor}>Voltar para abastecimentos</Link>
      </header>
      <form className="abastecimentos__painel" onSubmit={enviar}>
        <h2>Filtros dos indicadores</h2>
        <div className="abastecimentos__indicadores-filtros">
          <div className="abastecimentos__indicadores-campo">
            <label htmlFor="indicadores-veiculo">Veículo</label>
            <select id="indicadores-veiculo" disabled={catalogo.loading || Boolean(catalogo.error)}
              aria-invalid={veiculoIncompativel || undefined} aria-describedby={veiculoIncompativel ? 'indicadores-validacao' : undefined}
              value={rascunho.veiculoId} onChange={e => setRascunho({...rascunho, veiculoId:e.target.value})}>
              <option value="">Todos os veículos</option>
              {rascunho.veiculoId && !catalogo.data.some(v => v.id === rascunho.veiculoId) &&
                <option value={rascunho.veiculoId} disabled={veiculoIncompativel}>Veículo selecionado (ID {rascunho.veiculoId})</option>}
              {catalogo.data.map(v => {
                const aceito = filtroVeiculo.safeParse(v.id).success;
                return <option key={v.id} value={v.id} disabled={!aceito}>
                  {v.placa} · {v.modelo}{!aceito && ' (indisponível para este filtro)'}
                </option>;
              })}
            </select>
          </div>
          {(['inicio', 'fim'] as const).map(campo => (
            <div className="abastecimentos__indicadores-campo" key={campo}>
              <label htmlFor={'indicadores-' + campo}>{campo === 'inicio' ? 'Período inicial' : 'Período final'}</label>
              <input id={'indicadores-' + campo} type="date" value={rascunho[campo]}
                aria-invalid={Boolean(validacao)} aria-describedby={validacao ? 'indicadores-validacao' : undefined} onChange={e => {
                  setRascunho({...rascunho, [campo]:e.target.value});
                  setValidacao('');
                }} />
            </div>
          ))}
        </div>
        <div className="abastecimentos__indicadores-acoes">
          <button className="btn btn--primario" type="submit">Aplicar filtros</button>
          <button className="btn btn--secundario" type="button" onClick={() => aplicar({})}>Limpar filtros</button>
        </div>
        {catalogo.loading && <p role="status">Carregando veículos...</p>}
        {catalogo.error && <p role="alert">{catalogo.error} <button className="btn btn--secundario" type="button" onClick={catalogo.retry}>Tentar novamente os veículos</button></p>}
        {(veiculoIncompativel || validacao || !recorteValido) &&
          <p id="indicadores-validacao" role="alert" className="abastecimentos__aviso">{veiculoIncompativel ? avisoVeiculo : validacao || 'Filtros inválidos na URL. Revise ou limpe os filtros.'}</p>}
      </form>
      {recorteValido && (remoto.loading || (!dados && !remoto.error)) && <p className="abastecimentos__painel abastecimentos__indicadores-estado" role="status">Carregando indicadores...</p>}
      {recorteValido && !remoto.loading && remoto.error && (
        <div className="abastecimentos__painel">
          <p role="alert">{remoto.error}</p>
          <button className="btn btn--secundario" type="button" onClick={remoto.retry}>Tentar novamente os indicadores</button>
        </div>
      )}
      {recorteValido && !remoto.loading && !remoto.error && dados && (
        dados.estado === 'SEM_ABASTECIMENTOS' ? <p className="abastecimentos__painel abastecimentos__indicadores-estado" role="status">Nenhum abastecimento encontrado para os filtros.</p> :
          <div className="abastecimentos__indicadores">
            <article className="abastecimentos__painel"><div className="abastecimentos__indicador-titulo"><h3>Total gasto</h3><i aria-hidden="true"><IconeGestor nome="relatorios" tamanho={16} /></i></div><strong>R$ {formatarDecimal(dados.totalCusto)}</strong></article>
            <article className="abastecimentos__painel"><div className="abastecimentos__indicador-titulo"><h3>Litros abastecidos</h3><i aria-hidden="true"><IconeGestor nome="abastecimentos" tamanho={16} /></i></div><strong>{formatarDecimal(dados.totalLitros)} L</strong></article>
            <article className="abastecimentos__painel"><div className="abastecimentos__indicador-titulo"><h3>Distância percorrida</h3><i aria-hidden="true"><IconeGestor nome="veiculos" tamanho={16} /></i></div>
              <p>Distância total indisponível para este recorte.</p>
            </article>
            <article className="abastecimentos__painel"><div className="abastecimentos__indicador-titulo"><h3>Consumo médio</h3><i aria-hidden="true"><IconeGestor nome="dashboard" tamanho={16} /></i></div>
              <strong className={dados.consumoPorDistancia.estado === 'DISPONIVEL' ? undefined : 'abastecimentos__indicador-indisponivel'}>{dados.consumoPorDistancia.estado === 'DISPONIVEL'
                ? formatarDecimal(dados.consumoPorDistancia.valor) + ' km/L' : 'Dados insuficientes'}</strong>
            </article>
          </div>
      )}
      <section className="abastecimentos__painel" aria-labelledby="evolucao-consumo">
        <h2 id="evolucao-consumo">Evolução do consumo</h2>
        <p>A consulta disponibiliza o consumo agregado do período. A série temporal está indisponível.</p>
      </section>
    </section>
  );
}
