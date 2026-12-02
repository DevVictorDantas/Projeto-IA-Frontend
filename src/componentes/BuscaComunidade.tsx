import { useEffect, useState, type KeyboardEvent } from 'react'
import { api } from '../api/cliente'
import '../estilos/comunidade.css'

export type Comunidade = { id: string; nome: string }

const MIN_LETRAS = 3
const MAX_OPCOES = 10

/**
 * Campo "Comunidade": busca pública (a partir de 3 letras) e lista até 10 opções.
 * Padrão combobox: setas, Enter e Esc funcionam; mudar o texto descarta a escolha anterior.
 */
export function BuscaComunidade({ escolhida, aoEscolher }: { escolhida: Comunidade | null; aoEscolher: (c: Comunidade | null) => void }) {
  const [texto, setTexto] = useState('')
  const [opcoes, setOpcoes] = useState<Comunidade[]>([])
  const [aberta, setAberta] = useState(false)
  const [ativa, setAtiva] = useState(-1)
  const [buscada, setBuscada] = useState<string | null>(null) // texto cuja busca já terminou

  useEffect(() => {
    const q = texto.trim()
    if (escolhida || q.length < MIN_LETRAS) return
    let valido = true
    api<Comunidade[]>(`/comunidades/busca?q=${encodeURIComponent(q)}`)
      .then(lista => {
        if (!valido) return
        setOpcoes(lista.slice(0, MAX_OPCOES))
        setAtiva(-1)
        setBuscada(q)
      })
      .catch(() => { if (valido) { setOpcoes([]); setBuscada(null) } })
    return () => { valido = false }
  }, [texto, escolhida])

  function escolher(c: Comunidade) {
    setTexto(c.nome)
    aoEscolher(c)
    setAberta(false)
    setOpcoes([])
  }

  function teclar(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'ArrowDown' && opcoes.length) {
      e.preventDefault()
      setAberta(true)
      setAtiva(i => (i + 1) % opcoes.length)
    } else if (e.key === 'ArrowUp' && opcoes.length) {
      e.preventDefault()
      setAtiva(i => (i <= 0 ? opcoes.length - 1 : i - 1))
    } else if (e.key === 'Enter' && aberta && ativa >= 0) {
      e.preventDefault()
      escolher(opcoes[ativa])
    } else if (e.key === 'Escape') {
      setAberta(false)
    }
  }

  const buscando = !escolhida && texto.trim().length >= MIN_LETRAS
  const visiveis = buscando ? opcoes : []
  const semResultado = buscando && buscada === texto.trim() && opcoes.length === 0
  const mostrar = aberta && visiveis.length > 0
  return (
    <div className="campo-comunidade">
      <label htmlFor="comunidade">Comunidade</label>
      <span className="dica-campo" id="dica-comunidade">Digite pelo menos 3 letras do nome e escolha na lista</span>
      <input
        id="comunidade"
        type="text"
        role="combobox"
        autoComplete="off"
        spellCheck={false}
        value={texto}
        aria-expanded={mostrar}
        aria-controls="lista-comunidades"
        aria-autocomplete="list"
        aria-describedby="dica-comunidade"
        aria-activedescendant={mostrar && ativa >= 0 ? `comunidade-${ativa}` : undefined}
        onChange={e => {
          setTexto(e.target.value)
          setAberta(true)
          if (escolhida) aoEscolher(null)
        }}
        onKeyDown={teclar}
        onBlur={() => setAberta(false)}
      />
      <ul id="lista-comunidades" role="listbox" aria-label="Comunidades encontradas" hidden={!mostrar}>
        {visiveis.map((c, i) => (
          <li
            key={c.id}
            id={`comunidade-${i}`}
            role="option"
            aria-selected={i === ativa}
            className={i === ativa ? 'ativa' : undefined}
            onMouseDown={e => e.preventDefault()}
            onClick={() => escolher(c)}
          >
            {c.nome}
          </li>
        ))}
      </ul>
      <div role="status">{semResultado && 'Nenhuma comunidade encontrada'}</div>
    </div>
  )
}

