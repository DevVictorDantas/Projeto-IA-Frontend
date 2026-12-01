import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { guardarSessao } from './api/cliente'
import { Rotas } from './Rotas'
import { guardarConta, type Perfil } from './sessao/contexto'
import { SessaoProvider } from './sessao/SessaoProvider'

function logado(perfil: Perfil) {
  guardarSessao('t', new Date(Date.now() + 3_600_000).toISOString())
  guardarConta({ id: '1', email: `${perfil.toLowerCase()}@ex.com`, username: 'x', perfil })
}

function montar(caminho: string) {
  render(
    <SessaoProvider>
      <MemoryRouter initialEntries={[caminho]}>
        <Rotas />
      </MemoryRouter>
    </SessaoProvider>,
  )
}

const menu = () => screen.getByRole('navigation', { name: 'Principal' })

describe('casca e rotas', () => {
  const fetchFalso = vi.fn<typeof fetch>()
  beforeEach(() => { vi.stubGlobal('fetch', fetchFalso) })
  afterEach(() => {
    fetchFalso.mockReset()
    vi.unstubAllGlobals()
  })

  it('sem sessão, qualquer tela leva para a de entrar (RN01)', () => {
    montar('/objetos')
    expect(screen.getByRole('heading', { name: 'Entrar' })).toBeInTheDocument()
  })

  it('Dono não vê Contas nem Permissões no menu', () => {
    logado('Dono')
    montar('/')
    expect(menu()).toHaveTextContent('Empréstimos')
    expect(screen.queryByRole('link', { name: 'Contas' })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Permissões' })).not.toBeInTheDocument()
  })

  it('Administrador vê Contas e Permissões no menu', () => {
    logado('Administrador')
    montar('/')
    expect(screen.getByRole('link', { name: 'Contas' })).toHaveAttribute('href', '/contas')
    expect(screen.getByRole('link', { name: 'Permissões' })).toHaveAttribute('href', '/permissoes')
  })

  it('Dono que digita /contas volta para o início', () => {
    logado('Dono')
    montar('/contas')
    expect(screen.getByRole('heading', { level: 1, name: 'Início' })).toBeInTheDocument()
  })

  it('Administrador abre a tela de permissões', () => {
    logado('Administrador')
    montar('/permissoes')
    expect(screen.getByRole('heading', { level: 1, name: 'Permissões' })).toBeInTheDocument()
  })

  it('o item da tela atual fica marcado', () => {
    logado('Dono')
    montar('/objetos/123')
    expect(within(menu()).getByRole('link', { name: 'Objetos' })).toHaveAttribute('aria-current', 'page')
  })

  it('Sair volta para a tela de entrar', async () => {
    logado('Dono')
    fetchFalso.mockResolvedValue(new Response(null, { status: 204 }))
    montar('/')
    await userEvent.click(screen.getByRole('button', { name: 'Sair' }))
    expect(await screen.findByRole('heading', { name: 'Entrar' })).toBeInTheDocument()
  })

  it('compactar o menu guarda a preferência', async () => {
    logado('Dono')
    montar('/')
    await userEvent.click(screen.getByRole('button', { name: 'Compactar menu' }))
    expect(screen.getByRole('button', { name: 'Ampliar menu' })).toHaveAttribute('aria-expanded', 'false')
    expect(localStorage.getItem('emprestaAi.menuCompacto')).toBe('1')
  })

  it('o botão de compactar são os três traços no topo do menu, sem texto, como no Gmail', () => {
    logado('Dono')
    montar('/')
    const lateral = document.getElementById('menu-lateral')!
    const botao = within(lateral).getByRole('button', { name: 'Compactar menu' })
    expect(botao).toHaveTextContent('')
    expect(botao).toHaveAttribute('title', 'Compactar menu')
    const nav = within(lateral).getByRole('navigation', { name: 'Principal' })
    expect(botao.compareDocumentPosition(nav) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(botao.closest('.topo-lateral')).not.toBeNull()
  })
})
