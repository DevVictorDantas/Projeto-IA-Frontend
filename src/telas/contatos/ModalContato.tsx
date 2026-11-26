import { api } from '../../api/cliente'
import { ModalFormulario } from '../../componentes/Modal'
import { useContaTrabalho } from '../../contexto/contaTrabalho'
import type { ContatoItem } from './tipos'

/** HU06 (novo) e HU07 (editar). As regras do RN12 são conferidas pela API, que devolve todos os erros juntos. */
export function ModalContato({ contato, aoFechar, aoSalvar }: {
  contato?: ContatoItem
  aoFechar(): void
  aoSalvar(): void
}) {
  const { comConta } = useContaTrabalho()

  async function enviar(dados: FormData) {
    const campo = (nome: string) => String(dados.get(nome) ?? '')
    const corpo = {
      nome: campo('nome').trim(),
      telefone: campo('telefone').trim(),
      email: campo('email').trim(),
      observacao: campo('observacao'),
    }
    if (contato) await api(comConta(`/contatos/${contato.id}`), { metodo: 'PUT', corpo })
    else await api(comConta('/contatos'), { metodo: 'POST', corpo })
    aoSalvar()
  }

  return (
    <ModalFormulario titulo={contato ? 'Editar contato' : 'Novo contato'} aoEnviar={enviar} aoFechar={aoFechar}>
      <label>
        Nome
        <input type="text" name="nome" maxLength={100} defaultValue={contato?.nome ?? ''} />
      </label>
      <label>
        Telefone (opcional)
        <input type="tel" name="telefone" defaultValue={contato?.telefone ?? ''} placeholder="(11) 98888-7777" />
      </label>
      <label>
        E-mail (opcional)
        <input type="email" name="email" defaultValue={contato?.email ?? ''} />
      </label>
      <label>
        Observação (opcional)
        <textarea name="observacao" maxLength={500} defaultValue={contato?.observacao ?? ''} />
      </label>
    </ModalFormulario>
  )
}
