import { describe, expect, it } from 'vitest'
import { lerDetalheSvo, rotaDespachoSvo } from './rotas'

describe('rota de despacho SVO', () => {
  it('mantém o identificador da ordem como string na URL', () => {
    const caminho = rotaDespachoSvo('9007199254740993')
    expect(caminho).toBe('/svo/ordens/9007199254740993/despacho')
    expect(lerDetalheSvo(caminho)).toEqual({ id: '9007199254740993', tela: 'despacho' })
  })

  it('não confunde despacho com detalhe comum nem reconhece IDs inválidos', () => {
    expect(lerDetalheSvo('/svo/ordens/12')).toEqual({ id: '12', tela: 'ordem' })
    expect(lerDetalheSvo('/svo/ordens/01/despacho')).toBeNull()
    expect(lerDetalheSvo('/svo/ordens/12/outra-acao')).toBeNull()
  })
})
