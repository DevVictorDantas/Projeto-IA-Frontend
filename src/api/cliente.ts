// Cliente único da API do Empresta Aí.
// - Manda o token em todo pedido e troca pelo que volta em X-Token (RN76: a sessão só vence após 60 min sem uso).
// - 401, ou sessão já vencida, encerra a sessão local e avisa quem estiver ouvindo (volta para a tela de entrar).
// - Erros viram ErroApi com as mensagens exatas da espec, como a API as devolve.

const BASE = (import.meta.env.VITE_API_URL ?? 'http://localhost:8000').replace(/\/$/, '')
const CHAVE = 'emprestaAi.sessao'

export const MSG_SESSAO_EXPIRADA = 'Sua sessão expirou. Entre novamente'
export const MSG_SEM_SERVIDOR = 'Não foi possível falar com o servidor. Tente novamente'

export class ErroApi extends Error {
  status: number
  mensagens: string[]

  constructor(status: number, mensagens: string[]) {
    super(mensagens[0] ?? 'Erro inesperado')
    this.name = 'ErroApi'
    this.status = status
    this.mensagens = mensagens
  }
}

export type DadosSessao = { token: string; expiraEm: string }

export function guardarSessao(token: string, expiraEm: string): void {
  try {
    sessionStorage.setItem(CHAVE, JSON.stringify({ token, expiraEm }))
  } catch {
    // navegador sem storage: a sessão fica só até recarregar a página
  }
}

export function lerSessao(): DadosSessao | null {
  try {
    const bruto = sessionStorage.getItem(CHAVE)
    return bruto ? (JSON.parse(bruto) as DadosSessao) : null
  } catch {
    return null
  }
}

export function limparSessao(): void {
  try {
    sessionStorage.removeItem(CHAVE)
  } catch {
    // nada a limpar
  }
}

export function sessaoVencida(sessao: DadosSessao, agora = Date.now()): boolean {
  return Date.parse(sessao.expiraEm) <= agora
}

type Ouvinte = (mensagem: string) => void
const ouvintes = new Set<Ouvinte>()

/** Registra quem deve reagir ao fim da sessão. Devolve a função para cancelar o registro. */
export function aoExpirar(fn: Ouvinte): () => void {
  ouvintes.add(fn)
  return () => ouvintes.delete(fn)
}

function encerrar(mensagem: string): void {
  limparSessao()
  ouvintes.forEach(fn => fn(mensagem))
}

/** Encerra a sessão se o prazo de X-Token-Expira-Em já passou (RN76). Devolve true se encerrou. */
export function expirarSeVencida(agora = Date.now()): boolean {
  const sessao = lerSessao()
  if (!sessao || !sessaoVencida(sessao, agora)) return false
  encerrar(MSG_SESSAO_EXPIRADA)
  return true
}

async function lerCorpo(resposta: Response): Promise<unknown> {
  const texto = await resposta.text()
  if (!texto) return undefined
  try {
    return JSON.parse(texto)
  } catch {
    return undefined
  }
}

function mensagensDoErro(corpo: unknown): string[] {
  if (corpo && typeof corpo === 'object') {
    const { erros, detail } = corpo as { erros?: unknown; detail?: unknown }
    if (Array.isArray(erros) && erros.length) return erros.map(String)
    if (typeof detail === 'string') return [detail]
  }
  return ['Erro inesperado']
}

export type OpcoesPedido = { metodo?: string; corpo?: unknown }

export async function api<T>(caminho: string, opcoes: OpcoesPedido = {}): Promise<T> {
  const sessao = lerSessao()
  if (sessao && sessaoVencida(sessao)) {
    encerrar(MSG_SESSAO_EXPIRADA)
    throw new ErroApi(401, [MSG_SESSAO_EXPIRADA])
  }

  const cabecalhos = new Headers()
  if (sessao) cabecalhos.set('Authorization', `Bearer ${sessao.token}`)
  if (opcoes.corpo !== undefined) cabecalhos.set('Content-Type', 'application/json')

  let resposta: Response
  try {
    resposta = await fetch(BASE + caminho, {
      method: opcoes.metodo ?? 'GET',
      headers: cabecalhos,
      body: opcoes.corpo === undefined ? undefined : JSON.stringify(opcoes.corpo),
    })
  } catch {
    throw new ErroApi(0, [MSG_SEM_SERVIDOR])
  }

  const tokenNovo = resposta.headers.get('X-Token')
  const expiraNovo = resposta.headers.get('X-Token-Expira-Em')
  if (tokenNovo && expiraNovo) guardarSessao(tokenNovo, expiraNovo)

  const corpo = await lerCorpo(resposta)
  if (resposta.ok) return corpo as T

  const mensagens = mensagensDoErro(corpo)
  // 401 fora do login = sessão inválida. No login, 401 é só "Usuário ou senha incorretos".
  if (resposta.status === 401 && sessao) encerrar(mensagens[0])
  throw new ErroApi(resposta.status, mensagens)
}
