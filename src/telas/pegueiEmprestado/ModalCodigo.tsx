import { api } from '../../api/cliente'
import { ModalFormulario } from '../../componentes/Modal'
import { useComunidade } from '../../contexto/comunidade'
import { useContaTrabalho } from '../../contexto/contaTrabalho'

/** "Tenho um código": liga a conta ao contato do dono que gerou o convite. */
export function ModalCodigo({ aoFechar, aoLigar }: {
  aoFechar(): void
  /** Recebe o nome de usuário do dono com quem a conta ficou ligada. */
  aoLigar(dono: string): void
}) {
  const { comConta } = useContaTrabalho()
  const comunidade = useComunidade().atual?.nome

  async function enviar(dados: FormData) {
    const codigo = String(dados.get('codigo') ?? '').trim()
    const r = await api<{ dono: { username: string } }>(comConta('/peguei-emprestado/ligacoes'), { metodo: 'POST', corpo: { codigo } })
    aoLigar(r.dono.username)
  }

  return (
    <ModalFormulario titulo="Tenho um código" botao="Confirmar" aoEnviar={enviar} aoFechar={aoFechar}>
      <label>
        Código do convite
        <input type="text" name="codigo" autoComplete="off" autoCapitalize="characters" spellCheck={false} maxLength={20} placeholder="XXXX-XXXX" />
        <span className="dica-campo">O dono gera o código no cadastro de contatos dele e o manda para você.</span>
        {comunidade && <span className="dica-campo">O código só vale na comunidade {comunidade}.</span>}
      </label>
    </ModalFormulario>
  )
}
