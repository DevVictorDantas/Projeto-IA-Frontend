import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { CONTA_ADMIN, apiFalsa, montarLogado } from '../../test/apiFalsa'

const ADMIN = { ...CONTA_ADMIN, ativa: true, criado_em: '2026-11-01T10:00:00Z' }
const VICTOR = { id: 'c-victor', email: 'victor@exemplo.com', username: 'victor', perfil: 'Dono', ativa: true, criado_em: '2026-11-02T10:00:00Z' }

const linha = (texto: string) => screen.getByRole('row', { name: new RegExp(texto) })

describe('Contas (HU18)', () => {
  afterEach(() => { vi.unstubAllGlobals() })

  it('lista as contas com perfil e situação por texto', async () => {
    apiFalsa({ 'GET /contas': { corpo: [ADMIN, VICTOR] } })
    montarLogado('/contas', CONTA_ADMIN)
    expect(await screen.findByRole('heading', { level: 1, name: 'Contas' })).toBeInTheDocument()
    expect(within(await screen.findByRole('row', { name: /victor@exemplo\.com/ })).getByText('Dono — ativa')).toBeInTheDocument()
    expect(within(linha('admin@ex.com')).getByText('Administrador — ativa')).toBeInTheDocument()
  })

  it('cadastra conta de dono e ela aparece na lista', async () => {
    let contas: object[] = [ADMIN]
    const pedidos = apiFalsa({
      'GET /contas': () => ({ corpo: contas }),
      'POST /contas': () => { contas = [ADMIN, VICTOR]; return { status: 201, corpo: VICTOR } },
    })
    montarLogado('/contas', CONTA_ADMIN)
    await userEvent.click(await screen.findByRole('button', { name: 'Nova conta' }))
    const janela = screen.getByRole('dialog', { name: 'Nova conta' })
    await userEvent.type(within(janela).getByLabelText('E-mail'), 'victor@exemplo.com')
    await userEvent.type(within(janela).getByLabelText(/^Nome de usuário/), 'victor')
    await userEvent.type(within(janela).getByLabelText(/^Senha inicial/), 'senha-forte-10')
    expect(within(janela).getByLabelText('Perfil')).toHaveValue('Dono')
    expect(within(janela).getByRole('option', { name: 'Contato' })).toBeInTheDocument()
    await userEvent.click(within(janela).getByRole('button', { name: 'Salvar' }))
    expect(await screen.findByRole('row', { name: /victor@exemplo\.com/ })).toBeInTheDocument()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(pedidos.find(p => p.metodo === 'POST')?.corpo).toEqual({
      email: 'victor@exemplo.com', username: 'victor', senha: 'senha-forte-10', perfil: 'Dono',
    })
  })

  it('e-mail já usado: mensagem da espec e a janela continua aberta', async () => {
    apiFalsa({
      'GET /contas': { corpo: [ADMIN] },
      'POST /contas': { status: 409, corpo: { detail: 'Já existe uma conta com este e-mail' } },
    })
    montarLogado('/contas', CONTA_ADMIN)
    await userEvent.click(await screen.findByRole('button', { name: 'Nova conta' }))
    await userEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Salvar' }))
    expect(await screen.findByText('Já existe uma conta com este e-mail')).toBeInTheDocument()
    expect(screen.getByRole('dialog', { name: 'Nova conta' })).toBeInTheDocument()
  })

  it('altera o perfil da conta', async () => {
    const pedidos = apiFalsa({
      'GET /contas': { corpo: [ADMIN, VICTOR] },
      'PATCH /contas/c-victor': { corpo: { ...VICTOR, perfil: 'Administrador' } },
    })
    montarLogado('/contas', CONTA_ADMIN)
    await userEvent.click(within(await screen.findByRole('row', { name: /victor@exemplo\.com/ })).getByRole('button', { name: 'Alterar perfil' }))
    const janela = screen.getByRole('dialog', { name: 'Alterar perfil' })
    await userEvent.selectOptions(within(janela).getByLabelText('Perfil'), 'Administrador')
    await userEvent.click(within(janela).getByRole('button', { name: 'Salvar' }))
    expect(pedidos.find(p => p.metodo === 'PATCH')?.corpo).toEqual({ perfil: 'Administrador' })
  })

  it('último administrador: a recusa aparece na janela e nada muda', async () => {
    apiFalsa({
      'GET /contas': { corpo: [ADMIN] },
      'PATCH /contas/c-admin': { status: 409, corpo: { detail: 'É preciso manter pelo menos um administrador ativo' } },
    })
    montarLogado('/contas', CONTA_ADMIN)
    await userEvent.click(within(await screen.findByRole('row', { name: /admin@ex\.com/ })).getByRole('button', { name: 'Desativar' }))
    await userEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Desativar' }))
    expect(await screen.findByText('É preciso manter pelo menos um administrador ativo')).toBeInTheDocument()
  })

  it('desativa e reativa a conta', async () => {
    let victor = VICTOR
    const pedidos = apiFalsa({
      'GET /contas': () => ({ corpo: [ADMIN, victor] }),
      'PATCH /contas/c-victor': p => { victor = { ...victor, ...(p.corpo as object) }; return { corpo: victor } },
    })
    montarLogado('/contas', CONTA_ADMIN)
    await userEvent.click(within(await screen.findByRole('row', { name: /victor@exemplo\.com/ })).getByRole('button', { name: 'Desativar' }))
    await userEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Desativar' }))
    expect(await within(linha('victor@exemplo.com')).findByText('Dono — desativada')).toBeInTheDocument()
    await userEvent.click(within(linha('victor@exemplo.com')).getByRole('button', { name: 'Reativar' }))
    expect(await within(linha('victor@exemplo.com')).findByText('Dono — ativa')).toBeInTheDocument()
    expect(pedidos.filter(p => p.metodo === 'PATCH').map(p => p.corpo)).toEqual([{ ativa: false }, { ativa: true }])
  })

  it('redefine a senha com o mínimo de 8 caracteres conferido pela API', async () => {
    const pedidos = apiFalsa({
      'GET /contas': { corpo: [ADMIN, VICTOR] },
      'PATCH /contas/c-victor': p => (String((p.corpo as { senha: string }).senha).length < 8
        ? { status: 422, corpo: { detail: 'A senha deve ter pelo menos 8 caracteres' } }
        : { corpo: VICTOR }),
    })
    montarLogado('/contas', CONTA_ADMIN)
    await userEvent.click(within(await screen.findByRole('row', { name: /victor@exemplo\.com/ })).getByRole('button', { name: 'Redefinir senha' }))
    const janela = screen.getByRole('dialog', { name: 'Redefinir senha' })
    await userEvent.type(within(janela).getByLabelText(/^Nova senha/), 'curta')
    await userEvent.click(within(janela).getByRole('button', { name: 'Salvar' }))
    expect(await within(janela).findByText('A senha deve ter pelo menos 8 caracteres')).toBeInTheDocument()
    await userEvent.type(within(janela).getByLabelText(/^Nova senha/), '-agora-longa')
    await userEvent.click(within(janela).getByRole('button', { name: 'Salvar' }))
    expect(await screen.findByText('Senha redefinida. A conta precisa entrar de novo.')).toBeInTheDocument()
    expect(pedidos.filter(p => p.metodo === 'PATCH').at(-1)?.corpo).toEqual({ senha: 'curta-agora-longa' })
  })

  it('não mostra o seletor de conta de trabalho na tela de contas', async () => {
    apiFalsa({ 'GET /contas': { corpo: [ADMIN] } })
    montarLogado('/contas', CONTA_ADMIN)
    await screen.findByRole('row', { name: /admin@ex\.com/ })
    expect(screen.queryByLabelText('Trabalhando na conta')).not.toBeInTheDocument()
  })
})
