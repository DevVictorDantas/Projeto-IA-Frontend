// Convite a partir do empréstimo (D71): convida o contato a acompanhar o empréstimo pelo Empresta Aí.
import { useState } from 'react'
import { ErroApi, MSG_SEM_SERVIDOR, api } from '../../api/cliente'
import { Icone } from '../../componentes/Icone'
import { useAviso } from '../../contexto/aviso'
import { useComunidade } from '../../contexto/comunidade'
import { useContaTrabalho } from '../../contexto/contaTrabalho'
import { podeConsultar } from '../../sessao/contexto'
import '../../estilos/contatos.css'
import { useDados } from '../../util/useDados'
import { ModalConvite } from '../contatos/ModalConvite'
import type { ContatoItem, Convite } from '../contatos/tipos'

/**
 * O detalhe do empréstimo só traz `{id, nome}` do contato; se a conta ligada existe vem de `GET /contatos/{id}`
 * (`usa_o_sistema` e o `convite` vigente). Só para quem tem o módulo Contatos, como na tela de Contatos
 * (gerar o código exige contatos.editar; a API confere e a mensagem de erro aparece na faixa).
 * Sem o dado (contato excluído, sem permissão, erro), não mostra nada.
 */
export function AvisoConvite({ contato }: { contato: { id: string | null; nome: string } }) {
  const { atual } = useComunidade()
  const { comConta } = useContaTrabalho()
  const avisar = useAviso()
  const permitido = !!contato.id && !atual?.convidado && podeConsultar(atual, 'contatos')
  const { dados: k, recarregar } = useDados<ContatoItem>(permitido ? comConta(`/contatos/${contato.id}`) : null)
  const [convite, setConvite] = useState<Convite | null>(null)
  const [gerando, setGerando] = useState(false)

  if (!k) return null

  if (k.usa_o_sistema) {
    return (
      <p className="aviso-convite ligado">
        <Icone nome="check" /><span>{k.nome} acompanha este empréstimo pelo Empresta Aí.</span>
      </p>
    )
  }

  /** Com convite vigente, só mostra o código; sem, gera um (como em Contatos). */
  async function abrir(contatoAtual: ContatoItem) {
    if (contatoAtual.convite) { setConvite(contatoAtual.convite); return }
    setGerando(true)
    try {
      setConvite(await api<Convite>(comConta(`/contatos/${contatoAtual.id}/convite`), { metodo: 'POST' }))
      recarregar()
    } catch (erro) {
      avisar((erro instanceof ErroApi ? erro.mensagens : [MSG_SEM_SERVIDOR])[0], 'erro')
    } finally {
      setGerando(false)
    }
  }

  return (
    <>
      <p className="aviso-convite">
        <Icone nome="contatos" />
        <span>
          Quer que {k.nome} acompanhe este empréstimo pelo Empresta Aí?{' '}
          <button type="button" className="link" onClick={() => void abrir(k)} disabled={gerando}>Gerar código de convite</button>
        </span>
      </p>
      {convite && <ModalConvite contato={k} convite={convite} aoFechar={() => setConvite(null)} aoTrocar={recarregar} />}
    </>
  )
}
