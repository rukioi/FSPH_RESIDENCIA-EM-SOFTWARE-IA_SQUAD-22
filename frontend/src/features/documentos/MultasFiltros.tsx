import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import type { FiltrosMultas } from '../../shared/services/multas.service'

type Props = {
  valores: FiltrosMultas
  carregando: boolean
  aoAplicar: (filtros: FiltrosMultas) => void
  aoLimpar: () => void
}

export function MultasFiltros({ valores, carregando, aoAplicar, aoLimpar }: Props) {
  const [rascunho, setRascunho] = useState<FiltrosMultas>(valores)
  const [erroPeriodo, setErroPeriodo] = useState<string | null>(null)

  useEffect(() => {
    setRascunho(valores)
    setErroPeriodo(null)
  }, [valores])

  function aplicar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    if (rascunho.inicio && rascunho.fim && rascunho.inicio > rascunho.fim) {
      setErroPeriodo('A data inicial deve ser anterior ou igual à data final.')
      return
    }
    setErroPeriodo(null)
    aoAplicar({
      ...rascunho,
      placa: rascunho.placa?.trim() || undefined,
      autoInfracao: rascunho.autoInfracao?.trim() || undefined,
    })
  }

  function limpar() {
    setRascunho({})
    setErroPeriodo(null)
    aoLimpar()
  }

  return (
    <details className="docs__filtros">
      <summary>Filtros de multas</summary>
      <form className="docs__filtros-form" onSubmit={aplicar}>
        <label>
          Placa do veículo
          <input
            value={rascunho.placa ?? ''}
            maxLength={10}
            onChange={(evento) =>
              setRascunho((atual) => ({ ...atual, placa: evento.target.value }))
            }
          />
        </label>
        <label>
          Auto de infração
          <input
            value={rascunho.autoInfracao ?? ''}
            maxLength={100}
            onChange={(evento) =>
              setRascunho((atual) => ({
                ...atual,
                autoInfracao: evento.target.value,
              }))
            }
          />
        </label>
        <label>
          Recebida a partir de
          <input
            type="date"
            value={rascunho.inicio ?? ''}
            onChange={(evento) =>
              setRascunho((atual) => ({
                ...atual,
                inicio: evento.target.value || undefined,
              }))
            }
          />
        </label>
        <label>
          Recebida até
          <input
            type="date"
            value={rascunho.fim ?? ''}
            onChange={(evento) =>
              setRascunho((atual) => ({
                ...atual,
                fim: evento.target.value || undefined,
              }))
            }
          />
        </label>

        {erroPeriodo && (
          <p className="docs__filtros-erro" role="alert">
            {erroPeriodo}
          </p>
        )}

        <div className="docs__filtros-acoes">
          <button
            type="button"
            className="docs__botao"
            onClick={limpar}
            disabled={carregando}
          >
            Limpar
          </button>
          <button
            type="submit"
            className="docs__botao docs__botao--primario"
            disabled={carregando}
          >
            Aplicar filtros
          </button>
        </div>
      </form>
    </details>
  )
}
