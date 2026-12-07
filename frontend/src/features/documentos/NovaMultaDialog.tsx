import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { buscarVeiculos } from '../../shared/services/veiculos.service'
import type { VeiculoDto } from '../../shared/services/veiculos.service'
import { cadastrarMulta } from '../../shared/services/multas.service'

type Props = {
  aoFechar: () => void
  aoSalvar: () => void
}

export function NovaMultaDialog({ aoFechar, aoSalvar }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const [veiculos, setVeiculos] = useState<VeiculoDto[]>([])
  const [carregandoVeiculos, setCarregandoVeiculos] = useState(true)
  const [salvando, setSalvando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)
  const [sucesso, setSucesso] = useState(false)

  useEffect(() => {
    ref.current?.showModal()
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    buscarVeiculos(controller.signal)
      .then((resultado) => setVeiculos(resultado.filter((veiculo) => veiculo.ativo !== false)))
      .catch((falha: unknown) => {
        if (!(falha instanceof Error && falha.name === 'AbortError')) {
          setErro(
            falha instanceof Error
              ? falha.message
              : 'Não foi possível carregar os veículos.',
          )
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setCarregandoVeiculos(false)
      })
    return () => controller.abort()
  }, [])

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    if (salvando || sucesso) return

    const campos = new FormData(evento.currentTarget)
    const arquivo = campos.get('notificacao')
    setSalvando(true)
    setErro(null)
    try {
      await cadastrarMulta(
        {
          veiculoId: String(campos.get('veiculoId')),
          autoInfracao: String(campos.get('autoInfracao')),
          dataRecebimento: String(campos.get('dataRecebimento')),
          dataInfracao: String(campos.get('dataInfracao')),
          descricao: String(campos.get('descricao')),
          valor: String(campos.get('valor')),
          dataVencimento: String(campos.get('dataVencimento') ?? '') || null,
        },
        arquivo instanceof File && arquivo.size > 0 ? arquivo : undefined,
      )
      setSucesso(true)
      aoSalvar()
    } catch (falha) {
      setErro(
        falha instanceof Error
          ? falha.message
          : 'Não foi possível registrar a multa. Tente novamente.',
      )
    } finally {
      setSalvando(false)
    }
  }

  return (
    <dialog
      ref={ref}
      className="docs-modal"
      aria-labelledby="docs-multa-titulo"
      onClose={aoFechar}
      onCancel={(evento) => {
        if (salvando) evento.preventDefault()
      }}
    >
      <header className="docs-modal__topo">
        <div>
          <h2 id="docs-multa-titulo">Registrar multa recebida</h2>
          <p className="docs__suave">
            Informe os dados da notificação recebida.
          </p>
        </div>
        <button
          type="button"
          className="docs__botao"
          aria-label="Fechar formulário"
          disabled={salvando}
          onClick={() => ref.current?.close()}
        >
          ×
        </button>
      </header>

      {erro && (
        <p className="docs-modal__erro" role="alert">
          {erro}
        </p>
      )}
      {sucesso && (
        <p className="docs-modal__sucesso" role="status">
          Multa registrada com sucesso.
        </p>
      )}

      <form
        className="docs-modal__form docs-modal__form--multa"
        onSubmit={enviar}
      >
        {!carregandoVeiculos && !erro && veiculos.length === 0 && (
          <p className="docs__filtros-erro docs-modal__campo-largo" role="status">
            Nenhum veículo ativo está disponível para vincular à multa.
          </p>
        )}
        <label>
          Veículo
          <select name="veiculoId" required disabled={carregandoVeiculos || salvando || sucesso}>
            <option value="">
              {carregandoVeiculos ? 'Carregando veículos…' : 'Selecione um veículo'}
            </option>
            {veiculos.map((veiculo) => (
              <option key={veiculo.id} value={veiculo.id}>
                {veiculo.placa} — {veiculo.modelo}
              </option>
            ))}
          </select>
        </label>
        <label>
          Número do auto de infração
          <input name="autoInfracao" maxLength={100} required disabled={salvando || sucesso} />
        </label>
        <label>
          Data de recebimento
          <input type="date" name="dataRecebimento" required disabled={salvando || sucesso} />
        </label>
        <label>
          Data da infração
          <input type="date" name="dataInfracao" required disabled={salvando || sucesso} />
        </label>
        <label className="docs-modal__campo-largo">
          Descrição da infração
          <textarea name="descricao" rows={3} maxLength={1000} required disabled={salvando || sucesso} />
        </label>
        <label>
          Valor da multa (R$)
          <input type="number" name="valor" min="0.01" max="9999999999.99" step="0.01" required disabled={salvando || sucesso} />
        </label>
        <label>
          Data limite para pagamento
          <input type="date" name="dataVencimento" disabled={salvando || sucesso} />
        </label>
        <label className="docs-modal__campo-largo">
          Anexar notificação (opcional)
          <input
            type="file"
            name="notificacao"
            accept=".pdf,.jpg,.jpeg,.png"
            disabled={salvando || sucesso}
          />
        </label>

        <div className="docs-modal__acoes docs-modal__campo-largo">
          <button
            type="button"
            className="docs__botao"
            onClick={() => ref.current?.close()}
            disabled={salvando}
          >
            Fechar
          </button>
          {!sucesso && (
            <button
              type="submit"
              className="docs__botao docs__botao--primario"
              disabled={carregandoVeiculos || salvando || veiculos.length === 0}
            >
              {salvando ? 'Registrando…' : 'Registrar multa'}
            </button>
          )}
        </div>
      </form>
    </dialog>
  )
}
