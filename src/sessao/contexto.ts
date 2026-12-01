import { createContext, useContext } from 'react'

export type Perfil = 'Administrador' | 'Dono' | 'Contato'
/** Módulos de permissão; a conta vê no menu os que pode consultar. */
export type Modulo = 'objetos' | 'contatos' | 'emprestimos' | 'pontos_facultativos' | 'peguei_emprestado'
/** `modulos` = módulos que a conta pode consultar (vem no login e em GET /auth/eu). */
export type Conta = { id: string; email: string; username: string; perfil: Perfil; modulos?: string[] }

/** Menu de antes dos módulos, para sessões guardadas sem `modulos`. */
const MODULOS_DO_PERFIL: Record<Perfil, Modulo[]> = {
  Administrador: ['objetos', 'contatos', 'emprestimos', 'pontos_facultativos'],
  Dono: ['objetos', 'contatos', 'emprestimos', 'pontos_facultativos'],
  Contato: ['peguei_emprestado'],
}

/** A conta pode consultar o módulo (e vê-lo no menu)? */
export function podeConsultar(conta: Conta | null, modulo: Modulo): boolean {
  if (!conta) return false
  const modulos = conta.modulos ?? MODULOS_DO_PERFIL[conta.perfil] ?? []
  return modulos.includes(modulo)
}

export type Sessao = {
  conta: Conta | null
  /** Mensagem que a tela de entrar deve mostrar (ex.: "Sua sessão expirou. Entre novamente"). */
  aviso: string | null
  entrar(login: string, senha: string): Promise<void>
  sair(): Promise<void>
  /** Troca a conta da sessão (ex.: depois de "Quero emprestar meus objetos", o perfil e os módulos mudam). */
  atualizarConta(conta: Conta): void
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
