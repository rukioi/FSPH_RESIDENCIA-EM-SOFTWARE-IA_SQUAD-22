import { useCallback, useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { criarComentarioSolicitacao, listarComentariosSolicitacao } from '../../shared/services/anotacoes.service'
import type { ComentarioSolicitacao } from '../../shared/services/anotacoes.service'
import './ComentariosCard.css'

const LIMITE_POR_PAGINA = 20

function formatarData(dataHora: string) {
  return new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(new Date(dataHora))
}

/** Exibe a conversa compartilhada da solicitação e só confirma comentários aceitos pela API. */
export function ComentariosCard({ registroId }: { registroId: string }) {
  const [comentarios, setComentarios] = useState<ComentarioSolicitacao[]>([])
  const [pagina, setPagina] = useState(1)
  const [total, setTotal] = useState(0)
  const [texto, setTexto] = useState('')
  const [erro, setErro] = useState('')
  const [erroEnvio, setErroEnvio] = useState('')
  const [carregando, setCarregando] = useState(true)
  const [salvando, setSalvando] = useState(false)
  const controllerAtual = useRef<AbortController | null>(null)

  const carregar = useCallback(async (signal?: AbortSignal) => {
    setCarregando(true)
    setErro('')
    try {
      const resultado = await listarComentariosSolicitacao(registroId, pagina, LIMITE_POR_PAGINA, signal)
      if (signal?.aborted) return
      setComentarios(resultado.data)
      setTotal(resultado.meta.total)
    } catch (erroApi) {
      if (signal?.aborted || erroApi instanceof Error && erroApi.name === 'AbortError') return
      setErro(erroApi instanceof Error ? erroApi.message : 'Não foi possível carregar os comentários.')
    } finally {
      if (!signal?.aborted) setCarregando(false)
    }
  }, [pagina, registroId])

  useEffect(() => {
    const controller = new AbortController()
    controllerAtual.current = controller
    void carregar(controller.signal)
    return () => {
      controller.abort()
      if (controllerAtual.current === controller) controllerAtual.current = null
    }
  }, [carregar])

  async function adicionar(e: FormEvent) {
    e.preventDefault()
    if (!texto.trim()) {
      setErroEnvio('Digite um comentário antes de adicionar.')
      return
    }

    setSalvando(true)
    setErroEnvio('')
    const signal = controllerAtual.current?.signal
    try {
      const criado = await criarComentarioSolicitacao(registroId, texto, signal)
      setTexto('')
      setTotal((valor) => valor + 1)
      if (pagina === 1) setComentarios((atuais) => [criado, ...atuais].slice(0, LIMITE_POR_PAGINA))
      else {
        setPagina(1)
        setComentarios([criado])
      }
    } catch (erroApi) {
      if (signal?.aborted || erroApi instanceof Error && erroApi.name === 'AbortError') return
      setErroEnvio(erroApi instanceof Error ? erroApi.message : 'Não foi possível salvar o comentário.')
    } finally {
      if (!signal?.aborted) setSalvando(false)
    }
  }

  return (
    <section className="cartao sol-cartao" aria-labelledby="comentarios-titulo">
      <div className="sol-cartao__topo">
        <h2 id="comentarios-titulo">Comentários</h2>
      </div>
      <div className="sol-cartao__corpo comentarios">
        <div>
          <h3 className="comentarios__subtitulo">Conversa da solicitação</h3>
          {carregando ? (
            <p role="status">Carregando comentários...</p>
          ) : erro ? (
            <p role="alert">{erro} <button type="button" className="btn btn--secundario" onClick={() => void carregar(controllerAtual.current?.signal)}>Tentar novamente</button></p>
          ) : comentarios.length === 0 ? (
            <p className="comentarios__vazio">Nenhum comentário registrado</p>
          ) : (
            <ul className="comentarios__lista">
              {comentarios.map((comentario) => (
                <li key={comentario.id} className="comentarios__item">
                  <div className="comentarios__autor">
                    <strong>{comentario.autorNome}</strong>
                    <small>{formatarData(comentario.criadoEm)}</small>
                  </div>
                  <p>{comentario.texto}</p>
                </li>
              ))}
            </ul>
          )}
          {!carregando && !erro && total > LIMITE_POR_PAGINA && (
            <div className="sol-acoes-form" aria-label="Paginação dos comentários">
              <button type="button" className="btn btn--secundario" disabled={pagina === 1} onClick={() => setPagina((atual) => atual - 1)}>Mais recentes</button>
              <span>Página {pagina} de {Math.ceil(total / LIMITE_POR_PAGINA)}</span>
              <button type="button" className="btn btn--secundario" disabled={pagina * LIMITE_POR_PAGINA >= total} onClick={() => setPagina((atual) => atual + 1)}>Mais antigos</button>
            </div>
          )}

          <form className="comentarios__form" onSubmit={adicionar} noValidate>
            <div className={erroEnvio ? 'campo campo--erro' : 'campo'}>
              <label htmlFor="novo-comentario">Novo comentário</label>
              <textarea
                id="novo-comentario"
                value={texto}
                maxLength={2000}
                onChange={(e) => {
                  setTexto(e.target.value)
                  if (erroEnvio) setErroEnvio('')
                }}
                placeholder="Escreva um comentário sobre esta solicitação"
                aria-invalid={!!erroEnvio}
                aria-describedby={erroEnvio ? 'novo-comentario-erro' : undefined}
              />
              {erroEnvio && <span id="novo-comentario-erro" className="campo__erro" role="alert">{erroEnvio}</span>}
            </div>
            <button type="submit" className="btn btn--primario" disabled={salvando}>
              {salvando ? 'Salvando...' : 'Adicionar comentário'}
            </button>
          </form>
        </div>
      </div>
    </section>
  )
}
