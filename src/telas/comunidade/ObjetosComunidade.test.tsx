import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { COMUNIDADE_B, CONTA_DONO, apiFalsa, montarLogado, type Pedido } from '../../test/apiFalsa'
import type { ItemVitrine } from './tipos'

const base: ItemVitrine = {
  id: 'o1', nome: 'Furadeira', categoria: 'Ferramentas', estado_conservacao: 'Bom', observacao: null,
  foto_atualizada_em: null, dono: { conta_id: 'c2', username: 'ana' }, seu: false, status: 'Disponível',
  volta_ate: null, atrasado: false, meu_pedido: null, pode_pedir: true,
}
const ITENS: ItemVitrine[] = [
  base,
  { ...base, id: 'o2', nome: 'Dom Casmurro', categoria: 'Livro', status: 'Emprestado', volta_ate: '2026-11-17', atrasado: true, observacao: 'Capa dura' },
  { ...base, id: 'o3', nome: 'Abbey Road', categoria: 'CD', seu: true, dono: { conta_id: CONTA_DONO.id, username: 'dono' }, pode_pedir: false },
  { ...base, id: 'o4', nome: 'FIFA 23', categoria: 'Video game', status: 'Extraviado', pode_pedir: false },
  { ...base, id: 'o5', nome: 'Catan', categoria: 'Jogo de tabuleiro', pode_pedir: false, meu_pedido: { id: 'p5', situacao: 'Pendente', pedido_em: '2026-12-01T12:00:00Z' } },
  { ...base, id: 'o6', nome: 'Serra', categoria: 'Ferramentas', pode_pedir: false, meu_pedido: { id: 'p6', situacao: 'Aprovado', pedido_em: '2026-12-01T12:00:00Z' } },
  { ...base, id: 'o7', nome: 'Martelo', categoria: 'Ferramentas', meu_pedido: { id: 'p7', situacao: 'Recusado', pedido_em: '2026-12-01T12:00:00Z' } },
]
const CATEGORIAS = ['CD', 'Livro', 'Ferramentas']

function rotas(extra = {}) {
  return {
    'GET /comunidade/objetos': { corpo: { itens: ITENS, mensagem: null, categorias: CATEGORIAS } },
    'GET /pedidos/meus': { corpo: { itens: [] } },
    ...extra,
  }
}

const cartao = (nome: string) => screen.getByText(nome).closest('li')!

describe('Explorar comunidade', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('aparece no menu e mostra os cartões com dono, situação e volta', async () => {
    apiFalsa(rotas())
    montarLogado('/comunidade')
    expect(await screen.findByRole('heading', { name: 'Explorar comunidade' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Explorar comunidade' })).toHaveAttribute('href', '/comunidade')
    const livro = await waitFor(() => cartao('Dom Casmurro'))
    expect(livro).toHaveTextContent('de ana')
    expect(livro).toHaveTextContent('Volta até 17/11/2026 (atrasado)')
    expect(livro).toHaveTextContent('Capa dura')
    expect(within(livro).getByText('Emprestado')).toHaveClass('tag', 'atrasado')
    expect(cartao('Abbey Road')).toHaveTextContent('Seu objeto')
    expect(within(cartao('FIFA 23')).queryByRole('button')).not.toBeInTheDocument()
  })

  it('mostra as ações conforme o pedido', async () => {
    apiFalsa(rotas())
    montarLogado('/comunidade')
    await screen.findByText('Furadeira')
    expect(within(cartao('Furadeira')).getByRole('button', { name: 'Quero pegar Furadeira' })).toBeInTheDocument()
    expect(cartao('Catan')).toHaveTextContent('Pedido enviado')
    expect(within(cartao('Catan')).getByRole('button', { name: 'Cancelar pedido de Catan' })).toBeInTheDocument()
    expect(cartao('Serra')).toHaveTextContent('Pedido aprovado — combine com o dono')
    expect(cartao('Martelo')).toHaveTextContent('Pedido recusado')
    expect(within(cartao('Martelo')).getByRole('button', { name: 'Quero pegar Martelo' })).toBeInTheDocument()
  })

  it('"Quero pegar" abre a janela, envia dias e recado e recarrega', async () => {
    const pedidos = apiFalsa(rotas({
      'POST /comunidade/objetos/o1/pedidos': { status: 201, corpo: { id: 'p1', situacao: 'Pendente', dias: 7, recado: 'Devolvo limpa' } },
    }))
    montarLogado('/comunidade')
    await userEvent.click(await screen.findByRole('button', { name: 'Quero pegar Furadeira' }))
    const janela = screen.getByRole('dialog', { name: 'Quero pegar — Furadeira' })
    expect(janela).toHaveTextContent('O pedido mostra seu interesse: o dono decide se aprova e combina a entrega com você.')
    const dias = within(janela).getByLabelText('Por quantos dias você quer usar?')
    expect(dias).toHaveAttribute('type', 'number')
    expect(dias).toHaveAttribute('min', '1')
    expect(dias).toHaveAttribute('max', '365')
    const recado = within(janela).getByLabelText('Recado para o dono (opcional)')
    expect(recado).toHaveAttribute('maxLength', '200')
    expect(janela).toHaveTextContent('0/200')
    await userEvent.type(dias, '7')
    await userEvent.type(recado, 'Devolvo limpa')
    expect(janela).toHaveTextContent('13/200')
    const antes = pedidos.filter(p => p.caminho === '/pedidos/meus').length
    await userEvent.click(within(janela).getByRole('button', { name: 'Enviar pedido' }))
    expect(await screen.findByText('Pedido enviado para ana.')).toBeInTheDocument()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    const post = pedidos.find(p => p.metodo === 'POST' && p.caminho === '/comunidade/objetos/o1/pedidos')!
    expect(post.corpo).toEqual({ dias: 7, recado: 'Devolvo limpa' })
    await waitFor(() => expect(pedidos.filter(p => p.caminho === '/comunidade/objetos').length).toBeGreaterThan(1))
    await waitFor(() => expect(pedidos.filter(p => p.caminho === '/pedidos/meus').length).toBeGreaterThan(antes))
  })

  it('a janela mostra os erros da API e "Voltar" fecha sem enviar', async () => {
    const pedidos = apiFalsa(rotas({
      'POST /comunidade/objetos/o1/pedidos': {
        status: 422,
        corpo: { detail: 'Informe por quantos dias quer usar', erros: ['Informe por quantos dias quer usar'] },
      },
    }))
    montarLogado('/comunidade')
    await userEvent.click(await screen.findByRole('button', { name: 'Quero pegar Furadeira' }))
    const janela = screen.getByRole('dialog', { name: 'Quero pegar — Furadeira' })
    await userEvent.click(within(janela).getByRole('button', { name: 'Enviar pedido' }))
    expect(await within(janela).findByText('Informe por quantos dias quer usar')).toBeInTheDocument()
    expect(pedidos.find(p => p.metodo === 'POST')!.corpo).toEqual({ dias: '', recado: '' })
    expect(screen.queryByText('Pedido enviado para ana.')).not.toBeInTheDocument()
    await userEvent.click(within(janela).getByRole('button', { name: 'Voltar' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(pedidos.filter(p => p.metodo === 'POST')).toHaveLength(1)
  })

  it('cancelar pedido pendente e mostrar erro da API', async () => {
    const pedidos = apiFalsa(rotas({
      'POST /pedidos/p5/cancelamento': { status: 409, corpo: { detail: 'Só um pedido pendente pode ser cancelado', erros: ['Só um pedido pendente pode ser cancelado'] } },
    }))
    montarLogado('/comunidade')
    await userEvent.click(await screen.findByRole('button', { name: 'Cancelar pedido de Catan' }))
    expect(await screen.findByText('Só um pedido pendente pode ser cancelado')).toBeInTheDocument()
    expect(pedidos.some(p => p.caminho === '/pedidos/p5/cancelamento')).toBe(true)
  })

  it('filtros mandam situacao repetida, categoria e busca', async () => {
    const pedidos = apiFalsa(rotas())
    montarLogado('/comunidade')
    await screen.findByText('Furadeira')
    const primeira = pedidos.find(p => p.caminho === '/comunidade/objetos')!
    expect(primeira.query.getAll('situacao')).toEqual(['Disponível', 'Emprestado', 'Extraviado'])
    await userEvent.click(screen.getByRole('checkbox', { name: 'Extraviado' }))
    await userEvent.selectOptions(screen.getByLabelText('Categoria'), 'Livro')
    await userEvent.type(screen.getByLabelText('Buscar por nome'), 'dom')
    await waitFor(() => {
      const ult = pedidos.filter((p: Pedido) => p.caminho === '/comunidade/objetos').at(-1)!
      expect(ult.query.getAll('situacao')).toEqual(['Disponível', 'Emprestado'])
      expect(ult.query.get('categoria')).toBe('Livro')
      expect(ult.query.get('busca')).toBe('dom')
    })
  })

  it('lista vazia mostra a mensagem da API', async () => {
    apiFalsa(rotas({ 'GET /comunidade/objetos': { corpo: { itens: [], mensagem: 'Nenhum objeto na comunidade', categorias: CATEGORIAS } } }))
    montarLogado('/comunidade')
    expect(await screen.findByText('Nenhum objeto na comunidade')).toBeInTheDocument()
  })

  it('"Meus pedidos" é recolhível e permite cancelar', async () => {
    const pedidos = apiFalsa(rotas({
      'GET /pedidos/meus': { corpo: { itens: [{
        id: 'p9', situacao: 'Pendente', pedido_em: '2026-12-01T12:00:00Z', respondido_em: null,
        objeto: { id: 'o1', nome: 'Furadeira', categoria: 'Ferramentas', foto_atualizada_em: null, status: 'Disponível', volta_ate: null },
        dono: { username: 'ana' }, dias: 7, recado: 'Devolvo no sábado',
      }, {
        id: 'p8', situacao: 'Recusado', pedido_em: '2026-11-20T12:00:00Z', respondido_em: '2026-11-21T12:00:00Z',
        objeto: { id: 'o2', nome: 'Dom Casmurro', categoria: 'Livro', foto_atualizada_em: null, status: 'Emprestado', volta_ate: null },
        dono: { username: 'ana' }, dias: null, recado: null,
      }] } },
      'POST /pedidos/p9/cancelamento': { corpo: { id: 'p9', situacao: 'Cancelado' } },
    }))
    montarLogado('/comunidade')
    const botao = await screen.findByRole('button', { name: /Meus pedidos \(2\)/ })
    expect(botao).toHaveAttribute('aria-expanded', 'false')
    await userEvent.click(botao)
    expect(botao).toHaveAttribute('aria-expanded', 'true')
    const painel = document.getElementById(botao.getAttribute('aria-controls')!)!
    expect(painel).toHaveTextContent('de ana')
    const furadeira = within(painel).getByText('Furadeira').closest('li')!
    expect(furadeira).toHaveTextContent('por 7 dias')
    expect(furadeira).toHaveTextContent('“Devolvo no sábado”')
    // pedido antigo, sem dias nem recado: como antes
    const antigo = within(painel).getByText('Dom Casmurro').closest('li')!
    expect(antigo).not.toHaveTextContent('por ')
    expect(antigo.querySelector('.recado-pedido')).toBeNull()
    await userEvent.click(within(painel).getByRole('button', { name: 'Cancelar pedido de Furadeira' }))
    await waitFor(() => expect(pedidos.some(p => p.caminho === '/pedidos/p9/cancelamento')).toBe(true))
  })
})

describe('Explorar comunidade — pedido aprovado em "Meus pedidos"', () => {
  afterEach(() => vi.unstubAllGlobals())

  const MEU = (id: string, nome: string, emprestimo: { id: string } | null) => ({
    id, situacao: 'Aprovado', pedido_em: '2026-12-01T12:00:00Z', respondido_em: '2026-12-02T12:00:00Z',
    objeto: { id: `o-${id}`, nome, categoria: 'Ferramentas', foto_atualizada_em: null, status: 'Disponível', volta_ate: null },
    dono: { username: 'ana' }, dias: 3, recado: null, emprestimo,
  })

  async function abrir(conta = CONTA_DONO) {
    apiFalsa(rotas({ 'GET /pedidos/meus': { corpo: { itens: [MEU('p1', 'Serra', { id: 'e1' }), MEU('p2', 'Martelo', null)] } } }))
    montarLogado('/comunidade', conta)
    const botao = await screen.findByRole('button', { name: /Meus pedidos \(2\)/ })
    await userEvent.click(botao)
    return document.getElementById(botao.getAttribute('aria-controls')!)!
  }

  it('com empréstimo: "Emprestado para você" e link para Peguei emprestado; sem: combinar a retirada com o dono', async () => {
    const painel = await abrir()
    const serra = within(painel).getByText('Serra').closest('li')!
    expect(serra).toHaveTextContent('Emprestado para você')
    expect(within(serra).getByRole('link', { name: 'Ver em Peguei emprestado' })).toHaveAttribute('href', '/peguei-emprestado')
    const martelo = within(painel).getByText('Martelo').closest('li')!
    expect(martelo).toHaveTextContent('Aprovado — combine a retirada com ana')
    expect(martelo).not.toHaveTextContent('Emprestado para você')
  })

  it('sem acesso a "Peguei emprestado", só o texto, sem o link', async () => {
    const painel = await abrir({ ...CONTA_DONO, comunidades: [COMUNIDADE_B] })
    const serra = within(painel).getByText('Serra').closest('li')!
    expect(serra).toHaveTextContent('Emprestado para você')
    expect(within(serra).queryByRole('link')).not.toBeInTheDocument()
  })
})
