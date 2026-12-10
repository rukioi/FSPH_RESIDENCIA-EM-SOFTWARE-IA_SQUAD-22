import { useCallback, useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { ApiError } from '../../shared/api/errors'
import { useRemoteData } from '../../shared/api/useRemoteData'
import { cadastrarDocumento } from '../../shared/services/documentos.service'
import { buscarVeiculos, type VeiculoDto } from '../../shared/services/veiculos.service'
import './Documentos.css'

type Props = {
  veiculo?: Pick<VeiculoDto, 'id' | 'placa' | 'modelo'>
  aoSalvar: () => void
}

export function CadastroDocumento({ veiculo, aoSalvar }: Props) {
  const [aberto, setAberto] = useState(false)
  const [salvo, setSalvo] = useState(false)
  const botao = useRef<HTMLButtonElement>(null)

  return (
    <>
      <button
        ref={botao}
        type="button"
        className="docs__botao docs__botao--primario docs__novo"
        onClick={() => { setSalvo(false); setAberto(true) }}
      >
        <span aria-hidden="true">+</span> Cadastrar documento
      </button>
      {salvo && <span className="docs__cadastro-aviso" role="status">Documento cadastrado com sucesso.</span>}
      {aberto && (
        <NovoDocumentoDialog
          veiculo={veiculo}
          aoSalvar={() => { setSalvo(true); aoSalvar() }}
          aoFechar={() => { setAberto(false); botao.current?.focus() }}
        />
      )}
    </>
  )
}

function NovoDocumentoDialog({ veiculo, aoSalvar, aoFechar }: Props & { aoFechar: () => void }) {
  const titulo = useId()
  const dicaArquivo = useId()
  const dialogo = useRef<HTMLDialogElement>(null)
  const tipo = useRef<HTMLInputElement>(null)
  const requisicao = useRef<AbortController | null>(null)
  const [salvando, setSalvando] = useState(false)
  const [erro, setErro] = useState('')
  const fixo = Boolean(veiculo)
  const carregarVeiculos = useCallback(
    (signal: AbortSignal) => fixo ? Promise.resolve([]) : buscarVeiculos(signal),
    [fixo],
  )
  const veiculos = useRemoteData(carregarVeiculos, [])

  useEffect(() => {
    if (!dialogo.current?.open) dialogo.current?.showModal()
    tipo.current?.focus()
    return () => requisicao.current?.abort()
  }, [])

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    if (requisicao.current || (!veiculo && (veiculos.loading || veiculos.error || !veiculos.data.length))) return

    const campos = new FormData(evento.currentTarget)
    const arquivo = campos.get('arquivo')
    const controller = new AbortController()
    requisicao.current = controller
    setSalvando(true)
    setErro('')
    try {
      await cadastrarDocumento({
        veiculo_id: Number(veiculo?.id ?? campos.get('veiculo')),
        tipo_documento: String(campos.get('tipo')).trim(),
        data_vencimento: String(campos.get('validade')),
      }, arquivo instanceof File && arquivo.name ? arquivo : undefined, controller.signal)
      aoSalvar()
      dialogo.current?.close()
    } catch (falha) {
      if (controller.signal.aborted) return
      requisicao.current = null
      setSalvando(false)
      const mensagem = falha instanceof Error ? falha.message : 'Não foi possível cadastrar o documento. Tente novamente.'
      const referencia = falha instanceof ApiError && falha.status >= 500 ? falha.requestId : undefined
      setErro(referencia ? `${mensagem} Referência do erro: ${referencia}` : mensagem)
    }
  }

  return (
    <dialog
      ref={dialogo}
      className="docs-modal"
      aria-labelledby={titulo}
      onClose={aoFechar}
      onCancel={(evento) => { if (requisicao.current) evento.preventDefault() }}
    >
      <header className="docs-modal__topo">
        <div>
          <h2 id={titulo}>Cadastrar documento</h2>
          <p className="docs__suave">Informe o tipo, o veículo e a validade do documento.</p>
        </div>
      </header>

      {erro && <p className="docs-modal__erro" role="alert">{erro}</p>}

      <form className="docs-modal__form" onSubmit={enviar} onChange={() => setErro('')}>
        <label>
          Tipo de documento
          <input ref={tipo} name="tipo" required pattern={String.raw`.*\S.*`} maxLength={50} disabled={salvando} />
        </label>
        {veiculo ? (
          <label>
            Veículo
            <input value={`${veiculo.placa} — ${veiculo.modelo}`} readOnly />
          </label>
        ) : (
          <label>
            Veículo
            <select name="veiculo" required disabled={veiculos.loading || salvando}>
              <option value="">{veiculos.loading ? 'Carregando veículos…' : 'Selecione um veículo'}</option>
              {veiculos.data.map((opcao) => (
                <option key={opcao.id} value={opcao.id}>{opcao.placa} — {opcao.modelo}</option>
              ))}
            </select>
          </label>
        )}
        {!veiculo && veiculos.loading && (
          <p className="docs__suave" role="status">Carregando veículos…</p>
        )}
        {!veiculo && veiculos.error && (
          <div className="docs-modal__erro">
            <span role="alert">{veiculos.error}</span>
            <button type="button" className="docs__botao" onClick={veiculos.retry}>Tentar novamente</button>
          </div>
        )}
        {!veiculo && !veiculos.loading && !veiculos.error && !veiculos.data.length && (
          <p className="docs__suave" role="status">Nenhum veículo está disponível para vincular ao documento.</p>
        )}
        <label>
          Data de vencimento
          <input type="date" name="validade" min="0001-01-01" max="9999-12-31" required disabled={salvando} />
        </label>
        <label>
          Anexo (opcional)
          <input type="file" name="arquivo" accept=".pdf,.jpg,.jpeg,.png" aria-describedby={dicaArquivo} disabled={salvando} />
          <span id={dicaArquivo} className="docs__suave">PDF, JPEG ou PNG de até 5 MB.</span>
        </label>
        <div className="docs-modal__acoes">
          <button type="button" className="docs__botao" disabled={salvando} onClick={() => dialogo.current?.close()}>
            Cancelar
          </button>
          <button
            type="submit"
            className="docs__botao docs__botao--primario"
            disabled={salvando || (!veiculo && (veiculos.loading || Boolean(veiculos.error) || !veiculos.data.length))}
          >
            {salvando ? 'Cadastrando…' : 'Salvar documento'}
          </button>
        </div>
      </form>
    </dialog>
  )
}
