import { Readable } from 'node:stream'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { afterEach, expect, it, vi } from 'vitest'

const cadastrarMulta = vi.hoisted(() => vi.fn())
vi.mock('../../src/modules/multas/multas.service.js', () => ({
  cadastrarMulta,
}))

import { criarMulta } from '../../src/modules/multas/multas.controller.js'

afterEach(() => cadastrarMulta.mockReset())

function resposta() {
  const writeHead = vi.fn()
  const end = vi.fn()
  return {
    response: { writeHead, end } as unknown as ServerResponse,
    writeHead,
    end,
  }
}

function requisicao(body: unknown) {
  const request = Readable.from([JSON.stringify(body)]) as IncomingMessage
  request.headers = { 'content-type': 'application/json' }
  return request
}

async function requisicaoMultipart(body: Record<string, string>, bytes: Buffer) {
  const form = new FormData()
  Object.entries(body).forEach(([key, value]) => form.append(key, value))
  form.append(
    'arquivo',
    new Blob([Uint8Array.from(bytes)], { type: 'application/pdf' }),
    'auto.pdf',
  )
  const request = new Request('http://localhost/api/multas', {
    method: 'POST',
    body: form,
  })
  const incoming = Readable.from([
    Buffer.from(await request.arrayBuffer()),
  ]) as IncomingMessage
  incoming.headers = {
    'content-type': request.headers.get('content-type') ?? '',
  }
  return incoming
}

const dados = {
  veiculoId: '10',
  autoInfracao: 'AI-334',
  dataRecebimento: '2026-12-01',
  dataInfracao: '2026-11-29',
  descricao: 'Excesso de velocidade',
  valor: '250.00',
  dataVencimento: null,
}

it('cria multa sem anexo e retorna o registro persistido', async () => {
  const criada = {
    data: {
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
    },
  }
  cadastrarMulta.mockResolvedValue(criada)
  const { response, writeHead, end } = resposta()

  await criarMulta(requisicao(dados), response, '22')

  expect(writeHead).toHaveBeenCalledWith(201, expect.any(Object))
  expect(JSON.parse(String(end.mock.calls[0][0]))).toEqual(criada)
  expect(cadastrarMulta).toHaveBeenCalledWith('22', dados, null)
})

it('recusa campos inválidos antes de chamar persistência', async () => {
  const { response, writeHead, end } = resposta()

  await criarMulta(requisicao({ ...dados, valor: '0' }), response, '22')

  expect(writeHead).toHaveBeenCalledWith(400, expect.any(Object))
  expect(JSON.parse(String(end.mock.calls[0][0])).error.code).toBe('DADOS_INVALIDOS')
  expect(cadastrarMulta).not.toHaveBeenCalled()
})

it('valida a assinatura e passa o arquivo opcional ao cadastro', async () => {
  const bytes = Buffer.from('%PDF-1.7\nconteúdo de teste')
  cadastrarMulta.mockResolvedValue({ data: {} })
  const { response, writeHead } = resposta()

  await criarMulta(
    await requisicaoMultipart(
      {
        ...dados,
        dataVencimento: '',
      },
      bytes,
    ),
    response,
    '22',
  )

  expect(writeHead).toHaveBeenCalledWith(201, expect.any(Object))
  expect(cadastrarMulta).toHaveBeenCalledWith('22', dados, {
    nome: 'auto.pdf',
    tipo: 'application/pdf',
    conteudo: bytes,
  })
})
