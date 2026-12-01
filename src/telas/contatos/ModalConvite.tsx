import { useState } from 'react'
import { ErroApi, MSG_SEM_SERVIDOR, api } from '../../api/cliente'
import { ListaErros, ModalInfo } from '../../componentes/Modal'
import { useContaTrabalho } from '../../contexto/contaTrabalho'
import { formatarInstante } from '../../util/datas'
import type { ContatoItem, Convite } from './tipos'

/**
 * Convite do contato: código (XXXX-XXXX) e validade; "Copiar código" copia só o código.
 * O código vale 7 dias e uma única vez; "Gerar outro código" troca o código (o antigo deixa de valer).
 */
export function ModalConvite({ contato, convite: inicial, aoFechar, aoTrocar }: {
  contato: ContatoItem
  convite: Convite
  aoFechar(): void
  /** Chamado depois de trocar o código (a lista mostra o novo). */
  aoTrocar(): void
}) {
  const { comConta } = useContaTrabalho()
  const [convite, setConvite] = useState(inicial)
  const [erros, setErros] = useState<string[]>([])
  const [copiado, setCopiado] = useState<string | null>(null)
  const [gerando, setGerando] = useState(false)

  async function copiar() {
    try {
      await navigator.clipboard.writeText(convite.codigo)
      setCopiado('Código copiado.')
    } catch {
      setCopiado('Não foi possível copiar. Selecione o código e copie.')
    }
  }

  async function gerarOutro() {
    setGerando(true)
    setErros([])
    try {
      setConvite(await api<Convite>(comConta(`/contatos/${contato.id}/convite`), { metodo: 'POST' }))
      setCopiado(null)
      aoTrocar()
    } catch (erro) {
      setErros(erro instanceof ErroApi ? erro.mensagens : [MSG_SEM_SERVIDOR])
    } finally {
      setGerando(false)
    }
  }

  return (
    <ModalInfo titulo={`Convite para ${contato.nome}`} aoFechar={aoFechar}>
      <ListaErros erros={erros} />
      <div className="convite">
        <p className="codigo-convite">{convite.codigo}</p>
        <p className="suave">Vale até {formatarInstante(convite.expira_em)}, para uma única vez.</p>
        <p className="suave pequeno">
          Mande o código para {contato.nome}. Ao informá-lo no Empresta Aí, a conta dele passa a ver os empréstimos deste contato.
        </p>
        <div className="linha">
          <button type="button" className="prim" onClick={() => void copiar()}>Copiar código</button>
          <button type="button" className="sec" onClick={() => void gerarOutro()} disabled={gerando}>Gerar outro código</button>
        </div>
        <p className="suave pequeno" aria-live="polite">{copiado}</p>
      </div>
    </ModalInfo>
  )
}
