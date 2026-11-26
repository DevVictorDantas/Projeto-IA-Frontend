import { useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../../api/cliente'
import { Icone } from '../../componentes/Icone'
import { ListaErros, ModalConfirmar } from '../../componentes/Modal'
import { useContaTrabalho } from '../../contexto/contaTrabalho'
import '../../estilos/objetos.css'
import { useDados } from '../../util/useDados'
import { CATEGORIAS, confirmacaoExclusao, type ObjetoResumo } from './comum'
import { ModalObjeto } from './ModalObjeto'
import { TagStatus } from './TagStatus'

type Lista = { itens: ObjetoResumo[]; mensagem: string | null; categorias: string[] }

type Janela = { tipo: 'novo' } | { tipo: 'editar'; objeto: ObjetoResumo } | { tipo: 'excluir'; objeto: ObjetoResumo } | null

/** HU02–HU05 — lista de objetos com status (RN10), filtro por categoria (HU03) e busca por nome (FORA DA ESPEC). */
export function Objetos() {
  const { comConta } = useContaTrabalho()
  const [categoria, setCategoria] = useState('')
  const [busca, setBusca] = useState('')
  const [janela, setJanela] = useState<Janela>(null)

  const filtros = new URLSearchParams()
  if (categoria) filtros.set('categoria', categoria)
  if (busca.trim()) filtros.set('busca', busca.trim())
  const query = filtros.toString()
  const lista = useDados<Lista>(comConta(`/objetos${query ? `?${query}` : ''}`))
  const categorias = lista.dados?.categorias ?? CATEGORIAS

  async function excluir(objeto: ObjetoResumo) {
    await api(comConta(`/objetos/${objeto.id}`), { metodo: 'DELETE' })
    lista.recarregar()
  }

  return (
    <>
      <div className="cabeca">
        <h1>Objetos</h1>
        <button type="button" className="prim" onClick={() => setJanela({ tipo: 'novo' })}>
          <Icone nome="mais" />Novo objeto
        </button>
      </div>
      <div className="cartao tabela">
        <div className="linha barra-filtros">
          <label htmlFor="f-busca" className="busca">
            <Icone nome="busca" />
            <span className="sr">Buscar por nome</span>
            <input type="search" id="f-busca" value={busca} onChange={e => setBusca(e.target.value)} placeholder="Buscar por nome" autoComplete="off" maxLength={100} />
          </label>
          <label htmlFor="f-cat"><strong>Categoria</strong></label>
          <select id="f-cat" className="filtro-cat" value={categoria} onChange={e => setCategoria(e.target.value)}>
            <option value="">Todas as categorias</option>
            {categorias.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        {lista.erro ? (
          <div className="vazio"><ListaErros erros={lista.erro} /></div>
        ) : !lista.dados ? (
          <p className="vazio carregando">Carregando…</p>
        ) : lista.dados.itens.length === 0 ? (
          <p className="vazio">{lista.dados.mensagem}</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th scope="col">Nome</th>
                <th scope="col">Categoria</th>
                <th scope="col">Estado de conservação</th>
                <th scope="col">Status</th>
                <th scope="col" className="acoes">Ações</th>
              </tr>
            </thead>
            <tbody>
              {lista.dados.itens.map(o => (
                <tr key={o.id}>
                  <td className="titulo-linha"><Link className="link" to={`/objetos/${o.id}`}>{o.nome}</Link></td>
                  <td data-rotulo="Categoria">{o.categoria}</td>
                  <td data-rotulo="Estado de conservação">{o.estado_conservacao}</td>
                  <td data-rotulo="Status"><TagStatus objeto={o} /></td>
                  <td className="acoes">
                    <button type="button" className="sec" onClick={() => setJanela({ tipo: 'editar', objeto: o })} aria-label={`Editar ${o.nome}`}>Editar</button>
                    <button type="button" className="perigo" onClick={() => setJanela({ tipo: 'excluir', objeto: o })} aria-label={`Excluir ${o.nome}`}>Excluir</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {(janela?.tipo === 'novo' || janela?.tipo === 'editar') && (
        <ModalObjeto
          objeto={janela.tipo === 'editar' ? janela.objeto : undefined}
          categorias={categorias}
          aoFechar={() => setJanela(null)}
          aoSalvar={lista.recarregar}
        />
      )}
      {janela?.tipo === 'excluir' && (
        <ModalConfirmar
          titulo="Excluir objeto"
          mensagem={confirmacaoExclusao(janela.objeto.nome)}
          aoConfirmar={() => excluir(janela.objeto)}
          aoFechar={() => setJanela(null)}
        />
      )}
    </>
  )
}
