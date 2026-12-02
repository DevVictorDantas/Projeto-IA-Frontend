import { api, ErroApi } from '../../api/cliente'
import { FotoObjeto } from '../../componentes/FotoObjeto'
import { Icone } from '../../componentes/Icone'
import { Avatar } from '../../componentes/Visual'
import { useAviso } from '../../contexto/aviso'
import { useContaTrabalho } from '../../contexto/contaTrabalho'
import '../../estilos/comunidade.css'
import '../../estilos/objetos.css'
import { formatarInstante } from '../../util/datas'
import { useDados } from '../../util/useDados'
import { classeTagPedido, type PedidoRecebido } from './tipos'

/**
 * Pedidos "Quero pegar" feitos aos objetos da conta de trabalho. `consulta` é a query de
 * GET /pedidos/recebidos (ex.: "situacao=Pendente" ou "objeto=<id>"). Sem itens (ou com erro), não mostra nada.
 */
export function PedidosRecebidos({ consulta, titulo, id, comFoto = true }: {
  consulta: string
  titulo: string
  id: string
  comFoto?: boolean
}) {
  const { comConta } = useContaTrabalho()
  const avisar = useAviso()
  const lista = useDados<{ itens: PedidoRecebido[] }>(comConta(`/pedidos/recebidos?${consulta}`))
  const itens = lista.dados?.itens ?? []

  async function responder(p: PedidoRecebido, acao: 'aprovacao' | 'recusa') {
    try {
      await api(comConta(`/pedidos/${p.id}/${acao}`), { metodo: 'POST' })
      avisar(acao === 'aprovacao' ? `Pedido de ${p.solicitante.username} aprovado.` : `Pedido de ${p.solicitante.username} recusado.`)
    } catch (e) {
      avisar(e instanceof ErroApi ? e.mensagens.join(' ') : 'Não foi possível responder ao pedido', 'erro')
    }
    lista.recarregar()
  }

  if (itens.length === 0) return null
  return (
    <section className="pedidos-recebidos" aria-labelledby={id}>
      <h2 id={id} className="titulo-secao"><Icone nome="mao" />{titulo}</h2>
      <ul className="lista-pedidos">
        {itens.map(p => (
          <li key={p.id} className={`cartao pedido pedido-${p.situacao === 'Pendente' ? 'aberto' : 'respondido'}`}>
            {comFoto && <FotoObjeto objeto={p.objeto} classe="mini" />}
            <Avatar nome={p.solicitante.username} tamanho="m" />
            <div className="corpo">
              <span className="objeto">{p.objeto.nome}</span>
              <span>{p.solicitante.username} quer pegar</span>
              <span className="suave">Pedido em {formatarInstante(p.pedido_em)}</span>
              <span className="situacao-linha">
                <span className={`tag ${classeTagPedido(p.situacao)}`}>{p.situacao}</span>
                {p.situacao !== 'Pendente' && p.respondido_em && (
                  <span className="suave"> em {formatarInstante(p.respondido_em)}</span>
                )}
              </span>
            </div>
            {p.situacao === 'Pendente' && (
              <div className="botoes-pedido">
                <button type="button" className="prim" onClick={() => responder(p, 'aprovacao')} aria-label={`Aprovar pedido de ${p.solicitante.username} para ${p.objeto.nome}`}><Icone nome="check" />Aprovar</button>
                <button type="button" className="sec" onClick={() => responder(p, 'recusa')} aria-label={`Recusar pedido de ${p.solicitante.username} para ${p.objeto.nome}`}>Recusar</button>
              </div>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}
