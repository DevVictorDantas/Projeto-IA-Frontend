import { useState } from 'react'
import { ErroApi, MSG_SEM_SERVIDOR, api } from '../../api/cliente'
import { Icone } from '../../componentes/Icone'
import { ListaErros, ModalConfirmar } from '../../componentes/Modal'
import { CabecalhoPagina, Esqueleto, EstadoVazio, NomeDaConta, Pessoa } from '../../componentes/Visual'
import { useAviso } from '../../contexto/aviso'
import { useContaTrabalho } from '../../contexto/contaTrabalho'
import '../../estilos/contatos.css'
import { formatarInstante } from '../../util/datas'
import { useDados } from '../../util/useDados'
import { MSG_DESCADASTRADO, ModalContato } from './ModalContato'
import { ModalConvite } from './ModalConvite'
import type { ContatoItem, Convite, ListaContatos } from './tipos'

const MSG_EM_ABERTO = 'Este contato tem empréstimo em aberto e não pode ser excluído' // RN11, HU07

type Janela =
  | { tipo: 'novo' }
  | { tipo: 'editar'; contato: ContatoItem }
  | { tipo: 'excluir'; contato: ContatoItem }
  | { tipo: 'convite'; contato: ContatoItem; convite: Convite }
  | { tipo: 'desfazer'; contato: ContatoItem }
  | null

/** HU06 e HU07 — lista de contatos, com cadastro, edição e exclusão. */
export function Contatos() {
  const { comConta } = useContaTrabalho()
  const avisar = useAviso()
  const lista = useDados<ListaContatos>(comConta('/contatos'))
  const [janela, setJanela] = useState<Janela>(null)

  function excluir(contato: ContatoItem) {
    // RN11: com empréstimo em aberto, nem pede confirmação (como no protótipo). A API confere de novo.
    if (contato.emprestimos_em_aberto > 0) avisar(MSG_EM_ABERTO, 'erro')
    else setJanela({ tipo: 'excluir', contato })
  }

  /** Sem convite vigente, já gera o código; com convite vigente, só mostra (trocar é na janela). */
  async function abrirConvite(contato: ContatoItem) {
    if (contato.convite) {
      setJanela({ tipo: 'convite', contato, convite: contato.convite })
      return
    }
    try {
      const convite = await api<Convite>(comConta(`/contatos/${contato.id}/convite`), { metodo: 'POST' })
      setJanela({ tipo: 'convite', contato, convite })
    } catch (erro) {
      avisar((erro instanceof ErroApi ? erro.mensagens : [MSG_SEM_SERVIDOR])[0], 'erro')
    } finally {
      lista.recarregar()
    }
  }

  const itens = lista.dados?.itens ?? []

  return (
    <>
      <CabecalhoPagina icone="contatos" titulo="Contatos" subtitulo="Pessoas para quem você empresta, com convite para acompanharem pelo sistema">
        <button type="button" className="prim" onClick={() => setJanela({ tipo: 'novo' })}>
          <Icone nome="mais" />Novo contato
        </button>
      </CabecalhoPagina>
      {lista.erro && <ListaErros erros={lista.erro} />}
      {!lista.dados && !lista.erro && <div className="cartao"><Esqueleto linhas={4} /></div>}
      {lista.dados && (
        <div className="cartao tabela">
          {itens.length ? (
            <table>
              <thead>
                <tr>
                  <th scope="col">Nome</th>
                  <th scope="col">Telefone</th>
                  <th scope="col">E-mail</th>
                  <th scope="col">Empréstimos</th>
                  <th scope="col" className="col-acoes">Ações</th>
                </tr>
              </thead>
              <tbody>
                {itens.map(k => (
                  <tr key={k.id}>
                    <td className="titulo-linha">
                      <Pessoa
                        nome={k.nome}
                        detalhe={(k.nome_completo || k.observacao || k.usa_o_sistema || k.convite || k.whatsapp_descadastrado) && <>
                          {k.nome_completo && <NomeDaConta contato={k} />}
                          {k.observacao && <span className="bloco">{k.observacao}</span>}
                          {k.whatsapp_descadastrado && <span className="bloco">{MSG_DESCADASTRADO}</span>}
                          {k.usa_o_sistema ? (
                            <span className="bloco"><span className="tag usa-sistema">{k.conta_ligada ? `Usa o sistema como ${k.conta_ligada}` : 'Usa o sistema'}</span></span>
                          ) : k.convite && (
                            <span className="bloco">Convite {k.convite.codigo} — vale até {formatarInstante(k.convite.expira_em)}</span>
                          )}
                        </>}
                      />
                    </td>
                    <td data-rotulo="Telefone">{k.telefone || '—'}</td>
                    <td data-rotulo="E-mail">{k.email || '—'}</td>
                    <td data-rotulo="Empréstimos">
                      {k.emprestimos_em_aberto_texto}
                      {k.tem_atraso && <><br /><span className="tag atrasado">Com empréstimo atrasado</span></>}
                    </td>
                    <td className="acoes">
                      <button type="button" className="sec" onClick={() => setJanela({ tipo: 'editar', contato: k })}>Editar</button>
                      {k.usa_o_sistema ? (
                        <button type="button" className="sec" onClick={() => setJanela({ tipo: 'desfazer', contato: k })}>Desfazer ligação</button>
                      ) : (
                        <button type="button" className="sec" onClick={() => void abrirConvite(k)}>
                          {k.convite ? 'Ver convite' : 'Gerar convite'}
                        </button>
                      )}
                      <button type="button" className="perigo" onClick={() => excluir(k)}>Excluir</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <EstadoVazio icone="contatos" mensagem={lista.dados.mensagem ?? ''} dica="Cadastre quem pega seus objetos emprestados para registrar os empréstimos." />
          )}
        </div>
      )}

      {(janela?.tipo === 'novo' || janela?.tipo === 'editar') && (
        <ModalContato
          contato={janela.tipo === 'editar' ? janela.contato : undefined}
          aoFechar={() => setJanela(null)}
          aoSalvar={lista.recarregar}
        />
      )}
      {janela?.tipo === 'convite' && (
        <ModalConvite contato={janela.contato} convite={janela.convite} aoFechar={() => setJanela(null)} aoTrocar={lista.recarregar} />
      )}
      {janela?.tipo === 'desfazer' && (
        <ModalConfirmar
          titulo="Desfazer ligação"
          mensagem={`Desfazer a ligação de "${janela.contato.nome}" com a conta que usa o sistema? Essa conta deixará de ver os empréstimos deste contato, inclusive o histórico. Para ligar de novo, gere outro convite.`}
          botao="Desfazer ligação"
          aoFechar={() => setJanela(null)}
          aoConfirmar={async () => {
            await api(comConta(`/contatos/${janela.contato.id}/ligacao`), { metodo: 'DELETE' })
            lista.recarregar()
          }}
        />
      )}
      {janela?.tipo === 'excluir' && (
        <ModalConfirmar
          titulo="Excluir contato"
          mensagem={janela.contato.aviso_exclusao}
          aoFechar={() => setJanela(null)}
          aoConfirmar={async () => {
            await api(comConta(`/contatos/${janela.contato.id}`), { metodo: 'DELETE' })
            lista.recarregar()
          }}
        />
      )}
    </>
  )
}
