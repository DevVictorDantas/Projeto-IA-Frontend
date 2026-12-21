import { createContext, useContext } from 'react'

/** Módulos de permissão; a conta vê no menu os que pode consultar na comunidade atual. */
export type Modulo = 'objetos' | 'contatos' | 'emprestimos' | 'pontos_facultativos' | 'peguei_emprestado'
/** Participação Aprovada da conta numa comunidade; `modulos` = o que o papel pode consultar nela. */
export type ComunidadeDaConta = {
  id: string
  /** "Uso pessoal", "Empréstimos de <dono>" (convidado em uso pessoal) ou o nome da comunidade. */
  nome: string
  papel: 'Administrador' | 'Membro' | 'Convidado'
  modulos: string[]
  /** Uso pessoal: comunidade só da própria conta (sem vitrine, Membros nem Permissões). */
  pessoal?: boolean
  /** Acesso só à área "Peguei emprestado", por ligação a um contato (sem participação). */
  convidado?: boolean
}
/** Conta da sessão (login e GET /auth/eu). `pendentes` = comunidades em que a participação aguarda aprovação. */
export type Conta = {
  id: string
  email: string
  username: string
  administrador_plataforma: boolean
  comunidades: ComunidadeDaConta[]
  pendentes: { id: string; nome: string }[]
  /** Telefone da conta, só dígitos e com DDI (ex.: "5511987654321"); null = não informado. */
  telefone?: string | null
  /** Quer receber os avisos pelo WhatsApp (só vale com telefone). */
  avisos_whatsapp?: boolean
  /** Nome completo (RN141); null = conta antiga que ainda não preencheu. */
  nome_completo?: string | null
  /** Apelido gravado (não o efetivo); null = sem apelido. */
  apelido?: string | null
  /** CPF só com os 11 dígitos (RN143); só a própria conta o recebe. */
  cpf?: string | null
}

/** Apelido efetivo (RN141): o apelido, ou a primeira palavra do nome completo; null sem nome completo. */
export function apelidoEfetivo(conta: Pick<Conta, 'nome_completo' | 'apelido'> | null | undefined): string | null {
  const nome = conta?.nome_completo?.trim()
  if (!nome) return null
  return conta?.apelido?.trim() || nome.split(/\s+/)[0]
}

/** A comunidade atual permite consultar o módulo (e vê-lo no menu)? */
export function podeConsultar(comunidade: ComunidadeDaConta | null, modulo: Modulo): boolean {
  return comunidade?.modulos.includes(modulo) ?? false
}

export type Sessao = {
  conta: Conta | null
  /** Mensagem que a tela de entrar deve mostrar (ex.: "Sua sessão expirou. Entre novamente"). */
  aviso: string | null
  entrar(login: string, senha: string): Promise<void>
  sair(): Promise<void>
  /** Troca a conta da sessão (ex.: depois de pedir participação, as comunidades mudam). */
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

const PREFIXO_ULTIMA = 'emprestaAi.ultimaComunidade.'

/** Última comunidade usada pela conta neste navegador (RN102). */
export function lerUltimaComunidade(contaId: string): string | null {
  try {
    return localStorage.getItem(PREFIXO_ULTIMA + contaId)
  } catch {
    return null
  }
}

export function guardarUltimaComunidade(contaId: string, comunidadeId: string): void {
  try {
    localStorage.setItem(PREFIXO_ULTIMA + contaId, comunidadeId)
  } catch {
    // preferência só nesta visita
  }
}
