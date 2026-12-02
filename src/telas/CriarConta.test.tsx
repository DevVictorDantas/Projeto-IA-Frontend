import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Rotas } from '../Rotas'
import { SessaoProvider } from '../sessao/SessaoProvider'

function json(status: number, corpo: unknown) {
  return new Response(JSON.stringify(corpo), { status, headers: { 'Content-Type': 'application/json' } })
}

function montar(caminho = '/criar-conta') {
  render(
    <SessaoProvider>
      <MemoryRouter initialEntries={[caminho]}>
        <Rotas />
      </MemoryRouter>
    </SessaoProvider>,
  )
}

async function escolherComunidade(texto = 'Aur', nome = 'Residencial Aurora') {
  await userEvent.type(screen.getByRole('combobox', { name: 'Comunidade' }), texto)
  await userEvent.click(await screen.findByRole('option', { name: nome }))
}

async function preencher(dados: { email: string; username: string; senha: string; confirmacao: string }, comunidade = true) {
  if (comunidade) await escolherComunidade()
  await userEvent.type(screen.getByLabelText('E-mail'), dados.email)
  await userEvent.type(screen.getByLabelText(/^Nome de usuário/), dados.username)
  await userEvent.type(screen.getByLabelText(/^Senha/), dados.senha)
  await userEvent.type(screen.getByLabelText('Confirme a senha'), dados.confirmacao)
  await userEvent.click(screen.getByRole('button', { name: 'Criar conta' }))
}

const ANA = { email: 'ana@exemplo.com', username: 'ana', senha: 'senha-da-ana', confirmacao: 'senha-da-ana' }

const AURORA = { id: 'cm-a', nome: 'Residencial Aurora' }

function rotaBusca(url: string) {
  return url.includes('/comunidades/busca')
}

describe('criar conta (HU01, RN77)', () => {
  const fetchFalso = vi.fn<typeof fetch>()
  beforeEach(() => {
    vi.stubGlobal('fetch', fetchFalso)
    fetchFalso.mockImplementation(async (entrada) => {
      if (rotaBusca(String(entrada))) return json(200, [AURORA])
      return json(201, { id: '1', email: 'ana@exemplo.com', username: 'ana', comunidade: AURORA })
    })
  })
  afterEach(() => {
    fetchFalso.mockReset()
    vi.unstubAllGlobals()
  })

  const chamadas = (filtro: (u: string) => boolean) => fetchFalso.mock.calls.filter(([u]) => filtro(String(u)))

  it('a tela de entrar leva para "Criar conta" e volta', async () => {
    montar('/entrar')
    await userEvent.click(screen.getByRole('link', { name: 'Criar conta' }))
    expect(screen.getByRole('heading', { name: 'Criar conta' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('link', { name: 'Entrar' }))
    expect(screen.getByRole('heading', { name: 'Entrar' })).toBeInTheDocument()
  })

  it('não tem "Sou dono", "Peguei emprestado" nem código de convite', () => {
    montar()
    expect(screen.queryByText(/Sou dono/)).not.toBeInTheDocument()
    expect(screen.queryByText(/Peguei emprestado/)).not.toBeInTheDocument()
    expect(screen.queryByLabelText(/convite/i)).not.toBeInTheDocument()
    expect(screen.queryByRole('radio')).not.toBeInTheDocument()
  })

  it('o campo Comunidade só busca com 3 letras (após trim)', async () => {
    montar()
    const campo = screen.getByRole('combobox', { name: 'Comunidade' })
    await userEvent.type(campo, 'Au')
    await userEvent.type(campo, ' ')
    expect(chamadas(rotaBusca)).toHaveLength(0)
    await userEvent.clear(campo)
    await userEvent.type(campo, 'Aur')
    expect(await screen.findByRole('option', { name: 'Residencial Aurora' })).toBeInTheDocument()
    expect(String(chamadas(rotaBusca)[0][0])).toMatch(/\/comunidades\/busca\?q=Aur$/)
  })

  it('mostra até 10 opções', async () => {
    fetchFalso.mockImplementation(async () =>
      json(200, Array.from({ length: 12 }, (_, i) => ({ id: `c${i}`, nome: `Comunidade ${i}` }))))
    montar()
    await userEvent.type(screen.getByRole('combobox', { name: 'Comunidade' }), 'Com')
    await screen.findAllByRole('option')
    expect(screen.getAllByRole('option')).toHaveLength(10)
  })

  it('dá para escolher a comunidade só com o teclado', async () => {
    montar()
    await userEvent.type(screen.getByRole('combobox', { name: 'Comunidade' }), 'Aur')
    await screen.findByRole('option', { name: 'Residencial Aurora' })
    await userEvent.keyboard('{ArrowDown}{Enter}')
    expect(screen.getByRole('combobox', { name: 'Comunidade' })).toHaveValue('Residencial Aurora')
    expect(screen.queryByRole('option')).not.toBeInTheDocument()
  })

  it('o envio leva comunidade_id e volta para entrar com a mensagem', async () => {
    montar()
    await preencher(ANA)
    expect(await screen.findByRole('heading', { name: 'Entrar' })).toBeInTheDocument()
    expect(screen.getByText('Cadastro enviado. Aguarde a aprovação do administrador da comunidade Residencial Aurora.')).toBeInTheDocument()
    const [url, init] = chamadas(u => u.endsWith('/auth/criar-conta'))[0]
    expect(String(url)).toMatch(/\/auth\/criar-conta$/)
    expect(JSON.parse(String(init?.body))).toEqual({
      email: 'ana@exemplo.com', username: 'ana', senha: 'senha-da-ana', confirmacao_senha: 'senha-da-ana', comunidade_id: 'cm-a',
    })
  })

  it('sem escolher a comunidade, a mensagem da API aparece com as outras', async () => {
    fetchFalso.mockImplementation(async () => json(422, {
      detail: 'E-mail inválido', erros: ['E-mail inválido', 'Escolha a comunidade'],
    }))
    montar()
    await preencher({ ...ANA, email: 'ana' }, false)
    expect(await screen.findByText('Escolha a comunidade')).toBeInTheDocument()
    expect(screen.getByText('E-mail inválido')).toBeInTheDocument()
    const corpo = JSON.parse(String(fetchFalso.mock.calls[0][1]?.body))
    expect(corpo.comunidade_id).toBe('')
  })

  it('mudar o texto depois de escolher descarta a escolha', async () => {
    fetchFalso.mockImplementation(async (entrada) =>
      rotaBusca(String(entrada)) ? json(200, [AURORA]) : json(422, { detail: 'Escolha a comunidade', erros: ['Escolha a comunidade'] }))
    montar()
    await escolherComunidade()
    await userEvent.type(screen.getByRole('combobox', { name: 'Comunidade' }), 'x')
    await userEvent.type(screen.getByLabelText('E-mail'), 'a@b.com')
    await userEvent.click(screen.getByRole('button', { name: 'Criar conta' }))
    await waitFor(() => expect(chamadas(u => u.endsWith('/auth/criar-conta'))).toHaveLength(1))
    expect(JSON.parse(String(chamadas(u => u.endsWith('/auth/criar-conta'))[0][1]?.body)).comunidade_id).toBe('')
  })

  it('muitas tentativas (429) mostra a mensagem da API', async () => {
    fetchFalso.mockImplementation(async (entrada) =>
      rotaBusca(String(entrada)) ? json(200, [AURORA]) : json(429, { detail: 'Muitas tentativas. Tente novamente mais tarde' }))
    montar()
    await preencher(ANA)
    expect(await screen.findByText('Muitas tentativas. Tente novamente mais tarde')).toBeInTheDocument()
  })

  it('nome de usuário já usado', async () => {
    fetchFalso.mockImplementation(async (entrada) =>
      rotaBusca(String(entrada)) ? json(200, [AURORA]) : json(409, {
        detail: 'Já existe uma conta com este nome de usuário', erros: ['Já existe uma conta com este nome de usuário'],
      }))
    montar()
    await preencher({ ...ANA, username: 'Victor' })
    expect(await screen.findByText('Já existe uma conta com este nome de usuário')).toBeInTheDocument()
  })
})
