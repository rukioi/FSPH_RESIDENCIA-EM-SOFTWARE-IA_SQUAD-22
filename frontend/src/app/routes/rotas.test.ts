import { describe, expect, it } from 'vitest'
import { lerDetalheSvo, rotaDespachoSvo } from './rotas'

describe('rotas de despacho SVO', () => {
  it('gera e reconhece o despacho da ordem', () => {
    const caminho = rotaDespachoSvo(42)

    expect(caminho).toBe('/svo/ordens/42/despacho')
    expect(lerDetalheSvo(caminho)).toEqual({ id: '42', tela: 'despacho' })
  })

  it('não confunde um detalhe de ordem com despacho nem aceita sufixos inválidos', () => {
    expect(lerDetalheSvo('/svo/ordens/42')).toEqual({ id: '42', tela: 'ordem' })
    expect(lerDetalheSvo('/svo/ordens/42/despacho/extra')).toBeNull()
  })
})
