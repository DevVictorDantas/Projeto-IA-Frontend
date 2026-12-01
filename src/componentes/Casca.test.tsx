import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { CONTA_ADMIN, CONTA_CONTATO, CONTA_DONO, apiFalsa, montarLogado } from '../test/apiFalsa'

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

const PEGUEI_VAZIO = {
  em_aberto: { itens: [], mensagem: 'Nenhum empréstimo em aberto' },
  historico: { itens: [], mensagem: 'Nenhum empréstimo encerrado' },
  ligacoes: 0,
  mensagem_sem_ligacao: 'Você ainda não tem empréstimos ligados à sua conta. Peça ao dono o código do convite.',
}
const nomesDoMenu = () =>
  within(screen.getByRole('navigation', { name: 'Principal' })).getAllByRole('link').map(l => l.textContent)

describe('menu pelos módulos que a conta pode consultar', () => {
  afterEach(() => { vi.unstubAllGlobals() })

  it('Contato vê só "Peguei emprestado"', async () => {
    apiFalsa({ 'GET /peguei-emprestado': { corpo: PEGUEI_VAZIO } })
    montarLogado('/peguei-emprestado', CONTA_CONTATO)
    expect(nomesDoMenu()).toEqual(['Peguei emprestado'])
    expect(screen.getByRole('link', { name: 'Peguei emprestado' })).toHaveAttribute('href', '/peguei-emprestado')
  })

  it('Dono vê o menu de hoje mais "Peguei emprestado"', () => {
    apiFalsa({})
    montarLogado('/configuracoes', CONTA_DONO)
    expect(nomesDoMenu()).toEqual(['Início', 'Objetos', 'Contatos', 'Empréstimos', 'Configurações', 'Peguei emprestado'])
  })

  it('módulo sem permissão de consultar some do menu', () => {
    apiFalsa({})
    montarLogado('/configuracoes', { ...CONTA_DONO, modulos: ['objetos', 'pontos_facultativos'] })
    expect(nomesDoMenu()).toEqual(['Objetos', 'Configurações'])
  })

  it('sessão antiga, sem módulos guardados, mantém o menu de hoje do perfil', () => {
    apiFalsa({})
    montarLogado('/configuracoes', { id: 'c-dono', email: 'dono@ex.com', username: 'dono', perfil: 'Dono' })
    expect(nomesDoMenu()).toEqual(['Início', 'Objetos', 'Contatos', 'Empréstimos', 'Configurações'])
  })

  it('Contato que abre o início vai para "Peguei emprestado"', async () => {
    apiFalsa({ 'GET /peguei-emprestado': { corpo: PEGUEI_VAZIO } })
    montarLogado('/', CONTA_CONTATO)
    expect(await screen.findByRole('heading', { level: 1, name: 'Peguei emprestado' })).toBeInTheDocument()
  })
})
