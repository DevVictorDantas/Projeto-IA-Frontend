import { api } from '../../api/cliente'
import { ModalFormulario } from '../../componentes/Modal'

export type CodigoUsado = { comunidade: { id: string; nome: string }; dono: { username: string } }

/**
 * "Tenho um código": liga a conta ao contato do dono que gerou o convite. O código vale em qualquer
 * comunidade e a API descobre qual é (POST /convites/usar, sem a comunidade atual).
 */
export function ModalCodigo({ aoFechar, aoLigar }: {
  aoFechar(): void
  /** Recebe a comunidade e o dono com quem a conta ficou ligada (a conta já pode ter mudado de acesso). */
  aoLigar(resposta: CodigoUsado): Promise<void> | void
}) {
  async function enviar(dados: FormData) {
    const codigo = String(dados.get('codigo') ?? '').trim()
    const r = await api<CodigoUsado>('/convites/usar', { metodo: 'POST', corpo: { codigo }, semComunidade: true })
    await aoLigar(r)
  }

  return (
    <ModalFormulario titulo="Tenho um código" botao="Confirmar" aoEnviar={enviar} aoFechar={aoFechar}>
      <label>
        Código do convite
        <input type="text" name="codigo" autoComplete="off" autoCapitalize="characters" spellCheck={false} maxLength={20} placeholder="XXXX-XXXX" />
        <span className="dica-campo">O dono gera o código no cadastro de contatos dele e o manda para você.</span>
      </label>
    </ModalFormulario>
  )
}
