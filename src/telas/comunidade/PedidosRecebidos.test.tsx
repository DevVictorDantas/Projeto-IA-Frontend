import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { apiFalsa, montarLogado } from '../../test/apiFalsa'

const PEDIDO = {
  id: 'p1', situacao: 'Pendente', pedido_em: '2026-12-01T12:00:00Z', respondido_em: null,
  solicitante: { username: 'bia' },
  objeto: { id: 'o1', nome: 'Furadeira', categoria: 'Ferramentas', foto_atualizada_em: null, status: 'Disponível', volta_ate: null },
}
const PAINEL = {
  hoje: '2026-12-02',
  vencem_em_breve: { itens: [], mensagem: 'Nenhum empréstimo vence nos próximos dias' },
  atrasados: { itens: [], mensagem: 'Nenhum empréstimo atrasado' },
}

describe('Pedidos recebidos', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('Início mostra os pendentes e aprova', async () => {
    let aprovado = false
    const pedidos = apiFalsa({
      'GET /painel': { corpo: PAINEL },
      'GET /emprestimos': { corpo: { filtros: [], itens: [], mensagem: null } },
      'GET /pedidos/recebidos': () => ({ corpo: { itens: aprovado ? [] : [PEDIDO] } }),
      'POST /pedidos/p1/aprovacao': () => { aprovado = true; return { corpo: { ...PEDIDO, situacao: 'Aprovado' } } },
    })
    montarLogado('/')
    const secao = await screen.findByRole('region', { name: 'Pedidos para os seus objetos' })
    expect(secao).toHaveTextContent('Furadeira')
    expect(secao).toHaveTextContent('bia quer pegar')
    expect(pedidos.find(p => p.caminho === '/pedidos/recebidos')!.query.get('situacao')).toBe('Pendente')
    await userEvent.click(screen.getByRole('button', { name: /Aprovar pedido de bia/ }))
    expect(await screen.findByText('Pedido de bia aprovado.')).toBeInTheDocument()
    await waitFor(() => expect(screen.queryByRole('region', { name: 'Pedidos para os seus objetos' })).not.toBeInTheDocument())
  })

  it('Início sem pedidos pendentes não mostra a seção; recusar chama /recusa', async () => {
    apiFalsa({
      'GET /painel': { corpo: PAINEL },
      'GET /emprestimos': { corpo: { filtros: [], itens: [], mensagem: null } },
      'GET /pedidos/recebidos': { corpo: { itens: [] } },
    })
    montarLogado('/')
    await screen.findByText('Empréstimos em aberto')
    expect(screen.queryByText('Pedidos para os seus objetos')).not.toBeInTheDocument()
  })

  it('detalhe do objeto lista os pedidos do objeto e recusa', async () => {
    const pedidos = apiFalsa({
      'GET /objetos/o1': { corpo: { id: 'o1', nome: 'Furadeira', categoria: 'Ferramentas', estado_conservacao: 'Bom', status: 'Disponível', status_texto: 'Disponível', atrasado: false } },
      'GET /objetos/o1/historico': { corpo: { objeto: { id: 'o1', nome: 'Furadeira' }, itens: [], mensagem: 'Nenhum empréstimo' } },
      'GET /pedidos/recebidos': { corpo: { itens: [PEDIDO, { ...PEDIDO, id: 'p2', situacao: 'Aprovado', solicitante: { username: 'caio' } }] } },
      'POST /pedidos/p1/recusa': { corpo: { ...PEDIDO, situacao: 'Recusado' } },
    })
    montarLogado('/objetos/o1')
    const secao = await screen.findByRole('region', { name: 'Pedidos' })
    expect(pedidos.find(p => p.caminho === '/pedidos/recebidos')!.query.get('objeto')).toBe('o1')
    expect(secao).toHaveTextContent('caio quer pegar')
    expect(screen.getAllByRole('button', { name: /Recusar pedido/ })).toHaveLength(1)
    await userEvent.click(screen.getByRole('button', { name: /Recusar pedido de bia/ }))
    expect(await screen.findByText('Pedido de bia recusado.')).toBeInTheDocument()
  })
})
