import { useState } from 'react'
import { Link } from 'react-router-dom'
import { FotoObjeto } from '../componentes/FotoObjeto'
import { Icone } from '../componentes/Icone'
import { ListaErros } from '../componentes/Modal'
import { useComunidade } from '../contexto/comunidade'
import { useContaTrabalho } from '../contexto/contaTrabalho'
import '../estilos/inicio.css'
import '../estilos/objetos.css'
import { useDados } from '../util/useDados'
import { ModalNovoEmprestimo } from './emprestimos/ModalNovoEmprestimo'
import { TagSituacao } from './emprestimos/TagSituacao'
import type { ListaEmprestimos } from './emprestimos/tipos'

type ItemPainel = { emprestimo_id: string; objeto: string; contato: string; texto: string }
type Secao = { itens: ItemPainel[]; mensagem: string | null }
type Painel = { hoje: string; vencem_em_breve: Secao; atrasados: Secao; cadastros_pendentes?: number }

/** O texto vem pronto da API; o trecho "objeto com contato" vira o link para o empréstimo, como no protótipo. */
function Item({ item }: { item: ItemPainel }) {
  const quem = `${item.objeto} com ${item.contato}`
  const resto = item.texto.startsWith(quem) ? item.texto.slice(quem.length) : null
  return (
    <li>
      <Link className="link" to={`/emprestimos/${item.emprestimo_id}`}>{resto === null ? item.texto : quem}</Link>
      {resto}
    </li>
  )
}

function Cartao({ classe, id, titulo, secao }: { classe: string; id: string; titulo: string; secao: Secao }) {
  return (
    <section className={`cartao ${classe}`} aria-labelledby={id}>
      <div className="cab-sec">
        <span className="ponto" aria-hidden="true"></span>
        <h2 id={id}>{titulo}</h2>
        <span className="contador" aria-label={`${secao.itens.length} na lista`}>{secao.itens.length}</span>
      </div>
      {secao.itens.length ? (
        <ul>{secao.itens.map(i => <Item key={i.emprestimo_id} item={i} />)}</ul>
      ) : (
        <p className="vazio">{secao.mensagem}</p>
      )}
    </section>
  )
}

const MSG_SEM_ABERTOS = 'Nenhum empréstimo em aberto'  // RN80

/** RN80 — um cartão por empréstimo vigente ou atrasado, com a foto do objeto (RN79), na ordem da data limite. */
function EmprestimosEmAberto() {
  const { comConta } = useContaTrabalho()
  const lista = useDados<ListaEmprestimos>(comConta('/emprestimos?situacao=Vigente&situacao=Atrasado'))
  return (
    <section className="abertos" aria-labelledby="t-abertos">
      <h2 id="t-abertos">Empréstimos em aberto</h2>
      {lista.erro ? (
        <ListaErros erros={lista.erro} />
      ) : !lista.dados ? (
        <p className="carregando">Carregando…</p>
      ) : lista.dados.itens.length === 0 ? (
        <p className="vazio">{MSG_SEM_ABERTOS}</p>
      ) : (
        <ul className="cartoes-emprestimo">
          {lista.dados.itens.map(e => (
            <li key={e.id}>
              <Link className="cartao-emprestimo" to={`/emprestimos/${e.id}`}>
                <FotoObjeto objeto={e.objeto} />
                <span className="corpo">
                  <span className="objeto">{e.objeto.nome}</span>
                  <span className="contato">com {e.contato.nome}</span>
                  <span className="prazo">{e.texto_lista}</span>
                  <TagSituacao emprestimo={e} />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

/** Tela inicial — painel: vencem em breve (HU13, RN45–RN46) e atrasados (HU15, RN48), calculados ao abrir (RN44). */
export function Inicio() {
  const { comConta } = useContaTrabalho()
  const painel = useDados<Painel>(comConta('/painel'))
  const { admin } = useComunidade()
  const [novo, setNovo] = useState(false)

  return (
    <>
      <div className="cabeca">
        <h1>Início</h1>
        <button type="button" className="prim" onClick={() => setNovo(true)}>
          <Icone nome="mais" />Novo empréstimo
        </button>
      </div>
      {painel.erro ? (
        <ListaErros erros={painel.erro} />
      ) : !painel.dados ? (
        <p className="carregando">Carregando…</p>
      ) : (
        <>
          {admin && (painel.dados.cadastros_pendentes ?? 0) > 0 && (
            <p className="aviso-pendentes">
              <Link className="link" to="/membros">
                {painel.dados.cadastros_pendentes === 1 ? '1 cadastro aguardando aprovação' : `${painel.dados.cadastros_pendentes} cadastros aguardando aprovação`}
              </Link>
            </p>
          )}
          <div className="grade2 painel">
            <Cartao classe="breve" id="t-breve" titulo="Vencem em breve" secao={painel.dados.vencem_em_breve} />
            <Cartao classe="atrasados" id="t-atr" titulo="Atrasados" secao={painel.dados.atrasados} />
          </div>
          <p className="nota">O painel é calculado quando a tela é aberta ou recarregada (RN44).</p>
        </>
      )}
      <EmprestimosEmAberto />
      {novo && <ModalNovoEmprestimo aoFechar={() => setNovo(false)} />}
    </>
  )
}
