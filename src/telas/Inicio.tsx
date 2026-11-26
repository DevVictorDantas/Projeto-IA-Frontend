import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Icone } from '../componentes/Icone'
import { ListaErros } from '../componentes/Modal'
import { useContaTrabalho } from '../contexto/contaTrabalho'
import '../estilos/objetos.css'
import { useDados } from '../util/useDados'
import { ModalNovoEmprestimo } from './emprestimos/ModalNovoEmprestimo'

type ItemPainel = { emprestimo_id: string; objeto: string; contato: string; texto: string }
type Secao = { itens: ItemPainel[]; mensagem: string | null }
type Painel = { hoje: string; vencem_em_breve: Secao; atrasados: Secao }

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

/** Tela inicial — painel: vencem em breve (HU13, RN45–RN46) e atrasados (HU15, RN48), calculados ao abrir (RN44). */
export function Inicio() {
  const { comConta } = useContaTrabalho()
  const painel = useDados<Painel>(comConta('/painel'))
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
          <div className="grade2 painel">
            <Cartao classe="breve" id="t-breve" titulo="Vencem em breve" secao={painel.dados.vencem_em_breve} />
            <Cartao classe="atrasados" id="t-atr" titulo="Atrasados" secao={painel.dados.atrasados} />
          </div>
          <p className="nota">O painel é calculado quando a tela é aberta ou recarregada (RN44).</p>
        </>
      )}
      {novo && <ModalNovoEmprestimo aoFechar={() => setNovo(false)} />}
    </>
  )
}
