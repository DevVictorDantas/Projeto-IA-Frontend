import { api } from '../../api/cliente'
import { ModalFormulario } from '../../componentes/Modal'
import { useContaTrabalho } from '../../contexto/contaTrabalho'
import type { ContatoItem } from './tipos'

export const MSG_DESCADASTRADO = 'Este contato pediu para não receber avisos'
export const ROTULO_CONSENTIMENTO = 'A pessoa concordou em receber avisos pelo WhatsApp'
export const AJUDA_CONSENTIMENTO = 'Pergunte antes de marcar. Ela pode parar quando quiser respondendo SAIR.'

/** HU06 (novo) e HU07 (editar). As regras do RN12 são conferidas pela API, que devolve todos os erros juntos. */
export function ModalContato({ contato, aoFechar, aoSalvar }: {
  contato?: ContatoItem
  aoFechar(): void
  aoSalvar(): void
}) {
  const { comConta } = useContaTrabalho()
  const descadastrado = contato?.whatsapp_descadastrado ?? false
  const ajudas = contato?.usa_o_sistema ? 'ajuda-consentimento ajuda-avisar-whatsapp' : 'ajuda-consentimento'

  async function enviar(dados: FormData) {
    const campo = (nome: string) => String(dados.get(nome) ?? '')
    const corpo = {
      nome: campo('nome').trim(),
      telefone: campo('telefone').trim(),
      email: campo('email').trim(),
      observacao: campo('observacao'),
      // Descadastrado (SAIR): a caixa fica desabilitada e a escolha guardada não muda.
      ...(descadastrado ? {} : { avisar_whatsapp: dados.get('avisar_whatsapp') === 'on' }),
    }
    if (contato) await api(comConta(`/contatos/${contato.id}`), { metodo: 'PUT', corpo })
    else await api(comConta('/contatos'), { metodo: 'POST', corpo })
    aoSalvar()
  }

  return (
    <ModalFormulario titulo={contato ? 'Editar contato' : 'Novo contato'} aoEnviar={enviar} aoFechar={aoFechar}>
      <label>
        Nome
        <input type="text" name="nome" maxLength={100} defaultValue={contato?.nome_cadastrado ?? contato?.nome ?? ''} />
      </label>
      <label>
        Telefone (opcional)
        <input type="tel" name="telefone" defaultValue={contato?.telefone ?? ''} placeholder="(11) 98888-7777" />
      </label>
      <label>
        E-mail (opcional)
        <input type="email" name="email" defaultValue={contato?.email ?? ''} />
      </label>
      {/* RN152: consentimento do contato — desmarcada no novo contato; marca-se só depois de perguntar. */}
      <label className="check">
        <input
          type="checkbox"
          name="avisar_whatsapp"
          defaultChecked={!descadastrado && (contato?.avisar_whatsapp ?? false)}
          disabled={descadastrado}
          aria-describedby={descadastrado ? 'ajuda-avisar-whatsapp' : ajudas}
        />
        {ROTULO_CONSENTIMENTO}
      </label>
      {descadastrado ? (
        <p className="ajuda-whatsapp descadastrado" id="ajuda-avisar-whatsapp">{MSG_DESCADASTRADO}</p>
      ) : (
        <>
          <p className="ajuda-whatsapp" id="ajuda-consentimento">{AJUDA_CONSENTIMENTO}</p>
          {contato?.usa_o_sistema && (
            <p className="ajuda-whatsapp" id="ajuda-avisar-whatsapp">
              Este contato usa o sistema: os avisos vão para o telefone da conta dele, se ele os ligou em Minha conta.
            </p>
          )}
        </>
      )}
      <label>
        Observação (opcional)
        <textarea name="observacao" maxLength={500} defaultValue={contato?.observacao ?? ''} />
      </label>
    </ModalFormulario>
  )
}
