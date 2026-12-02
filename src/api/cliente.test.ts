import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ErroApi, aoExpirar, api, buscarImagem, guardarComunidade, guardarSessao, lerComunidade, lerSessao, limparSessao } from './cliente'

function resposta(status: number, corpo?: unknown, cabecalhos: Record<string, string> = {}) {
  const texto = corpo === undefined ? null : JSON.stringify(corpo)
  return new Response(texto, { status, headers: { 'Content-Type': 'application/json', ...cabecalhos } })
}

/** Espera que o pedido falhe e devolve o ErroApi. */
function falha(pedido: Promise<unknown>): Promise<ErroApi> {
  return pedido.then(
    () => { throw new Error('o pedido deveria falhar') },
    (e: unknown) => e as ErroApi,
  )
}

const futuro = () => new Date(Date.now() + 60 * 60 * 1000).toISOString()

describe('cliente da API', () => {
  const fetchFalso = vi.fn<typeof fetch>()

  beforeEach(() => {
    vi.stubGlobal('fetch', fetchFalso)
    sessionStorage.clear()
  })
  afterEach(() => {
    fetchFalso.mockReset()
    vi.unstubAllGlobals()
  })

  it('envia o token no cabeçalho Authorization', async () => {
    guardarSessao('abc', futuro())
    fetchFalso.mockResolvedValue(resposta(200, { ok: true }))
    await api('/objetos')
    const [url, init] = fetchFalso.mock.calls[0]
    expect(String(url)).toMatch(/\/objetos$/)
    expect(new Headers(init?.headers).get('Authorization')).toBe('Bearer abc')
  })

  it('troca o token guardado pelo que vem em X-Token', async () => {
    guardarSessao('velho', futuro())
    const expira = futuro()
    fetchFalso.mockResolvedValue(resposta(200, {}, { 'X-Token': 'novo', 'X-Token-Expira-Em': expira }))
    await api('/painel')
    expect(lerSessao()).toEqual({ token: 'novo', expiraEm: expira })
  })

  it('renova o token também nas respostas de erro', async () => {
    guardarSessao('velho', futuro())
    fetchFalso.mockResolvedValue(resposta(409, { detail: 'x', erros: ['x'] }, { 'X-Token': 'novo', 'X-Token-Expira-Em': futuro() }))
    await expect(api('/objetos/1', { metodo: 'DELETE' })).rejects.toBeInstanceOf(ErroApi)
    expect(lerSessao()?.token).toBe('novo')
  })

  it('401 limpa a sessão e avisa com o detail', async () => {
    guardarSessao('abc', futuro())
    const ouvinte = vi.fn()
    const parar = aoExpirar(ouvinte)
    fetchFalso.mockResolvedValue(resposta(401, { detail: 'Sua sessão expirou. Entre novamente' }))
    await expect(api('/painel')).rejects.toMatchObject({ status: 401 })
    expect(lerSessao()).toBeNull()
    expect(ouvinte).toHaveBeenCalledWith('Sua sessão expirou. Entre novamente')
    parar()
  })

  it('pedido com a sessão já vencida não vai ao servidor', async () => {
    guardarSessao('abc', new Date(Date.now() - 1000).toISOString())
    const ouvinte = vi.fn()
    const parar = aoExpirar(ouvinte)
    await expect(api('/painel')).rejects.toMatchObject({ status: 401 })
    expect(fetchFalso).not.toHaveBeenCalled()
    expect(ouvinte).toHaveBeenCalledWith('Sua sessão expirou. Entre novamente')
    parar()
  })

  it('erro de regra traz todas as mensagens de "erros"', async () => {
    fetchFalso.mockResolvedValue(resposta(422, { detail: 'Informe o nome do objeto', erros: ['Informe o nome do objeto', 'Informe a categoria'] }))
    const erro = await falha(api('/objetos', { metodo: 'POST', corpo: {} }))
    expect(erro).toBeInstanceOf(ErroApi)
    expect(erro.message).toBe('Informe o nome do objeto')
    expect(erro.mensagens).toEqual(['Informe o nome do objeto', 'Informe a categoria'])
  })

  it('pedido fora do formato vira "Dados inválidos"', async () => {
    fetchFalso.mockResolvedValue(resposta(422, { detail: 'Dados inválidos', campos: [{ campo: 'nome' }] }))
    const erro = await falha(api('/objetos', { metodo: 'POST', corpo: {} }))
    expect(erro.mensagens).toEqual(['Dados inválidos'])
  })

  it('envia o corpo como JSON', async () => {
    fetchFalso.mockResolvedValue(resposta(201, { id: '1' }))
    await api('/objetos', { metodo: 'POST', corpo: { nome: 'Livro' } })
    const [, init] = fetchFalso.mock.calls[0]
    expect(init?.method).toBe('POST')
    expect(init?.body).toBe('{"nome":"Livro"}')
    expect(new Headers(init?.headers).get('Content-Type')).toBe('application/json')
  })

  it('resposta 204 devolve undefined', async () => {
    fetchFalso.mockResolvedValue(new Response(null, { status: 204 }))
    await expect(api('/auth/sair', { metodo: 'POST' })).resolves.toBeUndefined()
  })

  it('servidor fora do ar vira ErroApi com status 0', async () => {
    fetchFalso.mockRejectedValue(new TypeError('Failed to fetch'))
    const erro = await falha(api('/painel'))
    expect(erro).toBeInstanceOf(ErroApi)
    expect(erro.status).toBe(0)
    expect(erro.message).toBe('Não foi possível falar com o servidor. Tente novamente')
  })

  it('envia FormData sem Content-Type JSON (o navegador define o boundary)', async () => {
    fetchFalso.mockResolvedValue(resposta(200, { id: 'o1' }))
    const dados = new FormData()
    dados.append('foto', new Blob(['x'], { type: 'image/png' }), 'foto.png')
    await api('/objetos/o1/foto', { metodo: 'PUT', corpo: dados })
    const [, init] = fetchFalso.mock.calls[0]
    expect(init?.body).toBe(dados)
    expect(new Headers(init?.headers).get('Content-Type')).toBeNull()
  })

  it('buscarImagem devolve o Blob com o token e troca o token guardado', async () => {
    guardarSessao('abc', futuro())
    const expira = futuro()
    fetchFalso.mockResolvedValue(new Response('webp', {
      status: 200, headers: { 'Content-Type': 'image/webp', 'X-Token': 'novo', 'X-Token-Expira-Em': expira },
    }))
    const imagem = await buscarImagem('/objetos/o1/foto')
    expect(imagem).toBeInstanceOf(Blob)
    expect(await imagem?.text()).toBe('webp')
    expect(new Headers(fetchFalso.mock.calls[0][1]?.headers).get('Authorization')).toBe('Bearer abc')
    expect(lerSessao()?.token).toBe('novo')
  })

  it('buscarImagem devolve null no 404 e lança ErroApi nos outros erros', async () => {
    fetchFalso.mockResolvedValueOnce(resposta(404, { detail: 'Foto não encontrada' }))
    await expect(buscarImagem('/objetos/o1/foto')).resolves.toBeNull()
    fetchFalso.mockResolvedValueOnce(resposta(403, { detail: 'Você não tem permissão para esta ação' }))
    const erro = await falha(buscarImagem('/objetos/o1/foto'))
    expect(erro.status).toBe(403)
  })

  it('limparSessao apaga o token', () => {
    guardarSessao('abc', futuro())
    limparSessao()
    expect(lerSessao()).toBeNull()
  })

  it('manda X-Comunidade com a comunidade guardada e não manda sem ela', async () => {
    guardarSessao('abc', futuro())
    fetchFalso.mockImplementation(async () => resposta(200, {}))
    await api('/objetos')
    expect(new Headers(fetchFalso.mock.calls[0][1]?.headers).has('X-Comunidade')).toBe(false)
    guardarComunidade('cm-a')
    expect(lerComunidade()).toBe('cm-a')
    expect(sessionStorage.getItem('emprestaAi.comunidade')).toBe('cm-a')
    await api('/objetos')
    expect(new Headers(fetchFalso.mock.calls[1][1]?.headers).get('X-Comunidade')).toBe('cm-a')
    guardarComunidade(null)
    expect(lerComunidade()).toBeNull()
    await api('/objetos')
    expect(new Headers(fetchFalso.mock.calls[2][1]?.headers).has('X-Comunidade')).toBe(false)
  })
})
