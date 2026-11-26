import { createContext, useContext } from 'react'

export type ContaResumo = { id: string; email: string; username: string; perfil: string; ativa: boolean }

/** RN72: conta em que o administrador está trabalhando. Para o Dono, é sempre a própria. */
export type ContaTrabalho = {
  /** id da conta escolhida (administrador) ou null (dono: a API usa a conta da sessão). */
  contaId: string | null
  /** e-mail da conta em que se trabalha, para mostrar nas telas de dados. */
  email: string
  /** Acrescenta `conta=<id>` ao caminho quando o administrador escolheu uma conta. */
  comConta(caminho: string): string
  /** Recarrega a lista de contas do seletor (depois de cadastrar ou alterar uma conta). */
  recarregarContas(): void
}

export const ContextoContaTrabalho = createContext<ContaTrabalho>({
  contaId: null,
  email: '',
  comConta: caminho => caminho,
  recarregarContas: () => {},
})

export function useContaTrabalho(): ContaTrabalho {
  return useContext(ContextoContaTrabalho)
}

export function caminhoComConta(caminho: string, contaId: string | null): string {
  if (!contaId) return caminho
  return `${caminho}${caminho.includes('?') ? '&' : '?'}conta=${encodeURIComponent(contaId)}`
}
