import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { CONTA_ADMIN, CONTA_CONVIDADO, CONTA_PESSOAL, PARTICIPACOES_ADMIN, apiFalsa, montarLogado } from '../test/apiFalsa'
import { limparFotos } from '../util/fotos'
import { ATRASADO, COM_AVISO, OPCOES, detalhe, item } from './emprestimos/exemplos'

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
      'GET /participacoes': { corpo: PARTICIPACOES_ADMIN },
      'GET /painel': { corpo: VAZIO },
    })
    montarLogado('/', CONTA_ADMIN)
    await screen.findByText('Nenhum empréstimo atrasado')
    const painel = pedidos.filter(p => p.caminho === '/painel')
    expect(painel.at(-1)?.query.get('conta')).toBe('c-admin')
  })
})

describe('Início — cartões dos empréstimos em aberto (RN80)', () => {
  afterEach(() => { vi.unstubAllGlobals(); limparFotos() })

  const EM_ABERTO = {
    filtros: ['Vigente', 'Atrasado'],
    itens: [
      ATRASADO,
      item({ objeto: { id: 'o1', nome: 'Dom Casmurro', categoria: 'Livro', foto_atualizada_em: 'v1' } }),
    ],
    mensagem: null,
  }

  it('pede os vigentes e atrasados e mostra um cartão por empréstimo, na ordem da API', async () => {
    const pedidos = apiFalsa({
      'GET /painel': { corpo: VAZIO },
      'GET /emprestimos': { corpo: EM_ABERTO },
      'GET /objetos/o1/foto': { imagem: 'webp' },
    })
    montarLogado('/')
    const secao = await screen.findByRole('region', { name: 'Empréstimos em aberto' })
    const cartoes = await within(secao).findAllByRole('listitem')
    expect(cartoes).toHaveLength(2)
    expect(cartoes[0]).toHaveTextContent('Zelda')
    expect(cartoes[0]).toHaveTextContent('com Bruno Lima')
    expect(cartoes[0]).toHaveTextContent('06/11/2026 — Atrasado há 3 dias')
    expect(within(cartoes[0]).getByText('Atrasado')).toHaveClass('tag', 'atrasado')
    expect(within(cartoes[0]).getByRole('link')).toHaveAttribute('href', '/emprestimos/e2')
    expect(cartoes[1]).toHaveTextContent('com Ana Souza')
    expect(within(cartoes[1]).getByText('Vigente')).toBeInTheDocument()
    expect(await within(cartoes[1]).findByRole('img', { name: 'Foto de Dom Casmurro' })).toBeInTheDocument()
    expect(within(cartoes[0]).queryByRole('img')).toBeNull()  // sem foto: quadro com o ícone, decorativo
    const pedido = pedidos.find(p => p.caminho === '/emprestimos')!
    expect(pedido.query.getAll('situacao')).toEqual(['Vigente', 'Atrasado'])
  })

  it('sem empréstimos em aberto mostra "Nenhum empréstimo em aberto"', async () => {
    apiFalsa({
      'GET /painel': { corpo: VAZIO },
      'GET /emprestimos': { corpo: { filtros: ['Vigente', 'Atrasado'], itens: [], mensagem: 'Nenhum empréstimo encontrado para os filtros selecionados' } },
    })
    montarLogado('/')
    const secao = await screen.findByRole('region', { name: 'Empréstimos em aberto' })
    expect(await within(secao).findByText('Nenhum empréstimo em aberto')).toBeInTheDocument()
    expect(within(secao).queryByRole('list')).toBeNull()
  })

  it('o cartão abre o detalhe do empréstimo', async () => {
    apiFalsa({
      'GET /painel': { corpo: VAZIO },
      'GET /emprestimos': { corpo: { ...EM_ABERTO, itens: [ATRASADO] } },
      'GET /emprestimos/e2': { corpo: detalhe({ ...ATRASADO }) },
    })
    montarLogado('/')
    const secao = await screen.findByRole('region', { name: 'Empréstimos em aberto' })
    await userEvent.click(await within(secao).findByRole('link'))
    expect(await screen.findByRole('heading', { level: 1, name: 'Zelda com Bruno Lima' })).toBeInTheDocument()
  })

  it('administrador pede os da conta escolhida (RN72)', async () => {
    const pedidos = apiFalsa({
      'GET /participacoes': { corpo: PARTICIPACOES_ADMIN },
      'GET /painel': { corpo: VAZIO },
      'GET /emprestimos': { corpo: { ...EM_ABERTO, itens: [] } },
    })
    montarLogado('/', CONTA_ADMIN)
    await screen.findByText('Nenhum empréstimo em aberto')
    expect(pedidos.filter(p => p.caminho === '/emprestimos').at(-1)?.query.get('conta')).toBe('c-admin')
  })
})

describe('Início — indicadores', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('mostram emprestados agora (da lista em aberto), atrasados e vencem em breve (do painel), sem pedidos a mais', async () => {
    const pedidos = apiFalsa({
      'GET /painel': { corpo: PAINEL },
      'GET /emprestimos': { corpo: { filtros: ['Vigente', 'Atrasado'], itens: [ATRASADO, item()], mensagem: null } },
    })
    montarLogado('/')
    const resumo = await screen.findByLabelText('Resumo')
    const valor = (rotulo: string) => within(resumo).getByText(rotulo).previousElementSibling?.textContent
    await waitFor(() => expect(valor('Emprestados agora')).toBe('2'))
    expect(valor('Atrasados')).toBe('2')
    expect(valor('Vencem em breve')).toBe('1')
    expect(pedidos.filter(p => p.caminho === '/emprestimos')).toHaveLength(1)
    expect(pedidos.filter(p => p.caminho === '/painel')).toHaveLength(1)
  })

  it('o subtítulo mostra a data de hoje do painel', async () => {
    apiFalsa({ 'GET /painel': { corpo: VAZIO } })
    montarLogado('/')
    expect(await screen.findByText('Hoje é domingo, 15 de novembro de 2026')).toBeInTheDocument()
  })
})

describe('Início — devolução informada', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('o cartão do empréstimo com aviso mostra a tag "Devolução informada"', async () => {
    apiFalsa({
      'GET /painel': { corpo: VAZIO },
      'GET /emprestimos': { corpo: { filtros: ['Vigente', 'Atrasado'], itens: [COM_AVISO], mensagem: null } },
    })
    montarLogado('/')
    const cartao = await screen.findByRole('link', { name: /Dom Casmurro/ })
    expect(within(cartao).getByText('Devolução informada')).toBeInTheDocument()
  })
})

describe('Início — cadastros pendentes', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('administrador com pendentes vê o aviso com link para os membros', async () => {
    apiFalsa({ 'GET /painel': { corpo: { ...VAZIO, cadastros_pendentes: 2 } }, 'GET /participacoes': { corpo: PARTICIPACOES_ADMIN } })
    montarLogado('/', CONTA_ADMIN)
    expect(await screen.findByRole('link', { name: '2 cadastros aguardando aprovação' })).toHaveAttribute('href', '/membros')
  })

  it('sem pendentes não mostra nada', async () => {
    apiFalsa({ 'GET /painel': { corpo: { ...VAZIO, cadastros_pendentes: 0 } }, 'GET /participacoes': { corpo: PARTICIPACOES_ADMIN } })
    montarLogado('/', CONTA_ADMIN)
    await screen.findByRole('region', { name: 'Atrasados' })
    expect(screen.queryByText(/aguardando aprovação/)).not.toBeInTheDocument()
  })

  it('membro nunca vê o aviso', async () => {
    apiFalsa({ 'GET /painel': { corpo: { ...VAZIO, cadastros_pendentes: 3 } } })
    montarLogado('/')
    await screen.findByRole('region', { name: 'Atrasados' })
    expect(screen.queryByText(/aguardando aprovação/)).not.toBeInTheDocument()
  })
})

describe('Início — primeiros passos (D71)', () => {
  afterEach(() => { vi.unstubAllGlobals(); localStorage.clear() })

  const LISTA = (itens: unknown[] = []) => ({ filtros: [], itens, mensagem: null, categorias: [] })
  const CONTATO = { id: 'k1', nome: 'Ana', usa_o_sistema: false, convite: null }

  it('conta sem nada (em comunidade): mostra as 4 etapas, nenhuma feita, a vitrine primeiro', async () => {
    apiFalsa({
      'GET /painel': { corpo: VAZIO },
      'GET /emprestimos': { corpo: LISTA() },
      'GET /objetos': { corpo: LISTA() },
      'GET /contatos': { corpo: LISTA() },
      'GET /pedidos/meus': { corpo: { itens: [] } },
    })
    montarLogado('/')
    const cartao = await screen.findByRole('region', { name: 'Primeiros passos' })
    expect(cartao).toHaveTextContent('0 de 4 concluídas')
    const etapas = within(cartao).getAllByRole('listitem')
    expect(etapas[0]).toHaveTextContent('1Veja o que a comunidade empresta')
    expect(etapas[1]).toHaveTextContent('2Cadastre um objeto')
    expect(etapas[3]).toHaveTextContent('4Convide quem pegou emprestado')
    expect(within(cartao).getByRole('link', { name: 'Ir para Explorar comunidade' })).toHaveAttribute('href', '/comunidade')
    expect(within(cartao).getByRole('link', { name: 'Ir para Meus objetos' })).toHaveAttribute('href', '/objetos')
    expect(within(cartao).getByRole('link', { name: 'Ir para Contatos' })).toHaveAttribute('href', '/contatos')
    await userEvent.click(within(cartao).getByRole('button', { name: 'Novo empréstimo' }))
    expect(screen.getByRole('dialog', { name: 'Novo empréstimo' })).toBeInTheDocument()
  })

  it('marca como feita a etapa cumprida (objeto cadastrado, contato com conta ligada)', async () => {
    apiFalsa({
      'GET /painel': { corpo: VAZIO },
      'GET /emprestimos': { corpo: LISTA() },
      'GET /objetos': { corpo: LISTA([{ id: 'o1', nome: 'Livro' }]) },
      'GET /contatos': { corpo: LISTA([{ ...CONTATO, usa_o_sistema: true }]) },
      'GET /pedidos/meus': { corpo: { itens: [{ id: 'p1', situacao: 'Pendente' }] } },
    })
    montarLogado('/')
    const cartao = await screen.findByRole('region', { name: 'Primeiros passos' })
    expect(cartao).toHaveTextContent('3 de 4 concluídas')
    const etapas = within(cartao).getAllByRole('listitem')
    expect(etapas[0]).toHaveClass('feita') // já fez um pedido na vitrine
    expect(etapas[1]).toHaveClass('feita')
    expect(etapas[1]).toHaveTextContent('Feito')
    expect(etapas[2]).not.toHaveClass('feita')
    expect(etapas[3]).toHaveClass('feita')
    expect(within(cartao).queryByRole('link', { name: 'Ir para Meus objetos' })).not.toBeInTheDocument()
    expect(within(cartao).queryByRole('link', { name: 'Ir para Explorar comunidade' })).not.toBeInTheDocument()
  })

  it('uso pessoal: sem a etapa da vitrine e sem pedir /pedidos/meus', async () => {
    const pedidos = apiFalsa({
      'GET /painel': { corpo: VAZIO },
      'GET /emprestimos': { corpo: LISTA() },
      'GET /objetos': { corpo: LISTA() },
      'GET /contatos': { corpo: LISTA() },
    })
    montarLogado('/', CONTA_PESSOAL)
    const cartao = await screen.findByRole('region', { name: 'Primeiros passos' })
    expect(cartao).toHaveTextContent('0 de 3 concluídas')
    expect(within(cartao).getAllByRole('listitem')[0]).toHaveTextContent('1Cadastre um objeto')
    expect(cartao).not.toHaveTextContent('Veja o que a comunidade empresta')
    expect(pedidos.some(p => p.caminho === '/pedidos/meus')).toBe(false)
  })

  it('com empréstimo em aberto não aparece e não faz pedidos a mais', async () => {
    const pedidos = apiFalsa({
      'GET /painel': { corpo: VAZIO },
      'GET /emprestimos': { corpo: { filtros: [], itens: [item()], mensagem: null } },
    })
    montarLogado('/')
    await screen.findByRole('region', { name: 'Empréstimos em aberto' })
    await screen.findAllByText('Dom Casmurro')
    expect(screen.queryByRole('region', { name: 'Primeiros passos' })).not.toBeInTheDocument()
    expect(pedidos.filter(p => p.caminho === '/objetos' || p.caminho === '/contatos')).toHaveLength(0)
    expect(pedidos.filter(p => p.caminho === '/emprestimos')).toHaveLength(1)
  })

  it('"Ocultar" esconde o cartão e a escolha fica guardada', async () => {
    apiFalsa({
      'GET /painel': { corpo: VAZIO },
      'GET /emprestimos': { corpo: LISTA() },
      'GET /objetos': { corpo: LISTA() },
      'GET /contatos': { corpo: LISTA() },
    })
    const { unmount } = montarLogado('/')
    const cartao = await screen.findByRole('region', { name: 'Primeiros passos' })
    await userEvent.click(within(cartao).getByRole('button', { name: 'Ocultar' }))
    expect(screen.queryByRole('region', { name: 'Primeiros passos' })).not.toBeInTheDocument()
    unmount()
    montarLogado('/')
    await screen.findByText('Nenhum empréstimo atrasado')
    await screen.findByText('Nenhum empréstimo em aberto')
    expect(screen.queryByRole('region', { name: 'Primeiros passos' })).not.toBeInTheDocument()
  })

  it('convidado não vê os primeiros passos', async () => {
    apiFalsa({
      'GET /peguei-emprestado': { corpo: { em_aberto: { itens: [], mensagem: 'Nenhum empréstimo em aberto' }, historico: { itens: [], mensagem: 'Nenhum empréstimo encerrado' }, ligacoes: [], mensagem_sem_ligacao: null } },
    })
    montarLogado('/', CONTA_CONVIDADO)
    await screen.findByRole('heading', { level: 1 })
    expect(screen.queryByText('Primeiros passos')).not.toBeInTheDocument()
  })
})
