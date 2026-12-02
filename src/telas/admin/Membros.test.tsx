import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { CONTA_ADMIN, CONTA_DONO, apiFalsa, montarLogado } from '../../test/apiFalsa'

const item = (id: string, username: string, papel: string, situacao: string) => ({
  id, conta_id: `c-${username}`, username, email: `${username}@ex.com`, papel, situacao, pedido_em: '2026-11-20T10:00:00Z',
})
const ADMIN = item('p-admin', 'admin', 'Administrador', 'Aprovada')
const ANA = item('p-ana', 'ana', 'Membro', 'Aprovada')
const BETO = item('p-beto', 'beto', 'Membro', 'Suspensa')
const NOVO = item('p-novo', 'novo', 'Membro', 'Pendente')
const linha = (texto: string) => screen.getByRole('row', { name: new RegExp(texto) })

describe('Membros', () => {
  afterEach(() => { vi.unstubAllGlobals() })

  it('lista pendentes e membros com papel e situação', async () => {
    apiFalsa({ 'GET /participacoes': { corpo: { pendentes: [NOVO], membros: [ADMIN, ANA, BETO] } } })
    montarLogado('/membros', CONTA_ADMIN)
    const pend = await screen.findByRole('region', { name: 'Cadastros pendentes' })
    expect(within(pend).getByText('novo@ex.com')).toBeInTheDocument()
    expect(within(linha('ana@ex.com')).getByText('Membro — Aprovada')).toBeInTheDocument()
    expect(within(linha('beto@ex.com')).getByText('Membro — Suspensa')).toBeInTheDocument()
    expect(within(linha('beto@ex.com')).getByRole('button', { name: 'Reativar' })).toBeInTheDocument()
    expect(within(linha('ana@ex.com')).getByRole('button', { name: 'Suspender' })).toBeInTheDocument()
    expect(within(linha('ana@ex.com')).getByRole('button', { name: 'Tornar administrador' })).toBeInTheDocument()
    expect(within(linha('admin@ex.com')).getByRole('button', { name: 'Tornar membro' })).toBeInTheDocument()
  })

  it('aprova um cadastro pendente', async () => {
    let lista = { pendentes: [NOVO], membros: [ADMIN] }
    const pedidos = apiFalsa({
      'GET /participacoes': () => ({ corpo: lista }),
      'PATCH /participacoes/p-novo': () => { lista = { pendentes: [], membros: [ADMIN, { ...NOVO, situacao: 'Aprovada' }] }; return { corpo: lista.membros[1] } },
    })
    montarLogado('/membros', CONTA_ADMIN)
    await userEvent.click(await screen.findByRole('button', { name: 'Aprovar' }))
    expect(await screen.findByText('Membro — Aprovada')).toBeInTheDocument()
    expect(pedidos.find(p => p.metodo === 'PATCH')?.corpo).toEqual({ situacao: 'Aprovada' })
  })

  it('recusa com confirmação', async () => {
    let lista = { pendentes: [NOVO], membros: [ADMIN] }
    const pedidos = apiFalsa({
      'GET /participacoes': () => ({ corpo: lista }),
      'DELETE /participacoes/p-novo': () => { lista = { pendentes: [], membros: [ADMIN] }; return { status: 204 } },
    })
    montarLogado('/membros', CONTA_ADMIN)
    await userEvent.click(await screen.findByRole('button', { name: 'Recusar' }))
    expect(pedidos.some(p => p.metodo === 'DELETE')).toBe(false)
    await userEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Recusar' }))
    expect(await screen.findByText('Nenhum cadastro aguardando aprovação')).toBeInTheDocument()
    expect(pedidos.some(p => p.metodo === 'DELETE')).toBe(true)
  })

  it('suspende e reativa', async () => {
    const pedidos = apiFalsa({
      'GET /participacoes': { corpo: { pendentes: [], membros: [ADMIN, ANA, BETO] } },
      'PATCH /participacoes/p-ana': { corpo: { ...ANA, situacao: 'Suspensa' } },
      'PATCH /participacoes/p-beto': { corpo: { ...BETO, situacao: 'Aprovada' } },
    })
    montarLogado('/membros', CONTA_ADMIN)
    await screen.findByRole('row', { name: /ana@ex\.com/ })
    await userEvent.click(within(linha('ana@ex.com')).getByRole('button', { name: 'Suspender' }))
    await userEvent.click(within(linha('beto@ex.com')).getByRole('button', { name: 'Reativar' }))
    const corpos = pedidos.filter(p => p.metodo === 'PATCH').map(p => p.corpo)
    expect(corpos).toEqual([{ situacao: 'Suspensa' }, { situacao: 'Aprovada' }])
  })

  it('troca o papel', async () => {
    const pedidos = apiFalsa({
      'GET /participacoes': { corpo: { pendentes: [], membros: [ADMIN, ANA] } },
      'PATCH /participacoes/p-ana': { corpo: { ...ANA, papel: 'Administrador' } },
    })
    montarLogado('/membros', CONTA_ADMIN)
    await screen.findByRole('row', { name: /ana@ex\.com/ })
    await userEvent.click(within(linha('ana@ex.com')).getByRole('button', { name: 'Tornar administrador' }))
    expect(pedidos.find(p => p.metodo === 'PATCH')?.corpo).toEqual({ papel: 'Administrador' })
  })

  it('409 mostra a mensagem da API', async () => {
    apiFalsa({
      'GET /participacoes': { corpo: { pendentes: [], membros: [ADMIN] } },
      'PATCH /participacoes/p-admin': { status: 409, corpo: { detail: 'É preciso manter pelo menos um administrador na comunidade' } },
    })
    montarLogado('/membros', CONTA_ADMIN)
    await userEvent.click(await screen.findByRole('button', { name: 'Tornar membro' }))
    expect(await screen.findByText('É preciso manter pelo menos um administrador na comunidade')).toBeInTheDocument()
  })

  it('membro comum não acessa a tela', async () => {
    apiFalsa({ 'GET /painel': { corpo: { hoje: '2026-11-15', vencem_em_breve: { itens: [], mensagem: 'x' }, atrasados: { itens: [], mensagem: 'y' }, cadastros_pendentes: 0 } } })
    montarLogado('/membros', CONTA_DONO)
    expect(await screen.findByRole('heading', { level: 1, name: 'Início' })).toBeInTheDocument()
  })

  it('mudar a própria participação atualiza a conta (GET /auth/eu) e recarrega as contas', async () => {
    const pedidos = apiFalsa({
      'GET /participacoes': { corpo: { pendentes: [], membros: [ADMIN, ANA] } },
      'PATCH /participacoes/p-admin': { corpo: { ...ADMIN, papel: 'Membro' } },
      'GET /auth/eu': { corpo: CONTA_ADMIN },
    })
    montarLogado('/membros', { ...CONTA_ADMIN, id: 'c-admin' })
    await userEvent.click(await within(await screen.findByRole('row', { name: /admin@ex.com/ })).findByRole('button', { name: 'Tornar membro' }))
    await waitFor(() => expect(pedidos.some(p => p.caminho === '/auth/eu')).toBe(true))
    expect(pedidos.filter(p => p.metodo === 'GET' && p.caminho === '/participacoes').length).toBeGreaterThan(1)
  })

  it('mudar a participação de outro não busca a conta', async () => {
    const pedidos = apiFalsa({
      'GET /participacoes': { corpo: { pendentes: [], membros: [ADMIN, ANA] } },
      'PATCH /participacoes/p-ana': { corpo: { ...ANA, situacao: 'Suspensa' } },
    })
    montarLogado('/membros', CONTA_ADMIN)
    await userEvent.click(await within(await screen.findByRole('row', { name: /ana@ex.com/ })).findByRole('button', { name: 'Suspender' }))
    await screen.findByText('Participação de ana suspensa.')
    expect(pedidos.some(p => p.caminho === '/auth/eu')).toBe(false)
  })
})
