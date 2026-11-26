import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { CONTA_ADMIN, apiFalsa, montarLogado } from '../test/apiFalsa'
import { OPCOES, detalhe, item } from './emprestimos/exemplos'

const PAINEL = {
  hoje: '2026-11-15',
  vencem_em_breve: {
    itens: [{ emprestimo_id: 'e1', objeto: 'Dom Casmurro', contato: 'Ana Souza', data_limite: '2026-11-17', texto: 'Dom Casmurro com Ana Souza vence em 2 dias (17/11/2026)' }],
    mensagem: null,
  },
  atrasados: {
    itens: [
      { emprestimo_id: 'e2', objeto: 'FIFA 23', contato: 'Bruno', data_limite: '2026-11-01', texto: 'FIFA 23 com Bruno está atrasado há 10 dias' },
      { emprestimo_id: 'e3', objeto: 'Abbey Road', contato: 'Carla', data_limite: '2026-11-10', texto: 'Abbey Road com Carla está atrasado há 3 dias' },
    ],
    mensagem: null,
  },
}

const VAZIO = {
  hoje: '2026-11-15',
  vencem_em_breve: { itens: [], mensagem: 'Nenhum empréstimo vence nos próximos dias' },
  atrasados: { itens: [], mensagem: 'Nenhum empréstimo atrasado' },
}

describe('Início — painel (HU13, HU15)', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('mostra os que vencem em breve e os atrasados, na ordem da API, com contador', async () => {
    apiFalsa({ 'GET /painel': { corpo: PAINEL } })
    montarLogado('/')
    const breve = await screen.findByRole('region', { name: 'Vencem em breve' })
    expect(breve).toHaveTextContent('Dom Casmurro com Ana Souza vence em 2 dias (17/11/2026)')
    expect(within(breve).getByLabelText('1 na lista')).toBeInTheDocument()
    expect(within(breve).getByRole('link', { name: 'Dom Casmurro com Ana Souza' })).toHaveAttribute('href', '/emprestimos/e1')

    const atrasados = screen.getByRole('region', { name: 'Atrasados' })
    const itens = within(atrasados).getAllByRole('listitem')
    expect(itens.map(i => i.textContent)).toEqual([
      'FIFA 23 com Bruno está atrasado há 10 dias',
      'Abbey Road com Carla está atrasado há 3 dias',
    ])
    expect(within(atrasados).getByLabelText('2 na lista')).toBeInTheDocument()
  })

  it('painel vazio mostra as mensagens da espec', async () => {
    apiFalsa({ 'GET /painel': { corpo: VAZIO } })
    montarLogado('/')
    expect(await screen.findByText('Nenhum empréstimo vence nos próximos dias')).toBeInTheDocument()
    expect(screen.getByText('Nenhum empréstimo atrasado')).toBeInTheDocument()
  })

  it('o item leva ao empréstimo', async () => {
    apiFalsa({ 'GET /painel': { corpo: PAINEL } })
    montarLogado('/')
    await userEvent.click(await screen.findByRole('link', { name: 'FIFA 23 com Bruno' }))
    expect(screen.queryByRole('heading', { level: 1, name: 'Início' })).not.toBeInTheDocument()
  })

  it('"Novo empréstimo" abre a janela de registro', async () => {
    apiFalsa({ 'GET /painel': { corpo: VAZIO } })
    montarLogado('/')
    await userEvent.click(await screen.findByRole('button', { name: 'Novo empréstimo' }))
    expect(screen.getByRole('dialog', { name: 'Novo empréstimo' })).toBeInTheDocument()
  })

  it('depois de registrar, abre a página do empréstimo criado com o aviso', async () => {
    apiFalsa({
      'GET /painel': { corpo: VAZIO },
      'GET /emprestimos/opcoes': { corpo: OPCOES },
      'GET /emprestimos/previa': { corpo: { data_limite: null, texto: null } },
      'POST /emprestimos': { status: 201, corpo: item({ id: 'e9' }) },
      'GET /emprestimos/e9': { corpo: detalhe({ id: 'e9' }) },
    })
    montarLogado('/')
    await userEvent.click(await screen.findByRole('button', { name: 'Novo empréstimo' }))
    const janela = screen.getByRole('dialog', { name: 'Novo empréstimo' })
    await userEvent.click(within(janela).getByRole('button', { name: 'Registrar empréstimo' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'Dom Casmurro com Ana Souza' })).toBeInTheDocument()
    expect(screen.getByText('Empréstimo de Dom Casmurro para Ana Souza registrado.')).toBeInTheDocument()
  })

  it('administrador pede o painel da conta escolhida (RN72)', async () => {
    const pedidos = apiFalsa({
      'GET /contas': { corpo: [{ ...CONTA_ADMIN, ativa: true }] },
      'GET /painel': { corpo: VAZIO },
    })
    montarLogado('/', CONTA_ADMIN)
    await screen.findByText('Nenhum empréstimo atrasado')
    const painel = pedidos.filter(p => p.caminho === '/painel')
    expect(painel.at(-1)?.query.get('conta')).toBe('c-admin')
  })
})
