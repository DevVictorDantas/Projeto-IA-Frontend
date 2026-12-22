import { useState } from 'react'
import { Link } from 'react-router-dom'
import { api, ErroApi } from '../../api/cliente'
import { FotoObjeto } from '../../componentes/FotoObjeto'
import { Icone } from '../../componentes/Icone'
import { Avatar } from '../../componentes/Visual'
import { useAviso } from '../../contexto/aviso'
import { useComunidade } from '../../contexto/comunidade'
import { useContaTrabalho } from '../../contexto/contaTrabalho'
import { podeConsultar } from '../../sessao/contexto'
import '../../estilos/comunidade.css'
import '../../estilos/objetos.css'
import { formatarInstante } from '../../util/datas'
import { useDados } from '../../util/useDados'
import { ModalRegistrarEmprestimo, type ModoEmprestarPedido } from './ModalRegistrarEmprestimo'
import { classeTagPedido, textoDias, type PedidoRecebido } from './tipos'

/**
 * Pedidos "Quero pegar" feitos aos objetos da conta de trabalho. `consulta` é a query de
 * GET /pedidos/recebidos (ex.: "situacao=Pendente" ou "objeto=<id>"). Sem itens (ou com erro), não mostra nada.
 * "Aprovar" abre "Aprovar e emprestar" (POST /pedidos/{id}/aprovacao), que aprova e já cria o empréstimo; com o
 * objeto fora de "Disponível", só "Recusar" e a nota "Dá para aprovar quando o objeto voltar.".
 * Pedido Aprovado sem empréstimo (antigo ou com o empréstimo cancelado): "Registrar empréstimo"
 * (POST /pedidos/{id}/emprestimo); com empréstimo: "Empréstimo registrado" e "Ver empréstimo". `aoRegistrar` avisa
 * a tela (ex.: o detalhe do objeto recarrega a situação e o histórico).
 */
export function PedidosRecebidos({ consulta, titulo, id, comFoto = true, aoRegistrar }: {
  consulta: string
  titulo: string
  id: string
  comFoto?: boolean
  aoRegistrar?(): void
}) {
  const { comConta } = useContaTrabalho()
  const { atual } = useComunidade()
  const avisar = useAviso()
  const lista = useDados<{ itens: PedidoRecebido[] }>(comConta(`/pedidos/recebidos?${consulta}`))
  const itens = lista.dados?.itens ?? []
  const [janelaAberta, setJanelaAberta] = useState<{ pedido: PedidoRecebido; modo: ModoEmprestarPedido } | null>(null)
  // Mesmo critério dos outros "Novo empréstimo"/"Emprestar": a conta mexe com empréstimos nesta comunidade.
  const podeRegistrar = !!atual && !atual.convidado && podeConsultar(atual, 'emprestimos')

  async function recusar(p: PedidoRecebido) {
    try {
      await api(comConta(`/pedidos/${p.id}/recusa`), { metodo: 'POST' })
      avisar(`Pedido de ${p.solicitante.username} recusado.`)
    } catch (e) {
      avisar(e instanceof ErroApi ? e.mensagens.join(' ') : 'Não foi possível responder ao pedido', 'erro')
    }
    lista.recarregar()
  }

  function registrado(p: PedidoRecebido, modo: ModoEmprestarPedido, emprestimoId: string) {
    const texto = `Empréstimo registrado para ${p.solicitante.username}.`
    avisar(modo === 'aprovar' ? `Pedido aprovado. ${texto}` : texto, 'ok', undefined, { para: `/emprestimos/${emprestimoId}`, rotulo: 'Ver empréstimo' })
    lista.recarregar()
    aoRegistrar?.()
  }

  const janela = janelaAberta && (
    <ModalRegistrarEmprestimo
      pedido={janelaAberta.pedido}
      modo={janelaAberta.modo}
      aoFechar={() => setJanelaAberta(null)}
      aoRegistrar={id => registrado(janelaAberta.pedido, janelaAberta.modo, id)}
    />
  )
  // Sem itens (ex.: no Início, o pedido aprovado sai da lista de pendentes), só a janela, se aberta.
  // A janela fica sempre no mesmo lugar da árvore, para não ser recriada quando a lista esvazia.
  return (
    <>
    {itens.length > 0 && <section className="pedidos-recebidos" aria-labelledby={id}>
      <h2 id={id} className="titulo-secao"><Icone nome="mao" />{titulo}</h2>
      <ul className="lista-pedidos">
        {itens.map(p => (
          <li key={p.id} className={`cartao pedido pedido-${p.situacao === 'Pendente' ? 'aberto' : 'respondido'}`}>
            {comFoto && <FotoObjeto objeto={p.objeto} classe="mini" />}
            <Avatar nome={p.solicitante.username} tamanho="m" />
            <div className="corpo">
              <span className="objeto">{p.objeto.nome}</span>
              <span>{p.solicitante.username} quer pegar{p.dias != null && ` por ${textoDias(p.dias)}`}</span>
              {p.recado && <span className="recado-pedido">“{p.recado}”</span>}
              <span className="suave">Pedido em {formatarInstante(p.pedido_em)}</span>
              <span className="situacao-linha">
                <span className={`tag ${classeTagPedido(p.situacao)}`}>{p.situacao}</span>
                {p.situacao !== 'Pendente' && p.respondido_em && (
                  <span className="suave"> em {formatarInstante(p.respondido_em)}</span>
                )}
              </span>
            </div>
            {p.situacao === 'Aprovado' && (p.emprestimo ? (
              <div className="botoes-pedido emprestimo-do-pedido">
                <span className="suave">Empréstimo registrado</span>
                <Link className="link" to={`/emprestimos/${p.emprestimo.id}`} aria-label={`Ver empréstimo de ${p.objeto.nome} para ${p.solicitante.username}`}>Ver empréstimo</Link>
              </div>
            ) : podeRegistrar && (
              <div className="botoes-pedido">
                <button type="button" className="prim" onClick={() => setJanelaAberta({ pedido: p, modo: 'registrar' })} aria-label={`Registrar empréstimo de ${p.objeto.nome} para ${p.solicitante.username}`}>
                  <Icone nome="mais" />Registrar empréstimo
                </button>
              </div>
            ))}
            {p.situacao === 'Pendente' && (
              <div className="botoes-pedido">
                {!podeRegistrar ? null : p.objeto.status === 'Disponível' ? (
                  <button type="button" className="prim" onClick={() => setJanelaAberta({ pedido: p, modo: 'aprovar' })} aria-label={`Aprovar pedido de ${p.solicitante.username} para ${p.objeto.nome}`}><Icone nome="check" />Aprovar</button>
                ) : (
                  <span className="suave nota-aprovar">Dá para aprovar quando o objeto voltar.</span>
                )}
                <button type="button" className="sec" onClick={() => recusar(p)} aria-label={`Recusar pedido de ${p.solicitante.username} para ${p.objeto.nome}`}>Recusar</button>
              </div>
            )}
          </li>
        ))}
      </ul>
    </section>}
    {janela}
    </>
  )
}
