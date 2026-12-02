// Barra de filtros das listas de objetos (meus objetos e vitrine da comunidade): busca, categoria e situação.
import type { ReactNode } from 'react'
import { Icone } from '../../componentes/Icone'
import { SITUACOES_OBJETO, type SituacaoObjeto } from '../comunidade/tipos'

export function FiltrosObjetos({ prefixo, busca, aoBuscar, categoria, aoEscolherCategoria, categorias, situacoes, aoAlternar, children }: {
  /** Prefixo dos ids dos campos (únicos na página). */
  prefixo: string
  busca: string
  aoBuscar: (v: string) => void
  categoria: string
  aoEscolherCategoria: (v: string) => void
  categorias: string[]
  situacoes: SituacaoObjeto[]
  aoAlternar: (s: SituacaoObjeto, marcado: boolean) => void
  /** Controles extras à direita (ex.: alternar grade/lista). */
  children?: ReactNode
}) {
  return (
    <form noValidate className="cartao barra-objetos" onSubmit={e => e.preventDefault()}>
      <div className="barra-objetos-linha">
        <label htmlFor={`${prefixo}-busca`} className="busca">
          <Icone nome="busca" />
          <span className="sr">Buscar por nome</span>
          <input type="search" id={`${prefixo}-busca`} value={busca} onChange={e => aoBuscar(e.target.value)} placeholder="Buscar por nome" autoComplete="off" maxLength={100} />
        </label>
        <div className="campo-categoria">
          <label htmlFor={`${prefixo}-cat`}><strong>Categoria</strong></label>
          <select id={`${prefixo}-cat`} className="filtro-cat" value={categoria} onChange={e => aoEscolherCategoria(e.target.value)}>
            <option value="">Todas as categorias</option>
            {categorias.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        {children ? <div className="barra-objetos-extra">{children}</div> : null}
      </div>
      <fieldset className="filtro-situacao chips-situacao">
        <legend>Situação</legend>
        {SITUACOES_OBJETO.map(s => (
          <label key={s} className="check">
            <input type="checkbox" checked={situacoes.includes(s)} onChange={e => aoAlternar(s, e.target.checked)} /> {s}
          </label>
        ))}
      </fieldset>
    </form>
  )
}
