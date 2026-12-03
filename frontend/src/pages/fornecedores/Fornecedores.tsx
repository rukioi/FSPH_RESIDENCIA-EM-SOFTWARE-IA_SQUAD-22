import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from '../../app/routes/router';
import { ROTAS, rotaDetalheFornecedor, rotaDetalheVeiculo } from '../../app/routes/rotas';
import { errorMessage } from '../../shared/api/errors';
import { useRemoteData } from '../../shared/api/useRemoteData';
import { Icone } from '../../shared/components/Icone';
import { Paginacao } from '../../shared/components/Paginacao';
import { Select } from '../../shared/components/Select';
import { consultarFornecedor, listarFornecedores, type FornecedorResumo, type SituacaoFornecedor } from '../../shared/services/fornecedores.service';
import { FornecedorModal } from './FornecedorModal';
import { formatarCnpj } from './fornecedores.form';
import './Fornecedores.css';

const vazia = { data: [], meta: { page: 1, limit: 20, total: 0 } };

function Situacao({ ativo }: { ativo: boolean }) {
  return <span className={ativo ? 'fornecedores-badge fornecedores-badge--ativo' : 'fornecedores-badge'}>{ativo ? 'Ativo' : 'Inativo'}</span>;
}

function FalhaConsulta({ erro, tentar }: { erro: string; tentar: () => void }) {
  return <div className="fornecedores-painel" role="alert">
    <p className="fornecedores-erro">{erro}</p>
    <button className="btn btn--secundario" type="button" onClick={tentar}>Tentar novamente</button>
  </div>;
}

function ListaFornecedores() {
  const [busca, setBusca] = useState('');
  const [buscaAplicada, setBuscaAplicada] = useState('');
  const [situacao, setSituacao] = useState<SituacaoFornecedor>('');
  const [pagina, setPagina] = useState(1);
  const [modal, setModal] = useState<'novo' | FornecedorResumo>();
  const [aviso, setAviso] = useState('');
  const [revisao, setRevisao] = useState(0);
  const buscaRef = useRef<HTMLInputElement>(null);
  const chave = JSON.stringify([buscaAplicada, situacao, pagina, revisao]);
  const consultar = useCallback(async (signal: AbortSignal) => {
    try { return { chave, ...await listarFornecedores(buscaAplicada, situacao, pagina, signal), erro: '' }; }
    catch (falha) { return { chave, ...vazia, erro: errorMessage(falha) }; }
  }, [chave, buscaAplicada, situacao, pagina]);
  const lista = useRemoteData(consultar, { ...vazia, chave: '', erro: '' });
  const pendente = busca.trim() !== buscaAplicada;
  useEffect(() => {
    if (!pendente) return;
    const timer = window.setTimeout(() => { setBuscaAplicada(busca.trim()); setPagina(1); }, 240);
    return () => window.clearTimeout(timer);
  }, [busca, pendente]);

  const carregando = pendente || lista.loading || lista.data.chave !== chave;
  const { data, meta, erro } = lista.data;
  const totalPaginas = Math.max(1, Math.ceil(meta.total / meta.limit));
  useEffect(() => {
    if (!carregando && !erro && pagina > totalPaginas) setPagina(totalPaginas);
  }, [carregando, erro, pagina, totalPaginas]);

  function salvo() {
    setAviso(modal === 'novo' ? 'Fornecedor cadastrado.' : 'Fornecedor atualizado.');
    setModal(undefined);
    lista.setData(lista.data);
    setRevisao(valor => valor + 1);
    if (modal !== 'novo') requestAnimationFrame(() => buscaRef.current?.focus());
  }

  return <section className="fornecedores">
    <header className="fornecedores-topo">
      <div><h1>Fornecedores</h1><p>Empresas de locação e veículos vinculados.</p></div>
      <button className="btn btn--primario" type="button" onClick={() => setModal('novo')}><Icone nome="mais" /> Cadastrar fornecedor</button>
    </header>
    {aviso && <p className="fornecedores-aviso" role="status">{aviso}</p>}
    <section className="fornecedores-filtros" aria-label="Filtros de fornecedores">
      <label>Buscar fornecedor<input ref={buscaRef} type="search" placeholder="Empresa ou CNPJ" maxLength={255} value={busca} onChange={e => setBusca(e.target.value)} /></label>
      <label>Situação<Select value={situacao} onChange={e => { setSituacao(e.target.value as SituacaoFornecedor); setPagina(1); }}>
        <option value="">Todos</option><option value="ATIVO">Ativo</option><option value="INATIVO">Inativo</option>
      </Select></label>
      {(busca || situacao) && <button className="btn btn--secundario" type="button"
        onClick={() => { setBusca(''); setBuscaAplicada(''); setSituacao(''); setPagina(1); }}>Limpar filtros</button>}
      {!carregando && !erro && <span className="fornecedores-total" role="status">{meta.total} {meta.total === 1 ? 'fornecedor' : 'fornecedores'}</span>}
    </section>
    {carregando ? <p role="status" className="fornecedores-painel">Carregando fornecedores…</p>
      : erro ? <FalhaConsulta erro={erro} tentar={lista.retry} />
      : data.length === 0 ? <p className="fornecedores-painel">{buscaAplicada || situacao ? 'Nenhum fornecedor encontrado para os filtros.' : 'Nenhum fornecedor cadastrado.'}</p>
      : <>
        <div className="fornecedores-tabela">
          <table aria-label="Fornecedores cadastrados">
            <thead><tr>{['Razão social / Nome fantasia', 'CNPJ', 'Telefone', 'E-mail', 'Veículos', 'Situação', 'Ações'].map(texto => <th key={texto} scope="col">{texto}</th>)}</tr></thead>
            <tbody>{data.map(fornecedor => <tr key={fornecedor.id}>
              <th scope="row"><strong>{fornecedor.razao_social}</strong><small>{fornecedor.nome_fantasia}</small></th>
              <td data-label="CNPJ">{formatarCnpj(fornecedor.cnpj)}</td>
              <td data-label="Telefone">{fornecedor.telefone}</td>
              <td data-label="E-mail">{fornecedor.email}</td>
              <td data-label="Veículos">{fornecedor.total_veiculos}</td>
              <td data-label="Situação"><Situacao ativo={fornecedor.ativo} /></td>
              <td><div className="fornecedores-linha-acoes">
                <Link para={rotaDetalheFornecedor(fornecedor.id)} className="btn btn--secundario fornecedores-icone"
                  title="Visualizar" ariaLabel={`Visualizar ${fornecedor.razao_social}`}><Icone nome="olho" /></Link>
                <button className="btn btn--secundario fornecedores-icone" type="button" title="Editar"
                  aria-label={`Editar ${fornecedor.razao_social}`} onClick={() => setModal(fornecedor)}><Icone nome="editar" /></button>
              </div></td>
            </tr>)}</tbody>
          </table>
        </div>
        {totalPaginas > 1 && <Paginacao pagina={pagina} totalPaginas={totalPaginas} de={(pagina - 1) * meta.limit + 1}
          ate={Math.min(pagina * meta.limit, meta.total)} total={meta.total} rotulo="fornecedores" aoMudar={setPagina} />}
      </>}
    {modal && <FornecedorModal fornecedor={modal === 'novo' ? undefined : modal} aoSalvar={salvo} aoFechar={() => setModal(undefined)} />}
  </section>;
}

function DetalheFornecedor({ id }: { id: string }) {
  const consultar = useCallback((signal: AbortSignal) => consultarFornecedor(id, signal), [id]);
  const detalhe = useRemoteData(consultar, null);
  const [editando, setEditando] = useState(false);
  const [aviso, setAviso] = useState('');
  const titulo = useRef<HTMLHeadingElement>(null);
  const fornecedor = detalhe.data;
  const temFornecedor = Boolean(fornecedor);
  useEffect(() => { if (temFornecedor) titulo.current?.focus({ preventScroll: true }); }, [temFornecedor]);

  return <section className="fornecedores">
    <div><Link para={ROTAS.fornecedoresGestor} className="btn btn--secundario">‹ Voltar para fornecedores</Link></div>
    {aviso && <p className="fornecedores-aviso" role="status">{aviso}</p>}
    {detalhe.error ? <FalhaConsulta erro={detalhe.error} tentar={detalhe.retry} />
      : !fornecedor ? <p role="status" className="fornecedores-painel">Carregando fornecedor…</p>
      : <>
        <article className="fornecedores-painel">
          <header className="fornecedores-topo">
            <div><h1 ref={titulo} tabIndex={-1}>{fornecedor.razao_social}</h1><p>{fornecedor.nome_fantasia}</p></div>
            <button className="btn btn--secundario" type="button" onClick={() => setEditando(true)}><Icone nome="editar" /> Editar fornecedor</button>
          </header>
          <dl className="fornecedores-dados">
            <div><dt>CNPJ</dt><dd>{formatarCnpj(fornecedor.cnpj)}</dd></div>
            <div><dt>Situação</dt><dd><Situacao ativo={fornecedor.ativo} /></dd></div>
            <div><dt>Telefone</dt><dd>{fornecedor.telefone}</dd></div>
            <div><dt>E-mail</dt><dd>{fornecedor.email}</dd></div>
            <div className="fornecedores-largo"><dt>Endereço</dt><dd>{fornecedor.endereco}</dd></div>
          </dl>
        </article>
        <article className="fornecedores-painel">
          <header className="fornecedores-topo"><h2>Veículos vinculados</h2><span className="fornecedores-total">{fornecedor.total_veiculos} {fornecedor.total_veiculos === 1 ? 'veículo' : 'veículos'}</span></header>
          {fornecedor.veiculos.length ? <ul className="fornecedores-veiculos">{fornecedor.veiculos.map(veiculo => <li key={veiculo.id}>
            <span><strong>{veiculo.placa}</strong> · {veiculo.modelo}</span>
            <Link para={rotaDetalheVeiculo(veiculo.id)} className="btn btn--secundario" ariaLabel={`Ver veículo ${veiculo.placa}`}>Ver veículo</Link>
          </li>)}</ul> : <p>Nenhum veículo locado vinculado.</p>}
        </article>
        {editando && <FornecedorModal fornecedor={fornecedor} aoFechar={() => setEditando(false)} aoSalvar={() => {
          setEditando(false); setAviso('Fornecedor atualizado.'); detalhe.setData(fornecedor); detalhe.retry();
        }} />}
      </>}
  </section>;
}

export function Fornecedores({ id }: { id?: string }) {
  return id ? <DetalheFornecedor id={id} /> : <ListaFornecedores />;
}
