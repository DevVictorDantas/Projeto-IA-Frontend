import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { CONTA_ADMIN, apiFalsa, montarLogado } from '../../test/apiFalsa'

const ADMIN = { id: CONTA_ADMIN.id, email: CONTA_ADMIN.email, username: CONTA_ADMIN.username, administrador_plataforma: true, ativa: true, criado_em: '2026-11-01T10:00:00Z' }
const VICTOR = { id: 'c-victor', email: 'victor@exemplo.com', username: 'victor', administrador_plataforma: false, ativa: true, criado_em: '2026-11-02T10:00:00Z' }
const COMUNIDADES = [
  { id: 'cm-a', nome: 'Residencial Aurora', ativa: true, membros: 2, pendentes: 0 },
  { id: 'cm-b', nome: 'Vila Brisa', ativa: true, membros: 1, pendentes: 0 },
  { id: 'cm-x', nome: 'Antiga', ativa: false, membros: 0, pendentes: 0 },
]

const MSG_ULTIMO = 'É preciso manter pelo menos um administrador da plataforma ativo'
const linha = (texto: string) => screen.getByRole('row', { name: new RegExp(texto) })

describe('Contas (HU18, plataforma)', () => {
  afterEach(() => { vi.unstubAllGlobals() })

  it('lista as contas com situação e marca de administrador da plataforma por texto', async () => {
    apiFalsa({ 'GET /contas': { corpo: [ADMIN, VICTOR] }, 'GET /comunidades': { corpo: COMUNIDADES } })
    montarLogado('/contas', CONTA_ADMIN)
    expect(await screen.findByRole('heading', { level: 1, name: 'Contas' })).toBeInTheDocument()
    expect(within(await screen.findByRole('row', { name: /victor@exemplo\.com/ })).getByText('ativa')).toBeInTheDocument()
    expect(within(linha('victor@exemplo.com')).queryByText('Administrador da plataforma')).not.toBeInTheDocument()
    expect(within(linha('admin@ex.com')).getByText('Administrador da plataforma')).toBeInTheDocument()
  })

  it('cadastra conta pedindo comunidade e papel (sem perfil)', async () => {
    let contas: object[] = [ADMIN]
    const pedidos = apiFalsa({
      'GET /contas': () => ({ corpo: contas }),
      'GET /comunidades': { corpo: COMUNIDADES },
      'POST /contas': () => { contas = [ADMIN, VICTOR]; return { status: 201, corpo: VICTOR } },
    })
    montarLogado('/contas', CONTA_ADMIN)
    await userEvent.click(await screen.findByRole('button', { name: 'Nova conta' }))
    const janela = screen.getByRole('dialog', { name: 'Nova conta' })
    await userEvent.type(within(janela).getByLabelText('E-mail'), 'victor@exemplo.com')
    await userEvent.type(within(janela).getByLabelText(/^Nome de usuário/), 'victor')
    await userEvent.type(within(janela).getByLabelText(/^Senha inicial/), 'senha-forte-10')
    expect(within(janela).queryByLabelText('Perfil')).not.toBeInTheDocument()
    expect(within(janela).queryByRole('option', { name: 'Antiga' })).not.toBeInTheDocument()
    await userEvent.selectOptions(within(janela).getByLabelText('Comunidade'), 'Vila Brisa')
    expect(within(janela).getByLabelText('Papel')).toHaveValue('Membro')
    await userEvent.selectOptions(within(janela).getByLabelText('Papel'), 'Administrador')
    await userEvent.click(within(janela).getByRole('button', { name: 'Salvar' }))
    expect(await screen.findByRole('row', { name: /victor@exemplo\.com/ })).toBeInTheDocument()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(pedidos.find(p => p.metodo === 'POST')?.corpo).toEqual({
      email: 'victor@exemplo.com', username: 'victor', senha: 'senha-forte-10', comunidade_id: 'cm-b', papel: 'Administrador',
    })
  })

  it('e-mail já usado: mensagem da espec e a janela continua aberta', async () => {
    apiFalsa({
      'GET /contas': { corpo: [ADMIN] },
      'GET /comunidades': { corpo: COMUNIDADES },
      'POST /contas': { status: 409, corpo: { detail: 'Já existe uma conta com este e-mail' } },
    })
    montarLogado('/contas', CONTA_ADMIN)
    await userEvent.click(await screen.findByRole('button', { name: 'Nova conta' }))
    await userEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Salvar' }))
    expect(await screen.findByText('Já existe uma conta com este e-mail')).toBeInTheDocument()
    expect(screen.getByRole('dialog', { name: 'Nova conta' })).toBeInTheDocument()
  })

  it('marca "Administrador da plataforma" na conta', async () => {
    const pedidos = apiFalsa({
      'GET /contas': { corpo: [ADMIN, VICTOR] },
      'GET /comunidades': { corpo: COMUNIDADES },
      'PATCH /contas/c-victor': { corpo: { ...VICTOR, administrador_plataforma: true } },
    })
    montarLogado('/contas', CONTA_ADMIN)
    await userEvent.click(within(await screen.findByRole('row', { name: /victor@exemplo\.com/ })).getByRole('button', { name: 'Administração da plataforma' }))
    const janela = screen.getByRole('dialog', { name: 'Administração da plataforma' })
    const marca = within(janela).getByRole('checkbox', { name: 'Administrador da plataforma' })
    expect(marca).not.toBeChecked()
    await userEvent.click(marca)
    await userEvent.click(within(janela).getByRole('button', { name: 'Salvar' }))
    expect(pedidos.find(p => p.metodo === 'PATCH')?.corpo).toEqual({ administrador_plataforma: true })
  })

  it('último administrador: a recusa aparece na janela e nada muda', async () => {
    apiFalsa({
      'GET /contas': { corpo: [ADMIN] },
      'GET /comunidades': { corpo: COMUNIDADES },
      'PATCH /contas/c-admin': { status: 409, corpo: { detail: MSG_ULTIMO } },
    })
    montarLogado('/contas', CONTA_ADMIN)
    await userEvent.click(within(await screen.findByRole('row', { name: /admin@ex\.com/ })).getByRole('button', { name: 'Desativar' }))
    await userEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Desativar' }))
    expect(await screen.findByText(MSG_ULTIMO)).toBeInTheDocument()
  })

  it('tirar a marca do último administrador da plataforma: o 409 aparece na janela', async () => {
    apiFalsa({
      'GET /contas': { corpo: [ADMIN] },
      'GET /comunidades': { corpo: COMUNIDADES },
      'PATCH /contas/c-admin': { status: 409, corpo: { detail: MSG_ULTIMO } },
    })
    montarLogado('/contas', CONTA_ADMIN)
    await userEvent.click(within(await screen.findByRole('row', { name: /admin@ex\.com/ })).getByRole('button', { name: 'Administração da plataforma' }))
    const janela = screen.getByRole('dialog')
    await userEvent.click(within(janela).getByRole('checkbox', { name: 'Administrador da plataforma' }))
    await userEvent.click(within(janela).getByRole('button', { name: 'Salvar' }))
    expect(await within(janela).findByText(MSG_ULTIMO)).toBeInTheDocument()
  })

  it('desativa e reativa a conta', async () => {
    let victor = VICTOR
    const pedidos = apiFalsa({
      'GET /contas': () => ({ corpo: [ADMIN, victor] }),
      'GET /comunidades': { corpo: COMUNIDADES },
      'PATCH /contas/c-victor': p => { victor = { ...victor, ...(p.corpo as object) }; return { corpo: victor } },
    })
    montarLogado('/contas', CONTA_ADMIN)
    await userEvent.click(within(await screen.findByRole('row', { name: /victor@exemplo\.com/ })).getByRole('button', { name: 'Desativar' }))
    await userEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Desativar' }))
    expect(await within(linha('victor@exemplo.com')).findByText('desativada')).toBeInTheDocument()
    await userEvent.click(within(linha('victor@exemplo.com')).getByRole('button', { name: 'Reativar' }))
    expect(await within(linha('victor@exemplo.com')).findByText('ativa')).toBeInTheDocument()
    expect(pedidos.filter(p => p.metodo === 'PATCH').map(p => p.corpo)).toEqual([{ ativa: false }, { ativa: true }])
  })

  it('redefine a senha com o mínimo de 8 caracteres conferido pela API', async () => {
    const pedidos = apiFalsa({
      'GET /contas': { corpo: [ADMIN, VICTOR] },
      'GET /comunidades': { corpo: COMUNIDADES },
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
    apiFalsa({ 'GET /contas': { corpo: [ADMIN] }, 'GET /comunidades': { corpo: COMUNIDADES } })
    montarLogado('/contas', CONTA_ADMIN)
    await screen.findByRole('row', { name: /admin@ex\.com/ })
    expect(screen.queryByLabelText('Trabalhando na conta')).not.toBeInTheDocument()
  })
})
