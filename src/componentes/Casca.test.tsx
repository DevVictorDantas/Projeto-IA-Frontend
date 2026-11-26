import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { CONTA_ADMIN, apiFalsa, montarLogado } from '../test/apiFalsa'

const CONTAS = [
  { ...CONTA_ADMIN, ativa: true },
  { id: 'c-victor', email: 'victor@exemplo.com', username: 'victor', perfil: 'Dono', ativa: true },
  { id: 'c-velha', email: 'velha@exemplo.com', username: 'velha', perfil: 'Dono', ativa: false },
]

describe('conta de trabalho do administrador (RN72)', () => {
  afterEach(() => { vi.unstubAllGlobals() })

  it('começa na própria conta e lista só as contas ativas', async () => {
    apiFalsa({ 'GET /contas': { corpo: CONTAS } })
    montarLogado('/configuracoes', CONTA_ADMIN)
    const seletor = await screen.findByLabelText('Trabalhando na conta')
    expect(await screen.findByRole('option', { name: 'admin@ex.com (minha conta)' })).toBeInTheDocument()
    expect(seletor).toHaveValue('c-admin')
    expect(screen.queryByRole('option', { name: /velha/ })).not.toBeInTheDocument()
  })

  it('a escolha fica guardada durante a sessão', async () => {
    apiFalsa({ 'GET /contas': { corpo: CONTAS } })
    montarLogado('/configuracoes', CONTA_ADMIN)
    await screen.findByRole('option', { name: 'victor@exemplo.com' })
    await userEvent.selectOptions(screen.getByLabelText('Trabalhando na conta'), 'c-victor')
    expect(screen.getByLabelText('Trabalhando na conta')).toHaveValue('c-victor')
    expect(sessionStorage.getItem('emprestaAi.contaTrabalho')).toBe('c-victor')
  })

  it('o dono não vê o seletor', async () => {
    const pedidos = apiFalsa({})
    montarLogado('/configuracoes')
    expect(screen.queryByLabelText('Trabalhando na conta')).not.toBeInTheDocument()
    expect(pedidos.some(p => p.caminho === '/contas')).toBe(false)
  })
})
