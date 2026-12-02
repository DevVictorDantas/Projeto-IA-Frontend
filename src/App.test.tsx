import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { guardarComunidade, guardarSessao } from './api/cliente'
import { Rotas } from './Rotas'
import { guardarConta, type Conta } from './sessao/contexto'
import { SessaoProvider } from './sessao/SessaoProvider'

type Tipo = 'Membro' | 'Administrador'

/** Membro comum ou administrador da plataforma (e da comunidade) numa comunidade. */
function logado(tipo: Tipo) {
  const modulos = ['objetos', 'contatos', 'emprestimos', 'pontos_facultativos', 'peguei_emprestado']
  const conta: Conta = {
    id: '1', email: `${tipo.toLowerCase()}@ex.com`, username: 'x', administrador_plataforma: tipo === 'Administrador', pendentes: [],
    comunidades: [{ id: 'cm-a', nome: 'Residencial Aurora', papel: tipo, modulos }],
  }
  guardarSessao('t', new Date(Date.now() + 3_600_000).toISOString())
  guardarConta(conta)
  guardarComunidade('cm-a')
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

  it('Membro não vê Membros, Comunidades, Contas nem Permissões no menu', () => {
    logado('Membro')
    montar('/')
    expect(menu()).toHaveTextContent('Emprestei')
    for (const nome of ['Membros', 'Comunidades', 'Contas', 'Permissões']) {
      expect(screen.queryByRole('link', { name: nome })).not.toBeInTheDocument()
    }
  })

  it('Administrador da plataforma vê Membros, Comunidades, Contas e Permissões no menu', () => {
    logado('Administrador')
    montar('/')
    expect(screen.getByRole('link', { name: 'Contas' })).toHaveAttribute('href', '/contas')
    expect(screen.getByRole('link', { name: 'Permissões' })).toHaveAttribute('href', '/permissoes')
    expect(screen.getByRole('link', { name: 'Membros' })).toHaveAttribute('href', '/membros')
    expect(screen.getByRole('link', { name: 'Comunidades' })).toHaveAttribute('href', '/comunidades')
  })

  it('Membro que digita /contas volta para o início', () => {
    logado('Membro')
    montar('/contas')
    expect(screen.getByRole('heading', { level: 1, name: 'Início' })).toBeInTheDocument()
  })

  it('Administrador abre a tela de permissões', async () => {
    logado('Administrador')
    montar('/permissoes')
    expect(await screen.findByRole('heading', { level: 1, name: 'Permissões' })).toBeInTheDocument()
  })

  it('o item da tela atual fica marcado', () => {
    logado('Membro')
    montar('/objetos/123')
    expect(within(menu()).getByRole('link', { name: 'Meus objetos' })).toHaveAttribute('aria-current', 'page')
  })

  it('Sair volta para a tela de entrar', async () => {
    logado('Membro')
    fetchFalso.mockResolvedValue(new Response(null, { status: 204 }))
    montar('/')
    await userEvent.click(screen.getByRole('button', { name: 'Sair' }))
    expect(await screen.findByRole('heading', { name: 'Entrar' })).toBeInTheDocument()
  })

  it('compactar o menu guarda a preferência', async () => {
    logado('Membro')
    montar('/')
    await userEvent.click(screen.getByRole('button', { name: 'Compactar menu' }))
    expect(screen.getByRole('button', { name: 'Ampliar menu' })).toHaveAttribute('aria-expanded', 'false')
    expect(localStorage.getItem('emprestaAi.menuCompacto')).toBe('1')
  })

  it('o botão de compactar são os três traços no topo do menu, sem texto, como no Gmail', () => {
    logado('Membro')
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
