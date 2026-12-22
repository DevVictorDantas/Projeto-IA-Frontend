import { useId, useState } from 'react'
import { Link } from 'react-router-dom'
import { api, ErroApi } from '../../api/cliente'
import { FotoObjeto } from '../../componentes/FotoObjeto'
import { Icone } from '../../componentes/Icone'
import { ListaErros, ModalFormulario } from '../../componentes/Modal'
import { Avatar, CabecalhoPagina, EstadoVazio, Esqueleto } from '../../componentes/Visual'
import { useAviso } from '../../contexto/aviso'
import { useComunidade } from '../../contexto/comunidade'
import { podeConsultar } from '../../sessao/contexto'
import '../../estilos/comunidade.css'
import '../../estilos/objetos.css'
import { formatarData, formatarInstante } from '../../util/datas'
import { useDados } from '../../util/useDados'
import { CATEGORIAS } from '../objetos/comum'
import { FiltrosObjetos } from '../objetos/FiltrosObjetos'
import {
  SITUACOES_OBJETO, classeTagPedido, textoDias, type ItemVitrine, type ListaVitrine, type PedidoMeu, type SituacaoObjeto,
} from './tipos'

/** Situação sempre com texto (seção 10). */
function TagVitrine({ item }: { item: Pick<ItemVitrine, 'status' | 'atrasado'> }) {
  const classe = item.status === 'Disponível' ? 'disponivel' : item.status === 'Extraviado' ? 'extraviado' : item.atrasado ? 'atrasado' : 'emprestado'
  return <span className={`tag ${classe}`}>{item.status}</span>
}

function textoVolta(item: Pick<ItemVitrine, 'status' | 'volta_ate' | 'atrasado'>): string | null {
  if (item.status !== 'Emprestado' || !item.volta_ate) return null
  return `Volta até ${formatarData(item.volta_ate)}${item.atrasado ? ' (atrasado)' : ''}`
}

function MeusPedidos({ itens, aoCancelar }: { itens: PedidoMeu[]; aoCancelar: (id: string) => void }) {
  const idPainel = useId()
  const [aberto, setAberto] = useState(false)
  const { atual } = useComunidade()
  const comPegados = podeConsultar(atual, 'peguei_emprestado')
  return (
    <section className="meus-pedidos cartao" aria-labelledby={`${idPainel}-t`}>
      <h2 id={`${idPainel}-t`}>
        <button type="button" className="alternar-item" aria-expanded={aberto} aria-controls={idPainel} onClick={() => setAberto(a => !a)}>
          <span className={aberto ? 'seta-aberta' : ''}><Icone nome="seta" /></span>Meus pedidos ({itens.length})
        </button>
      </h2>
      <div id={idPainel} hidden={!aberto}>
        {aberto && (itens.length === 0 ? (
          <p className="vazio">Você ainda não fez pedidos</p>
        ) : (
          <ul className="lista-pedidos">
            {itens.map(p => (
              <li key={p.id} className="pedido">
                <Avatar nome={p.dono.username} tamanho="m" />
                <div className="corpo">
                  <span className="objeto">{p.objeto.nome}</span>
                  <span className="suave">
                    de {p.dono.username}{p.dias != null && <> — por {textoDias(p.dias)}</>} — pedido em {formatarInstante(p.pedido_em)}
                  </span>
                  {p.recado && <span className="recado-pedido">“{p.recado}”</span>}
                  <span className="situacao-linha"><span className="sr">Situação: </span><span className={`tag ${classeTagPedido(p.situacao)}`}>{p.situacao}</span></span>
                  {/* Pedido aprovado: virou empréstimo (vai para "Peguei emprestado") ou falta combinar a retirada. */}
                  {p.situacao === 'Aprovado' && (p.emprestimo ? (
                    <span className="situacao-recebido">
                      Emprestado para você
                      {comPegados && <> — <Link className="link" to="/peguei-emprestado">Ver em Peguei emprestado</Link></>}
                    </span>
                  ) : (
                    <span className="situacao-recebido">Aprovado — combine a retirada com {p.dono.username}</span>
                  ))}
                </div>
                {p.situacao === 'Pendente' && (
                  <button type="button" className="sec" onClick={() => aoCancelar(p.id)} aria-label={`Cancelar pedido de ${p.objeto.nome}`}>Cancelar pedido</button>
                )}
              </li>
            ))}
          </ul>
        ))}
      </div>
    </section>
  )
}

const MAX_RECADO = 200

/** "Dias" como número quando é um inteiro; senão o texto digitado, para a API validar e responder (RN112). */
function valorDias(texto: string): number | string {
  const t = texto.trim()
  return /^\d+$/.test(t) ? Number(t) : t
}

/** Janela do "Quero pegar" (RN112): por quantos dias (obrigatório) e recado opcional; erros da API aparecem nela. */
function ModalPedido({ item, aoFechar, aoEnviar }: {
  item: ItemVitrine
  aoFechar(): void
  aoEnviar(corpo: { dias: number | string; recado: string }): Promise<void>
}) {
  const idAjuda = useId()
  const idContador = useId()
  const [recado, setRecado] = useState('')
  return (
    <ModalFormulario
      titulo={`Quero pegar — ${item.nome}`}
      botao="Enviar pedido"
      rotuloFechar="Voltar"
      aoFechar={aoFechar}
      aoEnviar={async dados => aoEnviar({ dias: valorDias(String(dados.get('dias') ?? '')), recado })}
    >
      <p className="ajuda-pedido" id={idAjuda}>O pedido mostra seu interesse: o dono decide se aprova e combina a entrega com você.</p>
      <label>
        Por quantos dias você quer usar?
        <input type="number" name="dias" min={1} max={365} step={1} inputMode="numeric" required aria-describedby={idAjuda} />
      </label>
      <label>
        Recado para o dono (opcional)
        <textarea name="recado" maxLength={MAX_RECADO} value={recado} onChange={e => setRecado(e.target.value)} aria-describedby={idContador} />
      </label>
      <span className="dica-campo contador-recado" id={idContador} aria-live="polite">{recado.length}/{MAX_RECADO}</span>
    </ModalFormulario>
  )
}

function Acoes({ item, ocupado, aoPedir, aoCancelar }: {
  item: ItemVitrine
  ocupado: boolean
  aoPedir: (i: ItemVitrine) => void
  aoCancelar: (pedidoId: string) => void
}) {
  const pedido = item.meu_pedido
  return (
    <div className="acoes-vitrine">
      {pedido?.situacao === 'Pendente' && (
        <>
          <span className="situacao-pedido enviado"><Icone nome="check" />Pedido enviado</span>
          <button type="button" className="sec" disabled={ocupado} onClick={() => aoCancelar(pedido.id)} aria-label={`Cancelar pedido de ${item.nome}`}>Cancelar pedido</button>
        </>
      )}
      {pedido?.situacao === 'Aprovado' && <span className="situacao-pedido aprovado"><Icone nome="check" />Pedido aprovado — combine com o dono</span>}
      {pedido?.situacao === 'Recusado' && <span className="situacao-pedido recusado">Pedido recusado</span>}
      {item.pode_pedir && (
        <button type="button" className="prim" disabled={ocupado} onClick={() => aoPedir(item)} aria-label={`Quero pegar ${item.nome}`}><Icone nome="mao" />Quero pegar</button>
      )}
    </div>
  )
}

/** Vitrine: objetos de todos os membros aprovados da comunidade, com pedidos "Quero pegar" (sempre da conta da sessão). */
export function ObjetosComunidade() {
  const avisar = useAviso()
  const [situacoes, setSituacoes] = useState<SituacaoObjeto[]>([...SITUACOES_OBJETO])
  const [categoria, setCategoria] = useState('')
  const [busca, setBusca] = useState('')
  const [ocupado, setOcupado] = useState(false)
  const [pedindo, setPedindo] = useState<ItemVitrine | null>(null)

  const filtros = new URLSearchParams()
  situacoes.forEach(s => filtros.append('situacao', s))
  if (categoria) filtros.set('categoria', categoria)
  if (busca.trim()) filtros.set('busca', busca.trim())
  const query = filtros.toString()
  const lista = useDados<ListaVitrine>(`/comunidade/objetos${query ? `?${query}` : ''}`)
  const meus = useDados<{ itens: PedidoMeu[] }>('/pedidos/meus')
  const categorias = lista.dados?.categorias ?? CATEGORIAS

  function alternar(s: SituacaoObjeto, marcado: boolean) {
    setSituacoes(SITUACOES_OBJETO.filter(x => (x === s ? marcado : situacoes.includes(x))))
  }

  async function executar(acao: () => Promise<unknown>, sucesso: string) {
    setOcupado(true)
    try {
      await acao()
      avisar(sucesso)
    } catch (e) {
      avisar(e instanceof ErroApi ? e.mensagens.join(' ') : 'Não foi possível concluir', 'erro')
    } finally {
      setOcupado(false)
    }
    lista.recarregar()
    meus.recarregar()
  }

  /** Envia o pedido da janela; com erro, a ErroApi sobe e a janela mostra as mensagens (nada é salvo). */
  async function pedir(i: ItemVitrine, corpo: { dias: number | string; recado: string }) {
    await api(`/comunidade/objetos/${i.id}/pedidos`, { metodo: 'POST', corpo })
    avisar(`Pedido enviado para ${i.dono.username}.`)
    lista.recarregar()
    meus.recarregar()
  }
  const cancelar = (pedidoId: string) =>
    executar(() => api(`/pedidos/${pedidoId}/cancelamento`, { metodo: 'POST' }), 'Pedido cancelado.')

  const dados = lista.dados
  const disponiveis = dados ? dados.itens.filter(i => i.status === 'Disponível').length : 0
  const subtitulo = dados
    ? `${dados.itens.length} ${dados.itens.length === 1 ? 'objeto' : 'objetos'} · ${disponiveis} ${disponiveis === 1 ? 'disponível' : 'disponíveis'}`
    : 'Objetos dos membros da comunidade'

  return (
    <>
      <CabecalhoPagina icone="comunidade" titulo="Explorar comunidade" subtitulo={subtitulo} />
      {meus.dados && <MeusPedidos itens={meus.dados.itens} aoCancelar={cancelar} />}
      <FiltrosObjetos
        prefixo="v" busca={busca} aoBuscar={setBusca} categoria={categoria} aoEscolherCategoria={setCategoria}
        categorias={categorias} situacoes={situacoes} aoAlternar={alternar}
      />
      {lista.erro ? (
        <div className="cartao"><ListaErros erros={lista.erro} /></div>
      ) : !dados ? (
        <Esqueleto tipo="cartoes" linhas={6} />
      ) : dados.itens.length === 0 ? (
        <div className="cartao"><EstadoVazio icone="comunidade" mensagem={dados.mensagem ?? ''} /></div>
      ) : (
        <ul className="grade-objetos grade-vitrine">
          {dados.itens.map(i => {
            const volta = textoVolta(i)
            return (
              <li key={i.id} className={`cartao-objeto cartao-vitrine${i.seu ? ' seu' : ''}`}>
                <FotoObjeto
                  objeto={{ ...i, id: `vt:${i.id}` }}
                  caminho={`/comunidade/objetos/${i.id}/foto`}
                  alt={`Foto de ${i.nome}`}
                />
                <div className="corpo">
                  <span className="nome-objeto">{i.nome}</span>
                  <span className="detalhe-objeto-cartao">{i.categoria}</span>
                  <span className="dono-vitrine">
                    {i.seu ? <span className="selo-seu">Seu objeto</span> : <><Avatar nome={i.dono.username} tamanho="p" /><span>de {i.dono.username}</span></>}
                  </span>
                  <TagVitrine item={i} />
                  {volta && <span className={`volta-ate${i.atrasado ? ' atrasado' : ''}`}><Icone nome="relogio" />{volta}</span>}
                  {i.observacao && <span className="obs-vitrine">{i.observacao}</span>}
                  <Acoes item={i} ocupado={ocupado} aoPedir={setPedindo} aoCancelar={cancelar} />
                </div>
              </li>
            )
          })}
        </ul>
      )}
      {pedindo && <ModalPedido item={pedindo} aoFechar={() => setPedindo(null)} aoEnviar={corpo => pedir(pedindo, corpo)} />}
    </>
  )
}
