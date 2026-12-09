import { describe, expect, it } from 'vitest'
import {
  consultaMultas,
  criarMultaRecebida,
} from '../../src/modules/multas/multas.schemas.js'

const multaValida = {
  veiculoId: '10',
  autoInfracao: 'AI-123',
  dataRecebimento: '2026-12-01',
  dataInfracao: '2026-11-30',
  descricao: 'Excesso de velocidade',
  valor: '250.00',
  dataVencimento: '2026-12-20',
}

describe('contrato de multas recebidas', () => {
  it('aceita multa válida e mantém o identificador do veículo como texto', () => {
    expect(criarMultaRecebida.parse(multaValida).veiculoId).toBe('10')
  })

  it('rejeita data de infração posterior ao recebimento', () => {
    expect(
      criarMultaRecebida.safeParse({
        ...multaValida,
        dataInfracao: '2026-12-02',
      }).success,
    ).toBe(false)
  })

  it('rejeita vencimento anterior ao recebimento e valor inválido', () => {
    expect(
      criarMultaRecebida.safeParse({
        ...multaValida,
        dataVencimento: '2026-11-30',
      }).success,
    ).toBe(false)
    expect(
      criarMultaRecebida.safeParse({ ...multaValida, valor: '0' }).success,
    ).toBe(false)
  })

  it('valida o intervalo de recebimento usado pelo filtro', () => {
    expect(
      consultaMultas.safeParse({
        inicio: '2026-12-31',
        fim: '2026-12-01',
      }).success,
    ).toBe(false)
    expect(
      consultaMultas.parse({ placa: 'ABC', page: '2' }).page,
    ).toBe(2)
  })
})
