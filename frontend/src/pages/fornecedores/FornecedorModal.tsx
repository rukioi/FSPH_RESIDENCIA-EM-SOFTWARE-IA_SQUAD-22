import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { ApiError, errorMessage } from '../../shared/api/errors';
import { Icone } from '../../shared/components/Icone';
import { Select } from '../../shared/components/Select';
import { cadastrarFornecedor, editarFornecedor, type FornecedorEntrada, type FornecedorResumo } from '../../shared/services/fornecedores.service';
import { abrirFornecedor, camposFornecedor, chavesFornecedor, formatarCnpj, validarFornecedor } from './fornecedores.form';

export function FornecedorModal({ fornecedor, aoFechar, aoSalvar }: {
  fornecedor?: FornecedorResumo;
  aoFechar: () => void;
  aoSalvar: () => void;
}) {
  const [form, setForm] = useState(() => abrirFornecedor(fornecedor));
  const [camposInvalidos, setCamposInvalidos] = useState<Record<string, string>>({});
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);
  const dialogo = useRef<HTMLDialogElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const escrita = useRef<AbortController | null>(null);
  const prefixo = useId();
  const titulo = fornecedor ? 'Editar fornecedor' : 'Cadastrar fornecedor';

  useEffect(() => {
    const gatilho = document.activeElement;
    const dialog = dialogo.current;
    dialog?.showModal();
    formRef.current?.querySelector('input')?.focus();
    return () => {
      dialog?.close();
      escrita.current?.abort();
      escrita.current = null;
      if (gatilho instanceof HTMLElement && gatilho.isConnected) gatilho.focus();
    };
  }, []);

  function alterar<K extends keyof FornecedorEntrada>(campo: K, valor: FornecedorEntrada[K]) {
    setForm(atual => ({ ...atual, [campo]: valor }));
    setCamposInvalidos(atual => ({ ...atual, [campo]: '' }));
    setErro('');
  }

  function mostrarErros(mensagem: string, campos: Record<string, string>) {
    setErro(mensagem);
    setCamposInvalidos(campos);
    const primeiro = chavesFornecedor.find(campo => campos[campo]);
    if (primeiro) requestAnimationFrame(() => formRef.current?.querySelector<HTMLInputElement>(`[name="${primeiro}"]`)?.focus());
  }

  async function salvar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (escrita.current) return;
    const resultado = validarFornecedor(form);
    if (!resultado.dados) {
      mostrarErros('Confira os campos indicados.', resultado.erros);
      return;
    }
    const dados = resultado.dados;
    const original = abrirFornecedor(fornecedor);
    const alteracoes = Object.fromEntries(Object.entries(dados).filter(([campo, valor]) => valor !== original[campo as keyof FornecedorEntrada]));
    if (fornecedor && Object.keys(alteracoes).length === 0) {
      aoFechar();
      return;
    }
    const controller = new AbortController();
    escrita.current = controller;
    setSalvando(true);
    setErro('');
    try {
      if (fornecedor) await editarFornecedor(fornecedor.id, alteracoes, controller.signal);
      else await cadastrarFornecedor(dados, controller.signal);
      if (!controller.signal.aborted) aoSalvar();
    } catch (falha) {
      if (!controller.signal.aborted) mostrarErros(errorMessage(falha), falha instanceof ApiError ? falha.fields ?? {} : {});
    } finally {
      if (!controller.signal.aborted) {
        escrita.current = null;
        setSalvando(false);
      }
    }
  }

  return <dialog ref={dialogo} className="fornecedores-dialogo" aria-labelledby={`${prefixo}-titulo`}
    onCancel={evento => { evento.preventDefault(); if (!escrita.current) aoFechar(); }}>
    <header className="fornecedores-topo">
      <div><h2 id={`${prefixo}-titulo`}>{titulo}</h2><p>Empresa responsável pela locação de veículos.</p></div>
      <button className="btn btn--secundario fornecedores-icone" type="button" aria-label="Fechar formulário"
        disabled={salvando} onClick={aoFechar}><Icone nome="fechar" /></button>
    </header>
    <form ref={formRef} noValidate onSubmit={salvar}>
      <fieldset disabled={salvando} className="fornecedores-formulario" aria-label="Dados do fornecedor">
        {chavesFornecedor.map(campo => {
          const meta = camposFornecedor[campo];
          const mensagem = camposInvalidos[campo];
          const erroId = `${prefixo}-${campo}`;
          return <label key={campo} className={'largo' in meta ? 'fornecedores-largo' : undefined}>
            {meta.label}
            <input required name={campo} type={'tipo' in meta ? meta.tipo : 'text'} maxLength={meta.max}
              value={form[campo]} aria-label={meta.label} aria-invalid={Boolean(mensagem)} aria-describedby={mensagem ? erroId : undefined}
              placeholder={campo === 'cnpj' ? '00.000.000/0000-00' : undefined}
              onChange={e => alterar(campo, campo === 'cnpj' ? formatarCnpj(e.target.value) : e.target.value)} />
            {mensagem && <small className="fornecedores-erro" id={erroId}>{mensagem}</small>}
          </label>;
        })}
        <label>Situação<Select value={form.ativo ? 'ATIVO' : 'INATIVO'} disabled={salvando}
          onChange={e => alterar('ativo', e.target.value === 'ATIVO')}>
          <option value="ATIVO">Ativo</option><option value="INATIVO">Inativo</option>
        </Select></label>
      </fieldset>
      {erro && <p className="fornecedores-erro" role="alert">{erro}</p>}
      <footer className="fornecedores-acoes">
        <button className="btn btn--secundario" type="button" disabled={salvando} onClick={aoFechar}>Cancelar</button>
        <button className="btn btn--primario" type="submit" disabled={salvando}>
          {salvando ? 'Salvando…' : fornecedor ? 'Salvar alterações' : 'Cadastrar'}
        </button>
      </footer>
    </form>
  </dialog>;
}
