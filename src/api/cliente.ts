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

const CHAVE_COMUNIDADE = 'emprestaAi.comunidade'
const ouvintesComunidade = new Set<() => void>()

/** Comunidade em que se está trabalhando; vai no cabeçalho X-Comunidade de todo pedido. */
export function lerComunidade(): string | null {
  try {
    return sessionStorage.getItem(CHAVE_COMUNIDADE)
  } catch {
    return null
  }
}

export function guardarComunidade(id: string | null): void {
  try {
    if (id) sessionStorage.setItem(CHAVE_COMUNIDADE, id)
    else sessionStorage.removeItem(CHAVE_COMUNIDADE)
  } catch {
    // sem storage: a comunidade vale só até recarregar a página
  }
  ouvintesComunidade.forEach(fn => fn())
}

/** Avisa quando a comunidade guardada muda (para o React). Devolve a função de cancelar. */
export function aoMudarComunidade(fn: () => void): () => void {
  ouvintesComunidade.add(fn)
  return () => ouvintesComunidade.delete(fn)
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

/** Corpo JSON (objeto qualquer) ou FormData (envio de arquivo, ex.: a foto do objeto, RN79). */
export type OpcoesPedido = {
  metodo?: string
  corpo?: unknown
  /** Não manda X-Comunidade (rotas da conta, como POST /uso-pessoal e POST /convites/usar). */
  semComunidade?: boolean
}

/** Faz o pedido com o token e guarda o token renovado (RN76). Erros de rede viram ErroApi(0). */
async function pedir(caminho: string, opcoes: OpcoesPedido): Promise<{ resposta: Response; comSessao: boolean }> {
  const sessao = lerSessao()
  if (sessao && sessaoVencida(sessao)) {
    encerrar(MSG_SESSAO_EXPIRADA)
    throw new ErroApi(401, [MSG_SESSAO_EXPIRADA])
  }

  const formulario = opcoes.corpo instanceof FormData
  const cabecalhos = new Headers()
  if (sessao) cabecalhos.set('Authorization', `Bearer ${sessao.token}`)
  const comunidade = lerComunidade()
  if (comunidade && !opcoes.semComunidade) cabecalhos.set('X-Comunidade', comunidade)
  // FormData: sem Content-Type, para o navegador definir o multipart com o boundary.
  if (opcoes.corpo !== undefined && !formulario) cabecalhos.set('Content-Type', 'application/json')

  let resposta: Response
  try {
    resposta = await fetch(BASE + caminho, {
      method: opcoes.metodo ?? 'GET',
      headers: cabecalhos,
      body: opcoes.corpo === undefined ? undefined : formulario ? (opcoes.corpo as FormData) : JSON.stringify(opcoes.corpo),
    })
  } catch {
    throw new ErroApi(0, [MSG_SEM_SERVIDOR])
  }

  const tokenNovo = resposta.headers.get('X-Token')
  const expiraNovo = resposta.headers.get('X-Token-Expira-Em')
  if (tokenNovo && expiraNovo) guardarSessao(tokenNovo, expiraNovo)
  return { resposta, comSessao: sessao !== null }
}

async function erroDa(resposta: Response, comSessao: boolean): Promise<ErroApi> {
  const mensagens = mensagensDoErro(await lerCorpo(resposta))
  // 401 fora do login = sessão inválida. No login, 401 é só "Usuário ou senha incorretos".
  if (resposta.status === 401 && comSessao) encerrar(mensagens[0])
  return new ErroApi(resposta.status, mensagens)
}

export async function api<T>(caminho: string, opcoes: OpcoesPedido = {}): Promise<T> {
  const { resposta, comSessao } = await pedir(caminho, opcoes)
  if (resposta.ok) return (await lerCorpo(resposta)) as T
  throw await erroDa(resposta, comSessao)
}

/** GET de uma imagem protegida por login (ex.: foto do objeto). 404 = sem imagem → null. */
export async function buscarImagem(caminho: string): Promise<Blob | null> {
  const { resposta, comSessao } = await pedir(caminho, {})
  if (resposta.ok) return resposta.blob()
  if (resposta.status === 404) return null
  throw await erroDa(resposta, comSessao)
}
