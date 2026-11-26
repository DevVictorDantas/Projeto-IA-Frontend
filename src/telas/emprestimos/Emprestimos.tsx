import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Icone } from '../../componentes/Icone'
import { ListaErros } from '../../componentes/Modal'
import { useContaTrabalho } from '../../contexto/contaTrabalho'
import { formatarData } from '../../util/datas'
import { useDados } from '../../util/useDados'
import { caminhoLista, guardarFiltro, lerFiltro } from './filtro'
import { ModalNovoEmprestimo } from './ModalNovoEmprestimo'
import { TagSituacao } from './TagSituacao'
import { SITUACOES, type ListaEmprestimos, type SituacaoFiltro } from './tipos'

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
      <div className="cabeca">
        <h1>Empréstimos</h1>
        <button type="button" className="prim" onClick={() => setNovo(true)}>
          <Icone nome="mais" />Novo empréstimo
        </button>
      </div>
      <div className="cartao tabela">
        <form noValidate className="barra-filtros" onSubmit={e => e.preventDefault()}>
          <fieldset className="filtro-situacao">
            <legend>Situação</legend>
            {SITUACOES.map(s => (
              <label key={s} className="check">
                <input type="checkbox" checked={filtro.includes(s)} onChange={e => alternar(s, e.target.checked)} /> {s}
              </label>
            ))}
          </fieldset>
        </form>
        {lista.erro && <div className="vazio"><ListaErros erros={lista.erro} /></div>}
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
                  <td className="titulo-linha"><button type="button" className="link" onClick={() => navegar(`/emprestimos/${e.id}`)}>{e.objeto.nome}</button></td>
                  <td data-rotulo="Contato">{e.contato.nome}</td>
                  <td data-rotulo="Data do empréstimo">{formatarData(e.data_emprestimo)}</td>
                  <td data-rotulo="Data limite">{e.texto_lista}</td>
                  <td data-rotulo="Situação"><TagSituacao emprestimo={e} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="vazio">{lista.dados.mensagem}</p>
        ))}
      </div>
      {novo && (
        <ModalNovoEmprestimo aoFechar={() => setNovo(false)} />
      )}
    </>
  )
}
