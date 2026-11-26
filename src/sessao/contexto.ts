import { createContext, useContext } from 'react'

export type Perfil = 'Administrador' | 'Dono'
export type Conta = { id: string; email: string; username: string; perfil: Perfil }

export type Sessao = {
  conta: Conta | null
  /** Mensagem que a tela de entrar deve mostrar (ex.: "Sua sessão expirou. Entre novamente"). */
  aviso: string | null
  entrar(login: string, senha: string): Promise<void>
  sair(): Promise<void>
}

export const ContextoSessao = createContext<Sessao | null>(null)

export function useSessao(): Sessao {
  const sessao = useContext(ContextoSessao)
  if (!sessao) throw new Error('useSessao fora do SessaoProvider')
  return sessao
}

const CHAVE_CONTA = 'emprestaAi.conta'

export function guardarConta(conta: Conta): void {
  try {
    sessionStorage.setItem(CHAVE_CONTA, JSON.stringify(conta))
  } catch {
    // sem storage: a conta fica só na memória
  }
}

export function lerConta(): Conta | null {
  try {
    const bruto = sessionStorage.getItem(CHAVE_CONTA)
    return bruto ? (JSON.parse(bruto) as Conta) : null
  } catch {
    return null
  }
}

export function limparConta(): void {
  try {
    sessionStorage.removeItem(CHAVE_CONTA)
  } catch {
    // nada a limpar
  }
}
