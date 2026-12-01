import { useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../../api/cliente'
import { FotoObjeto } from '../../componentes/FotoObjeto'
import { ListaErros, ModalConfirmar } from '../../componentes/Modal'
import { useAviso } from '../../contexto/aviso'
import { useContaTrabalho } from '../../contexto/contaTrabalho'
import '../../estilos/inicio.css'
import '../../estilos/objetos.css'
import '../../estilos/peguei-emprestado.css'
import { useSessao, type Conta } from '../../sessao/contexto'
import { formatarData } from '../../util/datas'
import { useDados } from '../../util/useDados'
import { TagSituacao } from '../emprestimos/TagSituacao'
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

function EmAberto({ itens, mensagem }: { itens: ItemPegueiEmprestado[]; mensagem: string | null }) {
  return (
    <section className="abertos" aria-labelledby="t-pe-abertos">
      <h2 id="t-pe-abertos">Em aberto</h2>
      {itens.length === 0 ? (
        <p className="vazio">{mensagem}</p>
      ) : (
        <ul className="cartoes-emprestimo">
          {itens.map(e => (
            <li key={e.id}>
              <Link className="cartao-emprestimo" to={`/peguei-emprestado/${e.id}`}>
                <FotoDoPegado item={e} />
                <span className="corpo">
                  <span className="objeto">{e.objeto.nome}</span>
                  <span className="contato">de {e.dono.username}</span>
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

function Historico({ itens, mensagem }: { itens: ItemPegueiEmprestado[]; mensagem: string | null }) {
  return (
    <section className="historico-pegado" aria-labelledby="t-pe-historico">
      <h2 id="t-pe-historico">Histórico</h2>
      <div className="cartao tabela">
        {itens.length === 0 ? (
          <p className="vazio">{mensagem}</p>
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
                  <td className="titulo-linha"><Link className="link" to={`/peguei-emprestado/${e.id}`}>{e.objeto.nome}</Link></td>
                  <td data-rotulo="Dono">{e.dono.username}</td>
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

type Janela = 'codigo' | 'emprestar' | null

/**
 * Área "Peguei emprestado": o que a conta pegou emprestado dos donos que a convidaram, em aberto
 * (cartões como os do Início) e no histórico. Só leitura; o detalhe permite informar a devolução.
 */
export function PegueiEmprestado() {
  const { conta, atualizarConta } = useSessao()
  const { comConta } = useContaTrabalho()
  const avisar = useAviso()
  const lista = useDados<ListaPegueiEmprestado>(comConta('/peguei-emprestado'))
  const [janela, setJanela] = useState<Janela>(null)

  const botaoCodigo = (
    <button type="button" className="prim" onClick={() => setJanela('codigo')}>Tenho um código</button>
  )

  async function passarAEmprestar() {
    atualizarConta(await api<Conta>('/auth/quero-emprestar', { metodo: 'POST' }))
  }

  const dados = lista.dados
  return (
    <>
      <div className="cabeca">
        <h1>Peguei emprestado</h1>
        <div className="linha acoes-cabeca">
          {conta?.perfil === 'Contato' && (
            <button type="button" className="sec" onClick={() => setJanela('emprestar')}>Quero emprestar meus objetos</button>
          )}
          {botaoCodigo}
        </div>
      </div>
      {lista.erro ? (
        <ListaErros erros={lista.erro} />
      ) : !dados ? (
        <p className="carregando">Carregando…</p>
      ) : dados.mensagem_sem_ligacao ? (
        <div className="cartao sem-ligacao">
          <p>{dados.mensagem_sem_ligacao}</p>
          {botaoCodigo}
        </div>
      ) : (
        <>
          <EmAberto itens={dados.em_aberto.itens} mensagem={dados.em_aberto.mensagem} />
          <Historico itens={dados.historico.itens} mensagem={dados.historico.mensagem} />
        </>
      )}

      {janela === 'codigo' && (
        <ModalCodigo
          aoFechar={() => setJanela(null)}
          aoLigar={dono => {
            avisar(`Agora você vê o que pegou emprestado de ${dono}.`)
            lista.recarregar()
          }}
        />
      )}
      {janela === 'emprestar' && (
        <ModalConfirmar
          titulo="Quero emprestar meus objetos"
          mensagem="Sua conta passará a ter objetos, contatos e empréstimos. Continuar?"
          botao="Continuar"
          classeBotao="prim"
          aoConfirmar={passarAEmprestar}
          aoFechar={() => setJanela(null)}
        />
      )}
    </>
  )
}
