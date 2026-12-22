import { useState } from 'react'
import { Link } from 'react-router-dom'
import { FotoObjeto } from '../../componentes/FotoObjeto'
import { Icone } from '../../componentes/Icone'
import { ListaErros } from '../../componentes/Modal'
import { Avatar, CabecalhoPagina, EstadoVazio, Esqueleto, Pessoa } from '../../componentes/Visual'
import { useAviso } from '../../contexto/aviso'
import { useComunidade } from '../../contexto/comunidade'
import { useContaTrabalho } from '../../contexto/contaTrabalho'
import { useSessao } from '../../sessao/contexto'
import { chaveOculto, guardarOculto, lerOculto } from '../../util/ocultar'
import '../../estilos/inicio.css'
import '../../estilos/objetos.css'
import '../../estilos/peguei-emprestado.css'
import { formatarData } from '../../util/datas'
import { useDados } from '../../util/useDados'
import { LegendaSituacoes } from '../emprestimos/LegendaSituacoes'
import { TagSituacao } from '../emprestimos/TagSituacao'
import { useIrParaComunidade } from '../../sessao/useIrParaComunidade'
import { ModalCodigo } from './ModalCodigo'
import type { ItemPegueiEmprestado, ListaPegueiEmprestado } from './tipos'

/** Foto do objeto de um empréstimo de outra conta: vem por /peguei-emprestado/{id}/foto (cache com chave própria). */
export function FotoDoPegado({ item, classe }: { item: ItemPegueiEmprestado; classe?: string }) {
  const { comConta } = useContaTrabalho()
  return (
    <FotoObjeto
      objeto={{ ...item.objeto, id: `pe:${item.id}` }}
      caminho={comConta(`/peguei-emprestado/${item.id}/foto`)}
      alt={`Foto de ${item.objeto.nome}`}
      classe={classe}
    />
  )
}

/** Barra de cor do cartão: atrasado (vermelho), devolução informada (âmbar), vigente (verde). */
function tomDoPegado(e: ItemPegueiEmprestado) {
  if (e.situacao === 'Atrasado') return 'sit-atrasado'
  if (e.aviso_devolucao) return 'sit-informada'
  return 'sit-vigente'
}

function EmAberto({ itens, mensagem }: { itens: ItemPegueiEmprestado[]; mensagem: string | null }) {
  return (
    <section className="abertos" aria-labelledby="t-pe-abertos">
      <h2 id="t-pe-abertos">Em aberto</h2>
      {itens.length === 0 ? (
        <div className="cartao">
          <EstadoVazio icone="pegueiEmprestado" mensagem={mensagem ?? ''} />
        </div>
      ) : (
        <ul className="cartoes-emprestimo">
          {itens.map(e => (
            <li key={e.id}>
              <Link className={`cartao-emprestimo ${tomDoPegado(e)}`} to={`/peguei-emprestado/${e.id}`}>
                <FotoDoPegado item={e} />
                <span className="corpo">
                  <span className="objeto">{e.objeto.nome}</span>
                  <span className="contato"><Avatar nome={e.dono.username} tamanho="p" /><span>de {e.dono.username}</span></span>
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

function Historico({ itens, mensagem }: { itens: ItemPegueiEmprestado[]; mensagem: string | null }) {
  return (
    <section className="historico-pegado" aria-labelledby="t-pe-historico">
      <h2 id="t-pe-historico">Histórico</h2>
      <div className="cartao tabela">
        {itens.length === 0 ? (
          <EstadoVazio icone="relogio" mensagem={mensagem ?? ''} />
        ) : (
          <table>
            <thead>
              <tr>
                <th scope="col">Objeto</th>
                <th scope="col">Dono</th>
                <th scope="col">Data do empréstimo</th>
                <th scope="col">Prazo e devolução</th>
                <th scope="col">Situação</th>
              </tr>
            </thead>
            <tbody>
              {itens.map(e => (
                <tr key={e.id}>
                  <td className="titulo-linha">
                    <span className="objeto-linha">
                      <FotoDoPegado item={e} classe="mini" />
                      <Link className="link" to={`/peguei-emprestado/${e.id}`}>{e.objeto.nome}</Link>
                    </span>
                  </td>
                  <td data-rotulo="Dono"><Pessoa nome={e.dono.username} /></td>
                  <td data-rotulo="Data do empréstimo">{formatarData(e.data_emprestimo)}</td>
                  <td data-rotulo="Prazo e devolução">{e.texto_lista}</td>
                  <td data-rotulo="Situação"><TagSituacao emprestimo={e} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  )
}

/**
 * Cartão "Como funciona" do convidado (avaliação de usabilidade de 22/12), com "Ocultar" guardado por conta e
 * comunidade, como o "Primeiros passos" do Início.
 */
function ComoFunciona() {
  const { conta } = useSessao()
  const { atual } = useComunidade()
  const [, setVersao] = useState(0)
  if (!conta || !atual?.convidado) return null
  const chave = chaveOculto('como-funciona-oculto', conta.id, atual.id)
  if (lerOculto(chave)) return null
  return (
    <section className="cartao como-funciona" aria-labelledby="t-como-funciona">
      <div className="cab-passos">
        <h2 id="t-como-funciona">Como funciona</h2>
        <button type="button" className="sec" onClick={() => { guardarOculto(chave); setVersao(v => v + 1) }}>Ocultar</button>
      </div>
      <p>
        Aqui aparece o que você pegou emprestado de quem te convidou. Quando devolver, abra o empréstimo e toque em
        "Informar devolução", com uma foto do objeto — o dono confirma do lado dele. O prazo e os avisos de atraso
        aparecem em cada empréstimo. Recebeu o código de outro dono? Use "Tenho um código".
      </p>
    </section>
  )
}

type Janela = 'codigo' | null

/**
 * Área "Peguei emprestado": o que a conta pegou emprestado dos donos que a convidaram, em aberto
 * (cartões como os do Início) e no histórico. Só leitura; o detalhe permite informar a devolução.
 */
export function PegueiEmprestado() {
  const { comConta } = useContaTrabalho()
  const avisar = useAviso()
  const lista = useDados<ListaPegueiEmprestado>(comConta('/peguei-emprestado'))
  const [janela, setJanela] = useState<Janela>(null)
  const irParaComunidade = useIrParaComunidade()

  const botaoCodigo = (
    <button type="button" className="prim" onClick={() => setJanela('codigo')}>Tenho um código</button>
  )

  const dados = lista.dados
  return (
    <>
      <CabecalhoPagina
        icone="pegueiEmprestado"
        titulo="Peguei emprestado"
        subtitulo="O que você pegou emprestado e o histórico das devoluções"
      >
        {botaoCodigo}
      </CabecalhoPagina>
      <ComoFunciona />
      {lista.erro ? (
        <ListaErros erros={lista.erro} />
      ) : !dados ? (
        <Esqueleto linhas={3} tipo="cartoes" />
      ) : dados.mensagem_sem_ligacao ? (
        <div className="cartao sem-ligacao">
          <EstadoVazio icone="mao" mensagem={dados.mensagem_sem_ligacao}>{botaoCodigo}</EstadoVazio>
        </div>
      ) : (
        <>
          <div className="legenda-pegado"><LegendaSituacoes comCancelado={false} /></div>
          <EmAberto itens={dados.em_aberto.itens} mensagem={dados.em_aberto.mensagem} />
          <Historico itens={dados.historico.itens} mensagem={dados.historico.mensagem} />
        </>
      )}

      {janela === 'codigo' && (
        <ModalCodigo
          aoFechar={() => setJanela(null)}
          aoLigar={async ({ comunidade, dono }) => {
            // A conta pode ter ganhado acesso novo: recarrega a sessão e, se o código é de outra comunidade, troca para ela.
            await irParaComunidade(comunidade.id)
            avisar(`Agora você vê o que pegou emprestado de ${dono.username}.`)
            lista.recarregar()
          }}
        />
      )}
    </>
  )
}
