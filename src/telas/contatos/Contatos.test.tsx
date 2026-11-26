import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { CONTA_ADMIN, apiFalsa, montarLogado, type Pedido } from '../../test/apiFalsa'

const ANA = {
  id: 'k1', conta_id: 'c-dono', nome: 'Ana Souza', telefone: '(11) 98888-7777', email: 'ana@ex.com', observacao: 'Vizinha',
  emprestimos_em_aberto: 1, emprestimos_em_aberto_texto: '1 empréstimo em aberto', emprestimos_encerrados: 0,
  tem_atraso: true, aviso_exclusao: 'Excluir o contato "Ana Souza"?',
}
const BRUNO = {
  id: 'k2', conta_id: 'c-dono', nome: 'Bruno Lima', telefone: null as string | null, email: null, observacao: null,
  emprestimos_em_aberto: 0, emprestimos_em_aberto_texto: 'Nenhum empréstimo em aberto', emprestimos_encerrados: 2,
  tem_atraso: false,
  aviso_exclusao: 'Excluir o contato "Bruno Lima"? Os empréstimos encerrados dele continuam no histórico dos objetos como "Contato removido", e as observações, justificativas e motivos desses empréstimos serão apagados.',
}

afterEach(() => { vi.unstubAllGlobals() })

const linha = (nome: string) => screen.getByRole('row', { name: new RegExp(nome) })

describe('Contatos (HU06, HU07)', () => {
  it('lista os contatos com os textos prontos da API e o atraso por texto', async () => {
    apiFalsa({ 'GET /contatos': { corpo: { itens: [ANA, BRUNO], mensagem: null } } })
    montarLogado('/contatos')
    expect(await screen.findByText('Ana Souza')).toBeInTheDocument()
    const ana = linha('Ana Souza')
    expect(within(ana).getByText('(11) 98888-7777')).toBeInTheDocument()
    expect(within(ana).getByText('Vizinha')).toBeInTheDocument()
    expect(within(ana).getByText('1 empréstimo em aberto')).toBeInTheDocument()
    expect(within(ana).getByText('Com empréstimo atrasado')).toBeInTheDocument()
    const bruno = linha('Bruno Lima')
    expect(within(bruno).getAllByText('—')).toHaveLength(2)
    expect(within(bruno).queryByText('Com empréstimo atrasado')).not.toBeInTheDocument()
  })

  it('lista vazia mostra a mensagem da API', async () => {
    apiFalsa({ 'GET /contatos': { corpo: { itens: [], mensagem: 'Nenhum contato cadastrado' } } })
    montarLogado('/contatos')
    expect(await screen.findByText('Nenhum contato cadastrado')).toBeInTheDocument()
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
  })

  it('cadastro válido aparece na lista', async () => {
    let itens: unknown[] = []
    const pedidos = apiFalsa({
      'GET /contatos': () => ({ corpo: { itens, mensagem: itens.length ? null : 'Nenhum contato cadastrado' } }),
      'POST /contatos': p => {
        itens = [{ ...BRUNO, id: 'k3', nome: 'Ana Souza', telefone: (p.corpo as { telefone: string }).telefone }]
        return { status: 201, corpo: itens[0] }
      },
    })
    montarLogado('/contatos')
    await userEvent.click(await screen.findByRole('button', { name: 'Novo contato' }))
    const janela = screen.getByRole('dialog', { name: 'Novo contato' })
    await userEvent.type(within(janela).getByLabelText('Nome'), 'Ana Souza')
    await userEvent.type(within(janela).getByLabelText('Telefone (opcional)'), '(11) 98888-7777')
    await userEvent.click(within(janela).getByRole('button', { name: 'Salvar' }))
    expect(await screen.findByText('Ana Souza')).toBeInTheDocument()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    const post = pedidos.find(p => p.metodo === 'POST') as Pedido
    expect(post.corpo).toEqual({ nome: 'Ana Souza', telefone: '(11) 98888-7777', email: '', observacao: '' })
  })

  it('nome vazio e e-mail inválido: mensagens da espec e nada é salvo', async () => {
    apiFalsa({
      'GET /contatos': { corpo: { itens: [], mensagem: 'Nenhum contato cadastrado' } },
      'POST /contatos': { status: 422, corpo: { detail: 'Informe o nome do contato', erros: ['Informe o nome do contato', 'E-mail inválido'] } },
    })
    montarLogado('/contatos')
    await userEvent.click(await screen.findByRole('button', { name: 'Novo contato' }))
    const janela = screen.getByRole('dialog', { name: 'Novo contato' })
    await userEvent.type(within(janela).getByLabelText('E-mail (opcional)'), 'ana@')
    await userEvent.click(within(janela).getByRole('button', { name: 'Salvar' }))
    expect(await within(janela).findByText('Informe o nome do contato')).toBeInTheDocument()
    expect(within(janela).getByText('E-mail inválido')).toBeInTheDocument()
    expect(screen.getByRole('dialog', { name: 'Novo contato' })).toBeInTheDocument()
  })

  it('editar telefone: o formulário vem preenchido e envia PUT', async () => {
    let atual = { ...BRUNO }
    const pedidos = apiFalsa({
      'GET /contatos': () => ({ corpo: { itens: [atual], mensagem: null } }),
      'PUT /contatos/k2': p => {
        atual = { ...atual, telefone: (p.corpo as { telefone: string }).telefone }
        return { corpo: atual }
      },
    })
    montarLogado('/contatos')
    await userEvent.click(within(await screen.findByRole('row', { name: /Bruno Lima/ })).getByRole('button', { name: 'Editar' }))
    const janela = screen.getByRole('dialog', { name: 'Editar contato' })
    expect(within(janela).getByLabelText('Nome')).toHaveValue('Bruno Lima')
    const tel = within(janela).getByLabelText('Telefone (opcional)')
    await userEvent.clear(tel)
    await userEvent.type(tel, '(21) 3333-4444')
    await userEvent.click(within(janela).getByRole('button', { name: 'Salvar' }))
    expect(await screen.findByText('(21) 3333-4444')).toBeInTheDocument()
    expect(pedidos.find(p => p.metodo === 'PUT')?.corpo).toMatchObject({ nome: 'Bruno Lima', telefone: '(21) 3333-4444' })
  })

  it('exclusão bloqueada: contato com empréstimo em aberto (RN11)', async () => {
    const pedidos = apiFalsa({ 'GET /contatos': { corpo: { itens: [ANA], mensagem: null } } })
    montarLogado('/contatos')
    await userEvent.click(within(await screen.findByRole('row', { name: /Ana Souza/ })).getByRole('button', { name: 'Excluir' }))
    expect(await screen.findByText('Este contato tem empréstimo em aberto e não pode ser excluído')).toBeInTheDocument()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(pedidos.some(p => p.metodo === 'DELETE')).toBe(false)
  })

  it('exclusão com histórico: a confirmação avisa o que será apagado e o contato some', async () => {
    let itens: unknown[] = [BRUNO]
    apiFalsa({
      'GET /contatos': () => ({ corpo: { itens, mensagem: itens.length ? null : 'Nenhum contato cadastrado' } }),
      'DELETE /contatos/k2': () => { itens = []; return { status: 204 } },
    })
    montarLogado('/contatos')
    await userEvent.click(within(await screen.findByRole('row', { name: /Bruno Lima/ })).getByRole('button', { name: 'Excluir' }))
    const janela = screen.getByRole('dialog', { name: 'Excluir contato' })
    expect(within(janela).getByText(BRUNO.aviso_exclusao)).toBeInTheDocument()
    await userEvent.click(within(janela).getByRole('button', { name: 'Excluir' }))
    expect(await screen.findByText('Nenhum contato cadastrado')).toBeInTheDocument()
    expect(screen.queryByText('Bruno Lima')).not.toBeInTheDocument()
  })

  it('409 da API na exclusão aparece na janela', async () => {
    apiFalsa({
      'GET /contatos': { corpo: { itens: [BRUNO], mensagem: null } },
      'DELETE /contatos/k2': { status: 409, corpo: { detail: 'Este contato tem empréstimo em aberto e não pode ser excluído', erros: ['Este contato tem empréstimo em aberto e não pode ser excluído'] } },
    })
    montarLogado('/contatos')
    await userEvent.click(within(await screen.findByRole('row', { name: /Bruno Lima/ })).getByRole('button', { name: 'Excluir' }))
    const janela = screen.getByRole('dialog', { name: 'Excluir contato' })
    await userEvent.click(within(janela).getByRole('button', { name: 'Excluir' }))
    expect(await within(janela).findByText('Este contato tem empréstimo em aberto e não pode ser excluído')).toBeInTheDocument()
  })

  it('administrador manda ?conta= da conta em que trabalha (RN72)', async () => {
    const pedidos = apiFalsa({
      'GET /contas': { corpo: [
        { id: 'c-admin', email: 'admin@ex.com', username: 'admin', perfil: 'Administrador', ativa: true },
      ] },
      'GET /contatos': { corpo: { itens: [], mensagem: 'Nenhum contato cadastrado' } },
      'POST /contatos': { status: 201, corpo: BRUNO },
    })
    montarLogado('/contatos', CONTA_ADMIN)
    expect(await screen.findByText('Nenhum contato cadastrado')).toBeInTheDocument()
    await vi.waitFor(() => {
      expect(pedidos.filter(p => p.caminho === '/contatos').at(-1)?.query.get('conta')).toBe('c-admin')
    })
    await userEvent.click(screen.getByRole('button', { name: 'Novo contato' }))
    const janela = screen.getByRole('dialog', { name: 'Novo contato' })
    await userEvent.type(within(janela).getByLabelText('Nome'), 'Bruno Lima')
    await userEvent.click(within(janela).getByRole('button', { name: 'Salvar' }))
    await vi.waitFor(() => {
      expect(pedidos.find(p => p.metodo === 'POST')?.query.get('conta')).toBe('c-admin')
    })
  })
})
