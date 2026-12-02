import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { CONTA_ADMIN, PARTICIPACOES_ADMIN, apiFalsa, montarLogado, type Pedido } from '../../test/apiFalsa'

const CATEGORIAS = ['CD', 'DVD/Blu-ray', 'Video game', 'Livro', 'Jogo de tabuleiro', 'Ferramentas', 'Outros']

const obj = (id: string, nome: string, categoria: string, status: string, status_texto: string, atrasado = false) => ({
  id, nome, categoria, estado_conservacao: 'Bom', status, status_texto, atrasado, conta_id: 'c-dono', emprestimo_aberto_id: null,
})

const LISTA = {
  itens: [
    obj('o1', 'Abbey Road', 'CD', 'Disponível', 'Disponível'),
    obj('o2', 'Dom Casmurro', 'Livro', 'Emprestado', 'Emprestado — com Ana Souza até 17/11/2026 (atrasado)', true),
    obj('o3', 'FIFA 23', 'Video game', 'Extraviado', 'Extraviado'),
  ],
  mensagem: null,
  categorias: CATEGORIAS,
}

function rotas(extra = {}) {
  return {
    'GET /objetos': (p: Pedido) => {
      const cat = p.query.get('categoria')
      if (cat) return { corpo: { ...LISTA, itens: LISTA.itens.filter(o => o.categoria === cat) } }
      return { corpo: LISTA }
    },
    ...extra,
  }
}

describe('Objetos (HU02–HU05)', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    localStorage.clear()
  })

  it('abre em grade: cartões com nome (link), categoria e etiqueta de status', async () => {
    apiFalsa(rotas())
    montarLogado('/objetos')
    const link = await screen.findByRole('link', { name: 'Dom Casmurro' })
    expect(link).toHaveAttribute('href', '/objetos/o2')
    const cartao = link.closest('li')!
    expect(cartao).toHaveClass('cartao-objeto')
    expect(cartao).toHaveTextContent('Livro')
    expect(within(cartao).getByText(/Emprestado/)).toHaveClass('tag', 'atrasado')
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Ver em grade' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByText('3 objetos · 1 emprestado')).toBeInTheDocument()
  })

  it('alterna para lista (tabela) e volta para grade, lembrando a escolha', async () => {
    apiFalsa(rotas())
    const { unmount } = montarLogado('/objetos')
    await screen.findByRole('link', { name: 'Abbey Road' })
    await userEvent.click(screen.getByRole('button', { name: 'Ver em lista' }))
    expect(screen.getByRole('button', { name: 'Ver em lista' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('table')).toBeInTheDocument()
    expect(localStorage.getItem('emprestaAi.visaoObjetos')).toBe('lista')
    unmount()

    apiFalsa(rotas())
    montarLogado('/objetos')
    expect(await screen.findByRole('table')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Ver em grade' }))
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Abbey Road' }).closest('li')).toHaveClass('cartao-objeto')
  })

  it('funciona sem localStorage (abre em grade e alterna mesmo assim)', async () => {
    const bloqueado = () => { throw new Error('bloqueado') }
    vi.stubGlobal('localStorage', { getItem: bloqueado, setItem: bloqueado, removeItem: bloqueado, clear: bloqueado })
    apiFalsa(rotas())
    montarLogado('/objetos')
    await screen.findByRole('link', { name: 'Abbey Road' })
    await userEvent.click(screen.getByRole('button', { name: 'Ver em lista' }))
    expect(screen.getByRole('table')).toBeInTheDocument()
  })

  it('lista com o status de cada objeto, inclusive com quem está (RN10)', async () => {
    apiFalsa(rotas())
    montarLogado('/objetos')
    await userEvent.click(await screen.findByRole('button', { name: 'Ver em lista' }))
    const linha = (await screen.findByRole('link', { name: 'Dom Casmurro' })).closest('tr')!
    expect(linha).toHaveTextContent('Emprestado — com Ana Souza até 17/11/2026 (atrasado)')
    expect(within(linha).getByText(/Emprestado/)).toHaveClass('tag', 'atrasado')
    expect(screen.getByRole('link', { name: 'Abbey Road' })).toHaveAttribute('href', '/objetos/o1')
    expect(within(screen.getByRole('table')).getByText('Extraviado')).toHaveClass('tag', 'extraviado')
  })

  it('lista vazia mostra a mensagem da API no lugar da tabela', async () => {
    apiFalsa({ 'GET /objetos': { corpo: { itens: [], mensagem: 'Nenhum objeto cadastrado', categorias: CATEGORIAS } } })
    montarLogado('/objetos')
    expect(await screen.findByText('Nenhum objeto cadastrado')).toBeInTheDocument()
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
  })

  it('filtro por situação abre com as três marcadas e manda situacao repetido', async () => {
    const pedidos = apiFalsa(rotas())
    montarLogado('/objetos')
    await screen.findByRole('link', { name: 'Abbey Road' })
    expect(pedidos[0].query.getAll('situacao')).toEqual(['Disponível', 'Emprestado', 'Extraviado'])
    await userEvent.click(screen.getByRole('checkbox', { name: 'Extraviado' }))
    await waitFor(() => expect(pedidos.at(-1)?.query.getAll('situacao')).toEqual(['Disponível', 'Emprestado']))
  })

  it('filtro por categoria pede só a categoria escolhida (HU03)', async () => {
    const pedidos = apiFalsa(rotas())
    montarLogado('/objetos')
    await screen.findByRole('link', { name: 'Abbey Road' })
    await userEvent.selectOptions(screen.getByLabelText('Categoria'), 'Livro')
    await waitFor(() => expect(screen.queryByRole('link', { name: 'Abbey Road' })).not.toBeInTheDocument())
    expect(screen.getByRole('link', { name: 'Dom Casmurro' })).toBeInTheDocument()
    expect(pedidos.at(-1)?.query.get('categoria')).toBe('Livro')
  })

  it('busca por nome vai para a API (FORA DA ESPEC)', async () => {
    const pedidos = apiFalsa(rotas())
    montarLogado('/objetos')
    await screen.findByRole('link', { name: 'Abbey Road' })
    await userEvent.type(screen.getByRole('searchbox', { name: 'Buscar por nome' }), 'dom')
    await waitFor(() => expect(pedidos.at(-1)?.query.get('busca')).toBe('dom'))
  })

  it('cadastro válido (HU02): envia os campos e recarrega a lista', async () => {
    const pedidos = apiFalsa(rotas({ 'POST /objetos': { status: 201, corpo: obj('o9', 'The Last of Us Part II', 'Video game', 'Disponível', 'Disponível') } }))
    montarLogado('/objetos')
    await userEvent.click(await screen.findByRole('button', { name: 'Novo objeto' }))
    const janela = screen.getByRole('dialog', { name: 'Novo objeto' })
    await userEvent.type(within(janela).getByLabelText('Nome'), 'The Last of Us Part II')
    await userEvent.selectOptions(within(janela).getByLabelText('Categoria'), 'Video game')
    await userEvent.selectOptions(within(janela).getByLabelText('Estado de conservação'), 'Ótimo')
    await userEvent.click(within(janela).getByRole('button', { name: 'Salvar' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    const post = pedidos.find(p => p.metodo === 'POST')!
    expect(post.corpo).toEqual({ nome: 'The Last of Us Part II', categoria: 'Video game', estado_conservacao: 'Ótimo', observacao: '' })
    expect(pedidos.filter(p => p.metodo === 'GET' && p.caminho === '/objetos')).toHaveLength(2)
  })

  it('nome vazio: mostra a mensagem da espec e não fecha (nada é salvo)', async () => {
    apiFalsa(rotas({
      'POST /objetos': { status: 422, corpo: { detail: 'Informe o nome do objeto', erros: ['Informe o nome do objeto', 'Informe o estado de conservação'] } },
    }))
    montarLogado('/objetos')
    await userEvent.click(await screen.findByRole('button', { name: 'Novo objeto' }))
    await userEvent.click(screen.getByRole('button', { name: 'Salvar' }))
    const janela = screen.getByRole('dialog', { name: 'Novo objeto' })
    expect(await within(janela).findByText('Informe o nome do objeto')).toBeInTheDocument()
    expect(within(janela).getByText('Informe o estado de conservação')).toBeInTheDocument()
  })

  it('editar (HU04) abre com os dados e envia PUT', async () => {
    const pedidos = apiFalsa(rotas({ 'PUT /objetos/o1': { corpo: LISTA.itens[0] } }))
    montarLogado('/objetos')
    await userEvent.click(await screen.findByRole('button', { name: 'Editar Abbey Road' }))
    const janela = screen.getByRole('dialog', { name: 'Editar objeto' })
    const nome = within(janela).getByLabelText('Nome')
    expect(nome).toHaveValue('Abbey Road')
    await userEvent.clear(nome)
    await userEvent.type(nome, 'Abbey Road (remaster)')
    await userEvent.click(within(janela).getByRole('button', { name: 'Salvar' }))
    await waitFor(() => expect(pedidos.some(p => p.metodo === 'PUT')).toBe(true))
    expect(pedidos.find(p => p.metodo === 'PUT')?.corpo).toEqual({ nome: 'Abbey Road (remaster)', categoria: 'CD', estado_conservacao: 'Bom', observacao: '' })
  })

  it('observação do objeto: campo com a dica, enviada no cadastro', async () => {
    const pedidos = apiFalsa(rotas({ 'POST /objetos': { status: 201, corpo: obj('o9', 'Furadeira', 'Ferramentas', 'Disponível', 'Disponível') } }))
    montarLogado('/objetos')
    await userEvent.click(await screen.findByRole('button', { name: 'Novo objeto' }))
    const janela = screen.getByRole('dialog', { name: 'Novo objeto' })
    expect(within(janela).getByText('Detalhes técnicos: modelo, voltagem, acessórios, defeitos conhecidos…')).toBeInTheDocument()
    await userEvent.type(within(janela).getByLabelText(/^Observação/), 'Bivolt, com maleta')
    await userEvent.click(within(janela).getByRole('button', { name: 'Salvar' }))
    await waitFor(() => expect(pedidos.some(p => p.metodo === 'POST')).toBe(true))
    expect(pedidos.find(p => p.metodo === 'POST')?.corpo).toMatchObject({ observacao: 'Bivolt, com maleta' })
  })

  it('editar traz a observação gravada; erro 422 da observação aparece na janela', async () => {
    const comObs = { ...LISTA.itens[0], observacao: 'Edição japonesa' }
    apiFalsa(rotas({
      'GET /objetos': { corpo: { ...LISTA, itens: [comObs] } },
      'PUT /objetos/o1': { status: 422, corpo: { detail: 'A observação deve ter até 500 caracteres', erros: ['A observação deve ter até 500 caracteres'] } },
    }))
    montarLogado('/objetos')
    await userEvent.click(await screen.findByRole('button', { name: 'Editar Abbey Road' }))
    const janela = screen.getByRole('dialog', { name: 'Editar objeto' })
    expect(within(janela).getByLabelText(/^Observação/)).toHaveValue('Edição japonesa')
    await userEvent.click(within(janela).getByRole('button', { name: 'Salvar' }))
    expect(await within(janela).findByText('A observação deve ter até 500 caracteres')).toBeInTheDocument()
  })

  it('excluir pede confirmação e envia DELETE (HU05)', async () => {
    const pedidos = apiFalsa(rotas({ 'DELETE /objetos/o1': { status: 204 } }))
    montarLogado('/objetos')
    await userEvent.click(await screen.findByRole('button', { name: 'Excluir Abbey Road' }))
    const janela = screen.getByRole('dialog', { name: 'Excluir objeto' })
    expect(janela).toHaveTextContent('Excluir o objeto "Abbey Road"? O histórico de empréstimos dele também será excluído.')
    expect(pedidos.some(p => p.metodo === 'DELETE')).toBe(false)
    await userEvent.click(within(janela).getByRole('button', { name: 'Excluir' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(pedidos.some(p => p.metodo === 'DELETE' && p.caminho === '/objetos/o1')).toBe(true)
  })

  it('objeto emprestado não pode ser excluído (RN09): mensagem na janela', async () => {
    apiFalsa(rotas({
      'DELETE /objetos/o2': { status: 409, corpo: { detail: 'Este objeto está emprestado e não pode ser excluído', erros: ['Este objeto está emprestado e não pode ser excluído'] } },
    }))
    montarLogado('/objetos')
    await userEvent.click(await screen.findByRole('button', { name: 'Excluir Dom Casmurro' }))
    const janela = screen.getByRole('dialog', { name: 'Excluir objeto' })
    await userEvent.click(within(janela).getByRole('button', { name: 'Excluir' }))
    expect(await within(janela).findByText('Este objeto está emprestado e não pode ser excluído')).toBeInTheDocument()
  })

  it('administrador lista e cadastra na conta escolhida (RN72)', async () => {
    const pedidos = apiFalsa(rotas({
      'GET /participacoes': { corpo: PARTICIPACOES_ADMIN },
      'POST /objetos': { status: 201, corpo: LISTA.itens[0] },
    }))
    montarLogado('/objetos', CONTA_ADMIN)
    await screen.findByRole('link', { name: 'Abbey Road' })
    await userEvent.click(screen.getByRole('button', { name: 'Novo objeto' }))
    await userEvent.type(screen.getByLabelText('Nome'), 'X')
    await userEvent.click(screen.getByRole('button', { name: 'Salvar' }))
    await waitFor(() => expect(pedidos.some(p => p.metodo === 'POST')).toBe(true))
    expect(pedidos.find(p => p.metodo === 'POST')?.query.get('conta')).toBe('c-admin')
    expect(pedidos.filter(p => p.caminho === '/objetos' && p.metodo === 'GET').at(-1)?.query.get('conta')).toBe('c-admin')
  })
})
