// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { Documentos } from './Documentos'
import { DocumentosAdm } from '../../pages/administrador/DocumentosAdm'
import { DocumentosGestor } from '../../pages/gerente/DocumentosGestor'
import { ApiError } from '../../shared/api/errors'
import type {
  DocumentoGestao,
  FiltrosDocumentos,
} from '../../shared/services/documentos.service'
import type { FiltrosMultas } from '../../shared/services/multas.service'

const mocks = vi.hoisted(() => ({
  consultar: vi.fn(),
  detalhar: vi.fn(),
  historico: vi.fn(),
  editar: vi.fn(),
  cadastrarDocumento: vi.fn(),
  consultarMultas: vi.fn(),
  cadastrarMulta: vi.fn(),
  buscarVeiculos: vi.fn(),
}))

vi.mock('../../shared/services/documentos.service', () => ({
  consultarDocumentos: mocks.consultar,
  buscarDetalheDocumento: mocks.detalhar,
  buscarHistoricoDocumento: mocks.historico,
  editarDocumento: mocks.editar,
  cadastrarDocumento: mocks.cadastrarDocumento,
}))

vi.mock('../../shared/services/multas.service', () => ({
  consultarMultas: mocks.consultarMultas,
  cadastrarMulta: mocks.cadastrarMulta,
  baixarArquivoMulta: vi.fn(),
}))

vi.mock('../../shared/services/veiculos.service', () => ({
  buscarVeiculos: mocks.buscarVeiculos,
}))

const cnh: DocumentoGestao = {
  id: '8',
  tipo: 'CNH_MOTORISTA',
  registroId: '8',
  dataValidade: '2026-12-31',
  tipoDocumento: null,
  numeroCnh: '123456',
  categoriaCnh: 'B',
  regular: false,
  diasRestantes: 20,
  versao: 1,
}

const multa = {
  id: '19',
  veiculoId: '10',
  placa: 'ABC1234',
  autoInfracao: 'AI-334',
  dataRecebimento: '2026-12-01',
  dataInfracao: '2026-11-29',
  descricao: 'Excesso de velocidade',
  valor: '250.00',
  dataVencimento: '2027-01-15',
  arquivoNome: null,
}

beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function showModal() {
    this.open = true
  }
  HTMLDialogElement.prototype.close = function close() {
    this.open = false
    this.dispatchEvent(new Event('close'))
  }
})

beforeEach(() => {
  mocks.consultar.mockReset()
  mocks.detalhar.mockReset()
  mocks.historico.mockReset()
  mocks.editar.mockReset()
  mocks.cadastrarDocumento.mockReset()
  mocks.consultarMultas.mockReset()
  mocks.cadastrarMulta.mockReset()
  mocks.buscarVeiculos.mockReset()
  mocks.consultar.mockImplementation((filtros: FiltrosDocumentos = {}) =>
    Promise.resolve({
      data: filtros.limit === 20 ? [cnh] : [],
      meta: { total: filtros.limit === 20 ? 1 : 0 },
    }),
  )
  mocks.detalhar.mockResolvedValue({ data: cnh })
  mocks.historico.mockResolvedValue({ data: [], meta: { total: 0 } })
  mocks.consultarMultas.mockImplementation((filtros: FiltrosMultas = {}) =>
    Promise.resolve({
      data: filtros.limit === 20 ? [multa] : [],
      meta: { total: filtros.limit === 20 ? 1 : 0 },
    }),
  )
  mocks.cadastrarMulta.mockResolvedValue(multa)
  mocks.buscarVeiculos.mockResolvedValue([
    { id: '10', placa: 'ABC1234', modelo: 'Van de teste', ativo: true },
  ])
})

afterEach(cleanup)

describe('Gestão de documentos integrada ao service', () => {
  it.each([
    ['ADM', DocumentosAdm],
    ['Gestor', DocumentosGestor],
  ])('renderiza a página %s com os dados retornados pelo service', async (_perfil, Pagina) => {
    render(<Pagina />)
    expect(await screen.findByText('CNH B')).toBeInTheDocument()
    expect(mocks.consultar).toHaveBeenCalled()
    expect(screen.getByRole('button', { name: 'Cadastrar documento' })).toBeVisible()
  })

  it('mantém o rascunho após uma falha e recarrega a listagem com os mesmos filtros ao salvar', async () => {
    mocks.cadastrarDocumento
      .mockRejectedValueOnce(new Error('Falha de rede'))
      .mockRejectedValueOnce(new ApiError(500, 'ERRO_INTERNO', 'Não foi possível cadastrar o documento.', undefined, 'fixture-referencia'))
      .mockRejectedValueOnce(new Error('Selecione um PDF, JPEG ou PNG de até 5 MB.'))
      .mockResolvedValueOnce({ id: '20' })
    render(<Documentos />)
    await screen.findByText('CNH B')
    fireEvent.click(screen.getByRole('tab', { name: 'A vencer' }))
    await waitFor(() => expect(mocks.consultar).toHaveBeenLastCalledWith(
      { situacao: 'A_VENCER', page: 1, limit: 20 }, expect.any(AbortSignal),
    ))

    const abrir = screen.getByRole('button', { name: 'Cadastrar documento' })
    fireEvent.click(abrir)
    const dialogo = within(screen.getByRole('dialog', { name: 'Cadastrar documento' }))
    const tipo = dialogo.getByLabelText('Tipo de documento')
    expect(tipo).toHaveFocus()
    fireEvent.change(tipo, { target: { value: 'CRLV' } })
    await dialogo.findByRole('option', { name: /ABC1234/ })
    fireEvent.change(dialogo.getByLabelText('Veículo'), { target: { value: '10' } })
    fireEvent.change(dialogo.getByLabelText('Data de vencimento'), { target: { value: '2030-11-20' } })
    const salvar = dialogo.getByRole('button', { name: 'Salvar documento' })
    fireEvent.click(salvar)

    expect(await dialogo.findByRole('alert')).toHaveTextContent('Falha de rede')
    expect(tipo).toHaveValue('CRLV')
    fireEvent.click(salvar)
    await waitFor(() => expect(dialogo.getByRole('alert')).toHaveTextContent('Referência do erro: fixture-referencia'))
    expect(tipo).toHaveValue('CRLV')
    const arquivo = dialogo.getByLabelText<HTMLInputElement>(/^Anexo \(opcional\)/)
    fireEvent.change(arquivo, { target: { files: [new File(['teste'], 'documento.txt', { type: 'text/plain' })] } })
    expect(dialogo.queryByRole('alert')).not.toBeInTheDocument()
    fireEvent.click(salvar)
    expect(await dialogo.findByRole('alert')).toHaveTextContent('Selecione um PDF, JPEG ou PNG')
    const png = new File(['teste'], 'documento.png', { type: 'image/png' })
    fireEvent.change(arquivo, { target: { files: [png] } })
    expect(dialogo.queryByRole('alert')).not.toBeInTheDocument()
    expect(arquivo.files?.[0]).toBe(png)
    expect(tipo).toHaveValue('CRLV')
    const consultasAntes = mocks.consultar.mock.calls.length
    fireEvent.click(salvar)
    expect(await screen.findByText('Documento cadastrado com sucesso.')).toBeInTheDocument()
    expect(abrir).toHaveFocus()
    expect(mocks.cadastrarDocumento.mock.lastCall?.[0]).toEqual(
      { tipo_documento: 'CRLV', veiculo_id: 10, data_vencimento: '2030-11-20' },
    )
    await waitFor(() => expect(mocks.consultar.mock.calls.slice(consultasAntes)).toContainEqual([
      { situacao: 'A_VENCER', page: 1, limit: 20 }, expect.any(AbortSignal),
    ]))
  })

  it('explica quando não há veículo para vincular e permite cancelar sem enviar', async () => {
    mocks.buscarVeiculos.mockResolvedValueOnce([])
    render(<Documentos />)
    const abrir = screen.getByRole('button', { name: 'Cadastrar documento' })
    fireEvent.click(abrir)
    const elemento = screen.getByRole('dialog', { name: 'Cadastrar documento' })
    const dialogo = within(elemento)
    expect(await dialogo.findByText('Nenhum veículo está disponível para vincular ao documento.')).toBeVisible()
    expect(dialogo.getByRole('button', { name: 'Salvar documento' })).toBeDisabled()
    fireEvent.click(dialogo.getByRole('button', { name: 'Cancelar' }))
    expect(elemento).not.toBeInTheDocument()
    expect(abrir).toHaveFocus()
    expect(mocks.cadastrarDocumento).not.toHaveBeenCalled()
  })

  it('combina aba, relacionamento e período nos parâmetros da consulta', async () => {
    render(<Documentos />)
    expect(await screen.findByText('CNH B')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('tab', { name: 'A vencer' }))
    await waitFor(() => {
      expect(mocks.consultar).toHaveBeenCalledWith(
        { situacao: 'A_VENCER', page: 1, limit: 20 },
        expect.any(AbortSignal),
      )
    })

    fireEvent.click(screen.getByText('Filtros de documentos'))
    fireEvent.change(screen.getByLabelText('ID do veículo'), {
      target: { value: '12' },
    })
    fireEvent.change(screen.getByLabelText('Validade inicial'), {
      target: { value: '2026-01-01' },
    })
    fireEvent.change(screen.getByLabelText('Validade final'), {
      target: { value: '2026-12-31' },
    })

    const aplicar = screen.getByRole('button', { name: 'Aplicar filtros' })
    await waitFor(() => expect(aplicar).toBeEnabled())
    fireEvent.click(aplicar)

    await waitFor(() => {
      expect(mocks.consultar).toHaveBeenCalledWith(
        {
          situacao: 'A_VENCER',
          veiculoId: '12',
          inicio: '2026-01-01',
          fim: '2026-12-31',
          page: 1,
          limit: 20,
        },
        expect.any(AbortSignal),
      )
    })
  })

  it('filtra multas por placa, auto de infração e período de recebimento', async () => {
    render(<Documentos />)
    fireEvent.click(screen.getByRole('tab', { name: 'Multas' }))
    expect(await screen.findByText('AI-334')).toBeInTheDocument()

    fireEvent.click(screen.getByText('Filtros de multas'))
    fireEvent.change(screen.getByLabelText('Placa do veículo'), {
      target: { value: 'ABC' },
    })
    fireEvent.change(screen.getByLabelText('Auto de infração'), {
      target: { value: 'AI-334' },
    })
    fireEvent.change(screen.getByLabelText('Recebida a partir de'), {
      target: { value: '2026-12-01' },
    })
    fireEvent.change(screen.getByLabelText('Recebida até'), {
      target: { value: '2026-12-31' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Aplicar filtros' }))

    await waitFor(() => {
      expect(mocks.consultarMultas).toHaveBeenCalledWith(
        {
          placa: 'ABC',
          autoInfracao: 'AI-334',
          inicio: '2026-12-01',
          fim: '2026-12-31',
          page: 1,
          limit: 20,
        },
        expect.any(AbortSignal),
      )
    })
  })

  it('abre o formulário e persiste uma multa recebida', async () => {
    render(<Documentos />)

    const titulo = screen.getByRole('heading', { name: 'Documentos' })
    const botao = screen.getByRole('button', { name: /Registrar Multa/i })
    const cartoes = screen.getByLabelText('Resumo de vencimentos')
    expect(titulo.compareDocumentPosition(botao) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(botao.compareDocumentPosition(cartoes) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()

    fireEvent.click(botao)

    expect(
      await screen.findByRole('dialog', { name: 'Registrar multa recebida' }),
    ).toBeInTheDocument()
    fireEvent.change(
      await screen.findByLabelText('Veículo'),
      { target: { value: '10' } },
    )
    fireEvent.change(screen.getByLabelText('Número do auto de infração'), {
      target: { value: 'AI-334' },
    })
    fireEvent.change(screen.getByLabelText('Data de recebimento'), {
      target: { value: '2026-12-01' },
    })
    fireEvent.change(screen.getByLabelText('Data da infração'), {
      target: { value: '2026-11-29' },
    })
    fireEvent.change(screen.getByLabelText('Descrição da infração'), {
      target: { value: 'Excesso de velocidade' },
    })
    fireEvent.change(screen.getByLabelText('Valor da multa (R$)'), {
      target: { value: '250.00' },
    })
    expect(screen.getByLabelText('Anexar notificação (opcional)')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Registrar multa' }))

    expect(
      await screen.findByText('Multa registrada com sucesso.'),
    ).toBeInTheDocument()
    expect(mocks.cadastrarMulta).toHaveBeenCalledWith(
      {
        veiculoId: '10',
        autoInfracao: 'AI-334',
        dataRecebimento: '2026-12-01',
        dataInfracao: '2026-11-29',
        descricao: 'Excesso de velocidade',
        valor: '250.00',
        dataVencimento: null,
      },
      undefined,
    )
  })

  it('busca os detalhes e edita a CNH com a versão atual', async () => {
    mocks.editar.mockResolvedValue({
      data: { ...cnh, numeroCnh: '999999', versao: 2 },
    })
    render(<Documentos />)

    fireEvent.click(
      await screen.findByRole('button', { name: 'Visualizar CNH B' }),
    )
    await screen.findByText('123456')
    expect(mocks.detalhar).toHaveBeenCalledWith(
      '8',
      'CNH_MOTORISTA',
      expect.any(AbortSignal),
    )

    fireEvent.click(screen.getByRole('button', { name: 'Editar' }))
    fireEvent.change(screen.getByLabelText('Número da CNH'), {
      target: { value: '999999' },
    })
    fireEvent.change(screen.getByLabelText('Validade'), {
      target: { value: '2027-01-31' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Salvar alterações' }))

    await waitFor(() => {
      expect(mocks.editar).toHaveBeenCalledWith('8', 'CNH_MOTORISTA', {
        versao: 1,
        dataValidade: '2027-01-31',
        numeroCnh: '999999',
        categoriaCnh: 'B',
      })
    })
    expect(await screen.findByText('Documento atualizado com sucesso.')).toBeInTheDocument()
  })

  it('mostra falha da API e permite repetir a consulta', async () => {
    mocks.consultar.mockImplementation((filtros: FiltrosDocumentos = {}) => {
      if (filtros.limit === 20 && mocks.consultar.mock.calls.length === 1) {
        return Promise.reject(new Error('Falha controlada de teste'))
      }
      return Promise.resolve({ data: [], meta: { total: 0 } })
    })
    render(<Documentos />)

    expect(
      await screen.findByText('Não foi possível concluir a consulta. Tente novamente.'),
    ).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Tentar novamente' }))
    expect(await screen.findByText('Nenhum documento cadastrado.')).toBeInTheDocument()
  })
})
