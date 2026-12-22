import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FotoObjeto } from '../../componentes/FotoObjeto'
import { Icone } from '../../componentes/Icone'
import { ListaErros } from '../../componentes/Modal'
import { CabecalhoPagina, EstadoVazio, Esqueleto, Pessoa } from '../../componentes/Visual'
import { useContaTrabalho } from '../../contexto/contaTrabalho'
import { formatarData } from '../../util/datas'
import { useDados } from '../../util/useDados'
import { caminhoLista, guardarFiltro, lerFiltro } from './filtro'
import { LegendaSituacoes } from './LegendaSituacoes'
import { ModalNovoEmprestimo } from './ModalNovoEmprestimo'
import { TagSituacao } from './TagSituacao'
import { SITUACOES, type ListaEmprestimos, type SituacaoFiltro } from './tipos'
import '../../estilos/emprestimos.css'

function contagem(n: number): string {
  return n === 1 ? '1 empréstimo listado' : `${n} empréstimos listados`
}

/** HU12 — Listar e filtrar empréstimos (RN42; filtro guardado: FORA DA ESPEC, substitui a RN43). */
export function Emprestimos() {
  const { comConta } = useContaTrabalho()
  const navegar = useNavigate()
  const [filtro, setFiltro] = useState<SituacaoFiltro[]>(lerFiltro)
  const [novo, setNovo] = useState(false)
  const lista = useDados<ListaEmprestimos>(comConta(caminhoLista(filtro)))

  function alternar(situacao: SituacaoFiltro, marcado: boolean) {
    const novoFiltro = SITUACOES.filter(s => (s === situacao ? marcado : filtro.includes(s)))
    setFiltro(novoFiltro)
    guardarFiltro(novoFiltro)
  }

  const itens = lista.dados?.itens ?? []
  return (
    <>
      <CabecalhoPagina
        icone="emprestimos"
        titulo="Emprestei"
        subtitulo={lista.dados ? contagem(itens.length) : undefined}
      >
        <button type="button" className="prim" onClick={() => setNovo(true)}>
          <Icone nome="mais" />Novo empréstimo
        </button>
      </CabecalhoPagina>
      <div className="cartao tabela lista-emprestimos">
        <form noValidate className="barra-filtros" onSubmit={e => e.preventDefault()}>
          {/* Situações como "chips": continuam caixas de seleção (mesma semântica e teclado), só o visual muda */}
          <fieldset className="filtro-situacao chips-situacao">
            <legend>Situação</legend>
            {SITUACOES.map(s => (
              <label key={s} className={`check chip chip-${s.toLowerCase()}`}>
                <input type="checkbox" checked={filtro.includes(s)} onChange={e => alternar(s, e.target.checked)} />
                <span className="chip-marca" aria-hidden="true"><Icone nome="check" /></span>
                {s}
              </label>
            ))}
          </fieldset>
          <LegendaSituacoes />
        </form>
        {lista.erro && <div className="vazio"><ListaErros erros={lista.erro} /></div>}
        {!lista.dados && !lista.erro && <div className="esqueleto-lista"><Esqueleto linhas={4} /></div>}
        {lista.dados && (itens.length ? (
          <table>
            <thead>
              <tr>
                <th scope="col">Objeto</th>
                <th scope="col">Contato</th>
                <th scope="col">Data do empréstimo</th>
                <th scope="col">Data limite</th>
                <th scope="col">Situação</th>
              </tr>
            </thead>
            <tbody>
              {itens.map(e => (
                <tr key={e.id}>
                  <td className="titulo-linha">
                    <span className="objeto-linha">
                      {/* miniatura decorativa: o nome do objeto vem no botão ao lado */}
                      <FotoObjeto objeto={e.objeto} classe="miniatura-objeto" alt="" />
                      <button type="button" className="link" onClick={() => navegar(`/emprestimos/${e.id}`)}>{e.objeto.nome}</button>
                    </span>
                  </td>
                  <td data-rotulo="Contato"><Pessoa nome={e.contato.nome} /></td>
                  <td data-rotulo="Data do empréstimo" className="num">{formatarData(e.data_emprestimo)}</td>
                  <td data-rotulo="Data limite">{e.texto_lista}</td>
                  <td data-rotulo="Situação"><TagSituacao emprestimo={e} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <EstadoVazio icone="emprestimos" mensagem={lista.dados.mensagem ?? ''} />
        ))}
      </div>
      {novo && (
        <ModalNovoEmprestimo aoFechar={() => setNovo(false)} />
      )}
    </>
  )
}
