// Links das mensagens do WhatsApp: `?comunidade=<id>` troca a comunidade e, sem sessão, volta ao caminho depois de entrar.
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { CONTA_DONO, CONTA_MEMBRO_2C, apiFalsa, montarLogado, montarSemSessao, type Pedido } from '../test/apiFalsa'

afterEach(() => { vi.unstubAllGlobals() })

const OBJETOS = { 'GET /objetos': { corpo: { itens: [], mensagem: 'Nenhum objeto cadastrado', categorias: [] } } }
const pedidosDeObjetos = (pedidos: Pedido[]) => pedidos.filter(p => p.caminho === '/objetos')

describe('?comunidade= nos links', () => {
  it('troca para a comunidade do link antes de carregar a tela', async () => {
    const pedidos = apiFalsa(OBJETOS)
    montarLogado('/objetos?comunidade=cm-b', CONTA_MEMBRO_2C)
    expect(await screen.findByText('Nenhum objeto cadastrado')).toBeInTheDocument()
    const lista = pedidosDeObjetos(pedidos)
    expect(lista.length).toBeGreaterThan(0)
    expect(lista.every(p => p.cabecalhos.get('X-Comunidade') === 'cm-b')).toBe(true)
    expect(sessionStorage.getItem('emprestaAi.comunidade')).toBe('cm-b')
    expect(localStorage.getItem('emprestaAi.ultimaComunidade.c-dois')).toBe('cm-b')
  })

  it('comunidade sem acesso é ignorada', async () => {
    const pedidos = apiFalsa(OBJETOS)
    montarLogado('/objetos?comunidade=cm-outra', CONTA_DONO)
    expect(await screen.findByText('Nenhum objeto cadastrado')).toBeInTheDocument()
    expect(pedidosDeObjetos(pedidos).every(p => p.cabecalhos.get('X-Comunidade') === 'cm-a')).toBe(true)
  })

  it('sem sessão, depois de entrar volta ao caminho pedido, na comunidade do link', async () => {
    const pedidos = apiFalsa({
      ...OBJETOS,
      'POST /auth/entrar': {
        corpo: { access_token: 't', token_type: 'bearer', expira_em: new Date(Date.now() + 3_600_000).toISOString(), conta: CONTA_MEMBRO_2C },
      },
    })
    montarSemSessao('/objetos?comunidade=cm-b')
    await userEvent.type(await screen.findByLabelText('E-mail ou nome de usuário'), 'dois')
    await userEvent.type(screen.getByLabelText('Senha'), 'segredo123')
    await userEvent.click(screen.getByRole('button', { name: 'Entrar' }))
    expect(await screen.findByText('Nenhum objeto cadastrado')).toBeInTheDocument()
    await waitFor(() => expect(pedidosDeObjetos(pedidos).length).toBeGreaterThan(0))
    expect(pedidosDeObjetos(pedidos).every(p => p.cabecalhos.get('X-Comunidade') === 'cm-b')).toBe(true)
  })
})
