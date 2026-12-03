import { useRemoteData } from '../../shared/api/useRemoteData';
import { Select } from '../../shared/components/Select';
import { listarFornecedoresAtivos } from '../../shared/services/fornecedores.service';

export function FornecedorVeiculo({ valor, alterar, atual, legado }: {
  valor: string;
  alterar: (id: string) => void;
  atual?: { id: string; nome: string };
  legado?: { valor: string; alterar: (texto: string) => void };
}) {
  const fornecedores = useRemoteData(listarFornecedoresAtivos, []);
  const atualIndisponivel = atual && !fornecedores.data.some(fornecedor => fornecedor.id === atual.id);
  const listaPronta = !fornecedores.loading && !fornecedores.error;
  return <div className="fornecedor-veiculo">
    <label>Fornecedor de locação<Select required={!legado} value={valor} onChange={e => alterar(e.target.value)}
      disabled={!listaPronta}>
      <option value="" disabled={!legado}>{legado ? 'Manter fornecedor legado em texto' : 'Selecione um fornecedor'}</option>
      {atualIndisponivel && <option value={atual.id}>{atual.nome || 'Fornecedor atual'}{listaPronta ? ' · Inativo (vínculo atual)' : ' · Vínculo atual'}</option>}
      {fornecedores.data.map(fornecedor => <option key={fornecedor.id} value={fornecedor.id}>{fornecedor.razao_social}</option>)}
    </Select></label>
    {fornecedores.loading && <small role="status">Carregando fornecedores…</small>}
    {fornecedores.error && <div role="alert">{fornecedores.error}{' '}
      <button className="btn btn--secundario" type="button" onClick={fornecedores.retry}>Tentar novamente</button>
    </div>}
    {listaPronta && fornecedores.data.length === 0 && <small>Nenhum fornecedor ativo cadastrado.</small>}
    {legado && !valor && <label>Fornecedor legado<input required value={legado.valor} onChange={e => legado.alterar(e.target.value)} /></label>}
  </div>;
}
