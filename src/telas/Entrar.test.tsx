import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { SessaoProvider } from '../sessao/SessaoProvider'
import { Entrar } from './Entrar'

function json(status: number, corpo: unknown) {
  return new Response(JSON.stringify(corpo), { status, headers: { 'Content-Type': 'application/json' } })
}

function montar() {
  render(
    <SessaoProvider>
      <MemoryRouter initialEntries={['/entrar']}>
        <Routes>
          <Route path="/entrar" element={<Entrar />} />
          <Route path="/" element={<h1>Início</h1>} />
        </Routes>
      </MemoryRouter>
    </SessaoProvider>,
  )
}

async function preencher(login: string, senha: string) {
  if (login) await userEvent.type(screen.getByLabelText('E-mail ou nome de usuário'), login)
  if (senha) await userEvent.type(screen.getByLabelText('Senha'), senha)
  await userEvent.click(screen.getByRole('button', { name: 'Entrar' }))
}

describe('tela de entrar (HU01)', () => {
  const fetchFalso = vi.fn<typeof fetch>()
  beforeEach(() => { vi.stubGlobal('fetch', fetchFalso) })
  afterEach(() => {
    fetchFalso.mockReset()
    vi.unstubAllGlobals()
  })

  it('tem o link para o visitante criar a própria conta (RN77)', () => {
    montar()
    expect(screen.getByRole('link', { name: 'Criar conta' })).toHaveAttribute('href', '/criar-conta')
  })

  it('campos vazios mostram as mensagens sem chamar a API', async () => {
    montar()
    await preencher('', '')
    expect(screen.getByText('Informe o e-mail ou nome de usuário')).toBeInTheDocument()
    expect(screen.getByText('Informe a senha')).toBeInTheDocument()
    expect(fetchFalso).not.toHaveBeenCalled()
  })

  it('entra com o nome de usuário e vai para o início', async () => {
    fetchFalso.mockResolvedValue(json(200, {
      access_token: 't', token_type: 'bearer', expira_em: new Date(Date.now() + 3_600_000).toISOString(),
      conta: { id: '1', email: 'victor@exemplo.com', username: 'victor', administrador_plataforma: false, pendentes: [],
        comunidades: [{ id: 'cm-a', nome: 'Residencial Aurora', papel: 'Membro', modulos: ['emprestimos'] }] },
    }))
    montar()
    await preencher('Victor', 'senha-boa-123')
    expect(await screen.findByRole('heading', { name: 'Início' })).toBeInTheDocument()
    const [, init] = fetchFalso.mock.calls[0]
    expect(init?.body).toBe('{"login":"Victor","senha":"senha-boa-123"}')
  })

  it('senha errada mostra a mensagem da espec e continua na tela', async () => {
    fetchFalso.mockResolvedValue(json(401, { detail: 'Usuário ou senha incorretos' }))
    montar()
    await preencher('victor', 'errada')
    expect(await screen.findByText('Usuário ou senha incorretos')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Entrar' })).toBeInTheDocument()
  })

  it('cadastro aguardando aprovação mostra a mensagem e continua na tela', async () => {
    fetchFalso.mockResolvedValue(json(401, { detail: 'Seu cadastro ainda está aguardando aprovação' }))
    montar()
    await preencher('ana', 'senha-boa-123')
    expect(await screen.findByText('Seu cadastro ainda está aguardando aprovação')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Entrar' })).toBeInTheDocument()
  })

  it('conta desativada mostra a mensagem da espec', async () => {
    fetchFalso.mockResolvedValue(json(403, { detail: 'Conta desativada. Fale com o administrador do sistema' }))
    montar()
    await preencher('victor', 'senha-boa-123')
    expect(await screen.findByText('Conta desativada. Fale com o administrador do sistema')).toBeInTheDocument()
  })

  it('servidor fora do ar mostra aviso em vez de quebrar', async () => {
    fetchFalso.mockRejectedValue(new TypeError('Failed to fetch'))
    montar()
    await preencher('victor', 'senha-boa-123')
    expect(await screen.findByText('Não foi possível falar com o servidor. Tente novamente')).toBeInTheDocument()
  })
})
