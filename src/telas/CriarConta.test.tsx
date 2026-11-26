import { render, screen } from '@testing-library/react'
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

async function preencher(dados: { email: string; username: string; senha: string; confirmacao: string }) {
  await userEvent.type(screen.getByLabelText('E-mail'), dados.email)
  await userEvent.type(screen.getByLabelText(/^Nome de usuário/), dados.username)
  await userEvent.type(screen.getByLabelText(/^Senha/), dados.senha)
  await userEvent.type(screen.getByLabelText('Confirme a senha'), dados.confirmacao)
  await userEvent.click(screen.getByRole('button', { name: 'Criar conta' }))
}

const ANA = { email: 'ana@exemplo.com', username: 'ana', senha: 'senha-da-ana', confirmacao: 'senha-da-ana' }

describe('criar conta (HU01, RN77)', () => {
  const fetchFalso = vi.fn<typeof fetch>()
  beforeEach(() => { vi.stubGlobal('fetch', fetchFalso) })
  afterEach(() => {
    fetchFalso.mockReset()
    vi.unstubAllGlobals()
  })

  it('a tela de entrar leva para "Criar conta" e volta', async () => {
    montar('/entrar')
    await userEvent.click(screen.getByRole('link', { name: 'Criar conta' }))
    expect(screen.getByRole('heading', { name: 'Criar conta' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('link', { name: 'Entrar' }))
    expect(screen.getByRole('heading', { name: 'Entrar' })).toBeInTheDocument()
  })

  it('cria a conta sem escolher perfil e volta para entrar com a mensagem', async () => {
    fetchFalso.mockResolvedValue(json(201, { id: '1', email: 'ana@exemplo.com', username: 'ana', perfil: 'Dono' }))
    montar()
    await preencher(ANA)
    expect(await screen.findByRole('heading', { name: 'Entrar' })).toBeInTheDocument()
    expect(screen.getByText('Conta criada. Entre com o seu e-mail ou nome de usuário')).toBeInTheDocument()
    const [url, init] = fetchFalso.mock.calls[0]
    expect(String(url)).toMatch(/\/auth\/criar-conta$/)
    expect(JSON.parse(String(init?.body))).toEqual({
      email: 'ana@exemplo.com', username: 'ana', senha: 'senha-da-ana', confirmacao_senha: 'senha-da-ana',
    })
    expect(screen.queryByLabelText(/perfil/i)).not.toBeInTheDocument()
  })

  it('mostra todos os erros da API juntos e continua na tela', async () => {
    fetchFalso.mockResolvedValue(json(422, {
      detail: 'E-mail inválido', erros: ['E-mail inválido', 'As senhas não conferem'],
    }))
    montar()
    await preencher({ ...ANA, email: 'ana', confirmacao: 'outra-senha' })
    expect(await screen.findByText('E-mail inválido')).toBeInTheDocument()
    expect(screen.getByText('As senhas não conferem')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Criar conta' })).toBeInTheDocument()
  })

  it('nome de usuário já usado', async () => {
    fetchFalso.mockResolvedValue(json(409, {
      detail: 'Já existe uma conta com este nome de usuário', erros: ['Já existe uma conta com este nome de usuário'],
    }))
    montar()
    await preencher({ ...ANA, username: 'Victor' })
    expect(await screen.findByText('Já existe uma conta com este nome de usuário')).toBeInTheDocument()
  })
})
