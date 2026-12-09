import { afterEach, expect, test, vi } from 'vitest'
import { cadastrarMulta, consultarMultas } from './multas.service'

vi.mock('./auth.service', () => ({
  fetchAutenticada: (...args: Parameters<typeof fetch>) => fetch(...args),
}))

afterEach(() => vi.unstubAllGlobals())

const multa = {
  id: '19',
  veiculoId: '10',
  placa: 'ABC1234',
  autoInfracao: 'AI-334',
  dataRecebimento: '2026-12-01',
  dataInfracao: '2026-11-29',
  descricao: 'Excesso de velocidade',
  valor: '250.00',
  dataVencimento: null,
  arquivoNome: null,
}

test('consulta multas usando os filtros e valida a resposta paginada', async () => {
  const fetchMock = vi.fn().mockResolvedValue(
    new Response(JSON.stringify({ data: [multa], meta: { page: 1, limit: 20, total: 1 } })),
  )
  vi.stubGlobal('fetch', fetchMock)

  const resultado = await consultarMultas({
    placa: 'ABC',
    autoInfracao: 'AI-334',
    inicio: '2026-12-01',
    fim: '2026-12-31',
    page: 1,
    limit: 20,
  })

  expect(new URL(String(fetchMock.mock.calls[0][0]), 'http://localhost').searchParams)
    .toEqual(new URLSearchParams({
      placa: 'ABC',
      autoInfracao: 'AI-334',
      inicio: '2026-12-01',
      fim: '2026-12-31',
      page: '1',
      limit: '20',
    }))
  expect(resultado.data[0]).toEqual(multa)
})

test('cadastra uma multa confirmada pelo servidor', async () => {
  const fetchMock = vi.fn().mockResolvedValue(
    new Response(JSON.stringify({ data: multa }), { status: 201 }),
  )
  vi.stubGlobal('fetch', fetchMock)

  const resultado = await cadastrarMulta({
    veiculoId: '10',
    autoInfracao: 'AI-334',
    dataRecebimento: '2026-12-01',
    dataInfracao: '2026-11-29',
    descricao: 'Excesso de velocidade',
    valor: '250.00',
    dataVencimento: null,
  })

  expect(fetchMock.mock.calls[0][1]).toMatchObject({
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      veiculoId: '10',
      autoInfracao: 'AI-334',
      dataRecebimento: '2026-12-01',
      dataInfracao: '2026-11-29',
      descricao: 'Excesso de velocidade',
      valor: '250.00',
      dataVencimento: null,
    }),
  })
  expect(resultado).toEqual(multa)
})
