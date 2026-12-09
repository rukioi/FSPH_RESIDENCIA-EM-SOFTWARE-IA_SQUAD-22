import { useState } from 'react'
import { baixarArquivoMulta } from '../../shared/services/multas.service'
import type { MultaRecebida } from '../../shared/services/multas.service'
import { dataBr } from './documentos.apresentacao'

export function MultasTabela({ multas }: { multas: MultaRecebida[] }) {
  const [baixandoId, setBaixandoId] = useState<string | null>(null)
  const [erro, setErro] = useState<string | null>(null)

  async function baixar(multa: MultaRecebida) {
    setBaixandoId(multa.id)
    setErro(null)
    try {
      const arquivo = await baixarArquivoMulta(multa.id)
      const url = URL.createObjectURL(arquivo)
      const link = document.createElement('a')
      link.href = url
      link.download = multa.arquivoNome ?? 'notificacao'
      document.body.append(link)
      link.click()
      link.remove()
      window.setTimeout(() => URL.revokeObjectURL(url), 0)
    } catch (falha) {
      setErro(
        falha instanceof Error
          ? falha.message
          : 'Não foi possível baixar a notificação.',
      )
    } finally {
      setBaixandoId(null)
    }
  }

  return (
    <>
      {erro && (
        <p className="docs__filtros-erro" role="alert">
          {erro}
        </p>
      )}
      <div className="docs__tabela-area">
        <table className="docs__tabela">
          <thead>
            <tr>
              <th>Veículo</th>
              <th>Auto de infração</th>
              <th>Recebimento</th>
              <th>Infração</th>
              <th>Descrição</th>
              <th>Valor</th>
              <th>Vencimento</th>
              <th>Notificação</th>
            </tr>
          </thead>
          <tbody>
            {multas.map((multa) => (
              <tr key={multa.id}>
                <td data-label="Veículo">{multa.placa}</td>
                <td data-label="Auto de infração">{multa.autoInfracao}</td>
                <td data-label="Recebimento">{dataBr(multa.dataRecebimento)}</td>
                <td data-label="Infração">{dataBr(multa.dataInfracao)}</td>
                <td data-label="Descrição">{multa.descricao}</td>
                <td data-label="Valor">
                  {new Intl.NumberFormat('pt-BR', {
                    style: 'currency',
                    currency: 'BRL',
                  }).format(Number(multa.valor))}
                </td>
                <td data-label="Vencimento">{dataBr(multa.dataVencimento)}</td>
                <td data-label="Notificação">
                  {multa.arquivoNome ? (
                    <button
                      type="button"
                      className="docs__botao"
                      disabled={baixandoId !== null}
                      onClick={() => void baixar(multa)}
                    >
                      {baixandoId === multa.id ? 'Baixando…' : 'Baixar'}
                    </button>
                  ) : (
                    '—'
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}
