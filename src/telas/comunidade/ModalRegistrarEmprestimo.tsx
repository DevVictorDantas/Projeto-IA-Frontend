import { useState } from 'react'
import { api } from '../../api/cliente'
import { ModalFormulario } from '../../componentes/Modal'
import { useContaTrabalho } from '../../contexto/contaTrabalho'
import '../../estilos/emprestimos.css'
import { hojeBrasilia } from '../emprestimos/datas'
import { usePreviaPrazo } from '../emprestimos/previa'
import type { ItemEmprestimo } from '../emprestimos/tipos'
import type { PedidoRecebido } from './tipos'

/** Resposta de POST /pedidos/{id}/emprestimo. */
export type RespostaEmprestimoDoPedido = { emprestimo: ItemEmprestimo; contato_criado: boolean }
/** Resposta de POST /pedidos/{id}/aprovacao: o pedido, já com o empréstimo criado. */
export type RespostaAprovacao = PedidoRecebido & { contato_criado: boolean }

/** "aprovar": pedido Pendente, aprova e empresta de uma vez; "registrar": pedido Aprovado sem empréstimo. */
export type ModoEmprestarPedido = 'aprovar' | 'registrar'

/** Prazo como número quando é um inteiro; senão o texto digitado, para a API validar e responder. */
function valorPrazo(texto: string): number | string {
  const t = texto.trim()
  return /^\d+$/.test(t) ? Number(t) : t
}

/**
 * Pedido → empréstimo. Quem pediu entra nos contatos do dono, já ligado à conta, sem código de convite.
 * Prazo padrão os dias do pedido; prévia da data limite como no "Novo empréstimo" (RN23). Erros da API
 * aparecem na janela (ListaErros do ModalFormulario).
 * - `aprovar` (pedido Pendente): "Aprovar e emprestar — <objeto>", só o prazo (data sempre hoje),
 *   POST /pedidos/{id}/aprovacao `{prazo_dias?}` (sem prazo, a API usa os dias do pedido ou recusa).
 * - `registrar` (Aprovado sem empréstimo): "Registrar empréstimo — <objeto>", com data e observação,
 *   POST /pedidos/{id}/emprestimo.
 * `aoRegistrar` recebe o id do empréstimo criado.
 */
export function ModalRegistrarEmprestimo({ pedido, modo = 'registrar', aoFechar, aoRegistrar }: {
  pedido: PedidoRecebido
  modo?: ModoEmprestarPedido
  aoFechar(): void
  aoRegistrar(emprestimoId: string): void
}) {
  const { comConta } = useContaTrabalho()
  const hoje = hojeBrasilia()
  const [data, setData] = useState(hoje)
  const [prazo, setPrazo] = useState(pedido.dias != null ? String(pedido.dias) : '')
  const aprovar = modo === 'aprovar'
  const textoPrevia = usePreviaPrazo(prazo, aprovar ? hoje : data)
  const quem = pedido.solicitante.username

  async function enviar(dados: FormData) {
    if (aprovar) {
      const resposta = await api<RespostaAprovacao>(comConta(`/pedidos/${pedido.id}/aprovacao`), {
        metodo: 'POST',
        corpo: prazo.trim() ? { prazo_dias: valorPrazo(prazo) } : {},
      })
      aoRegistrar(resposta.emprestimo!.id)
      return
    }
    const resposta = await api<RespostaEmprestimoDoPedido>(comConta(`/pedidos/${pedido.id}/emprestimo`), {
      metodo: 'POST',
      corpo: {
        data_emprestimo: data,
        prazo_dias: valorPrazo(prazo),
        observacao: String(dados.get('observacao') ?? ''),
      },
    })
    aoRegistrar(resposta.emprestimo.id)
  }

  const campoPrazo = (
    <label>
      Prazo em dias
      <input type="number" name="prazo_dias" min={1} step={1} inputMode="numeric" value={prazo} onChange={e => setPrazo(e.target.value)} />
    </label>
  )
  const previa = <p className="previa previa-prazo" aria-live="polite">{textoPrevia ?? ''}</p>

  return (
    <ModalFormulario
      titulo={`${aprovar ? 'Aprovar e emprestar' : 'Registrar empréstimo'} — ${pedido.objeto.nome}`}
      botao={aprovar ? 'Aprovar e emprestar' : 'Registrar empréstimo'}
      rotuloFechar="Voltar"
      aoEnviar={enviar}
      aoFechar={aoFechar}
    >
      {aprovar ? (
        <>
          <p className="ajuda-pedido">
            Para {quem}. O empréstimo começa hoje e entra nos seus empréstimos. Se ainda não estiver nos seus contatos, entra automaticamente, já ligado à conta — sem código de convite.
          </p>
          {campoPrazo}
          {previa}
        </>
      ) : (
        <>
          <p className="ajuda-pedido">
            Para {quem}. Se ainda não estiver nos seus contatos, entra automaticamente, já ligado à conta — sem código de convite.
          </p>
          <label>
            Data do empréstimo
            <input type="date" name="data_emprestimo" value={data} max={hoje} onChange={e => setData(e.target.value)} />
          </label>
          {campoPrazo}
          {previa}
          <label>
            Observação (opcional)
            <textarea name="observacao" maxLength={500} placeholder="Ex.: vou precisar de volta no dia 10" />
          </label>
        </>
      )}
    </ModalFormulario>
  )
}
