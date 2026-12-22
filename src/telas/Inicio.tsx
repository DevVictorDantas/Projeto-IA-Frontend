import { useState } from 'react'
import { Link } from 'react-router-dom'
import { FotoObjeto } from '../componentes/FotoObjeto'
import { Icone, type NomeIcone } from '../componentes/Icone'
import { ListaErros } from '../componentes/Modal'
import { Avatar, CabecalhoPagina, EstadoVazio, Esqueleto, Indicador } from '../componentes/Visual'
import { useComunidade } from '../contexto/comunidade'
import { useContaTrabalho } from '../contexto/contaTrabalho'
import '../estilos/inicio.css'
import '../estilos/objetos.css'
import { useDados, type Dados } from '../util/useDados'
import { PedidosRecebidos } from './comunidade/PedidosRecebidos'
import { PrimeirosPassos } from './PrimeirosPassos'
import { ModalNovoEmprestimo } from './emprestimos/ModalNovoEmprestimo'
import { TagSituacao } from './emprestimos/TagSituacao'
import type { ItemEmprestimo, ListaEmprestimos } from './emprestimos/tipos'

type ItemPainel = { emprestimo_id: string; objeto: string; contato: string; texto: string }
type Secao = { itens: ItemPainel[]; mensagem: string | null }
type Painel = { hoje: string; vencem_em_breve: Secao; atrasados: Secao; cadastros_pendentes?: number }

/** "2026-11-15" → "domingo, 15 de novembro de 2026" (sem fuso: a data já vem pronta da API). */
function dataPorExtenso(iso: string) {
  const [ano, mes, dia] = iso.slice(0, 10).split('-').map(Number)
  if (!ano || !mes || !dia) return iso
  return new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
    .format(new Date(ano, mes - 1, dia))
}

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

function Cartao({ classe, id, titulo, secao, icone }: {
  classe: string; id: string; titulo: string; secao: Secao; icone: NomeIcone
}) {
  return (
    <section className={`cartao ${classe}`} aria-labelledby={id}>
      <div className="cab-sec">
        <span className="selo-sec" aria-hidden="true"><Icone nome={icone} /></span>
        <h2 id={id}>{titulo}</h2>
        <span className="contador" aria-label={`${secao.itens.length} na lista`}>{secao.itens.length}</span>
      </div>
      {secao.itens.length ? (
        <ul>{secao.itens.map(i => <Item key={i.emprestimo_id} item={i} />)}</ul>
      ) : (
        <EstadoVazio icone="check" mensagem={secao.mensagem ?? ''} />
      )}
    </section>
  )
}

const MSG_SEM_ABERTOS = 'Nenhum empréstimo em aberto'  // RN80

/** Cor da barra do cartão: atrasado (vermelho), devolução informada (âmbar), vigente (verde). Texto da tag continua indicando a situação. */
function tomDoCartao(e: ItemEmprestimo) {
  if (e.situacao === 'Atrasado') return 'sit-atrasado'
  if (e.aviso_devolucao) return 'sit-informada'
  return 'sit-vigente'
}

/** RN80 — um cartão por empréstimo vigente ou atrasado, com a foto do objeto (RN79), na ordem da data limite. */
function EmprestimosEmAberto({ lista }: { lista: Dados<ListaEmprestimos> }) {
  return (
    <section className="abertos" aria-labelledby="t-abertos">
      <h2 id="t-abertos">Empréstimos em aberto</h2>
      {lista.erro ? (
        <ListaErros erros={lista.erro} />
      ) : !lista.dados ? (
        <Esqueleto linhas={3} tipo="cartoes" />
      ) : lista.dados.itens.length === 0 ? (
        <div className="cartao">
          <EstadoVazio icone="emprestimos" mensagem={MSG_SEM_ABERTOS} />
        </div>
      ) : (
        <ul className="cartoes-emprestimo">
          {lista.dados.itens.map(e => (
            <li key={e.id}>
              <Link className={`cartao-emprestimo ${tomDoCartao(e)}`} to={`/emprestimos/${e.id}`}>
                <FotoObjeto objeto={e.objeto} />
                <span className="corpo">
                  <span className="objeto">{e.objeto.nome}</span>
                  <span className="contato"><Avatar nome={e.contato.nome} tamanho="p" /><span>com {e.contato.nome}</span></span>
                  <span className="prazo"><Icone nome="calendario" /><span>{e.texto_lista}</span></span>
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
  const abertos = useDados<ListaEmprestimos>(comConta('/emprestimos?situacao=Vigente&situacao=Atrasado'))
  const { admin } = useComunidade()
  const [novo, setNovo] = useState(false)
  const p = painel.dados

  return (
    <>
      <CabecalhoPagina
        icone="inicio"
        titulo="Início"
        subtitulo={p ? <>Hoje é {dataPorExtenso(p.hoje)}</> : 'Seu painel de empréstimos'}
      >
        <button type="button" className="prim" onClick={() => setNovo(true)}>
          <Icone nome="mais" />Novo empréstimo
        </button>
      </CabecalhoPagina>
      <PrimeirosPassos abertos={abertos} aoNovoEmprestimo={() => setNovo(true)} />
      {painel.erro ? (
        <ListaErros erros={painel.erro} />
      ) : !p ? (
        <Esqueleto linhas={4} />
      ) : (
        <>
          {/* Números do que já foi carregado (painel + lista em aberto); nenhum pedido a mais. */}
          <div className="indicadores" aria-label="Resumo">
            <Indicador icone="emprestimos" rotulo="Emprestados agora" valor={abertos.dados ? abertos.dados.itens.length : '—'} />
            <Indicador icone="alerta" rotulo="Atrasados" valor={p.atrasados.itens.length} tom="vermelho" />
            <Indicador icone="relogio" rotulo="Vencem em breve" valor={p.vencem_em_breve.itens.length} tom="ambar" />
          </div>
          {admin && (p.cadastros_pendentes ?? 0) > 0 && (
            <p className="aviso-pendentes">
              <Icone nome="contas" />
              <Link className="link" to="/membros">
                {p.cadastros_pendentes === 1 ? '1 cadastro aguardando aprovação' : `${p.cadastros_pendentes} cadastros aguardando aprovação`}
              </Link>
            </p>
          )}
          <div className="grade2 painel">
            <Cartao classe="breve" id="t-breve" titulo="Vencem em breve" secao={p.vencem_em_breve} icone="relogio" />
            <Cartao classe="atrasados" id="t-atr" titulo="Atrasados" secao={p.atrasados} icone="alerta" />
          </div>
          <p className="nota">O painel é calculado quando a tela é aberta ou recarregada (RN44).</p>
        </>
      )}
      <PedidosRecebidos
        consulta="situacao=Pendente" titulo="Pedidos para os seus objetos" id="t-pedidos"
        aoRegistrar={() => { painel.recarregar(); abertos.recarregar() }}
      />
      <EmprestimosEmAberto lista={abertos} />
      {novo && <ModalNovoEmprestimo aoFechar={() => setNovo(false)} />}
    </>
  )
}
