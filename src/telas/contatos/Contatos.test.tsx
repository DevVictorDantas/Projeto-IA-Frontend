import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { CONTA_ADMIN, PARTICIPACOES_ADMIN, apiFalsa, montarLogado, type Pedido } from '../../test/apiFalsa'

const ANA = {
  id: 'k1', conta_id: 'c-dono', nome: 'Ana Souza', telefone: '(11) 98888-7777', email: 'ana@ex.com', observacao: 'Vizinha',
  emprestimos_em_aberto: 1, emprestimos_em_aberto_texto: '1 empréstimo em aberto', emprestimos_encerrados: 0,
  tem_atraso: true, aviso_exclusao: 'Excluir o contato "Ana Souza"?',
  usa_o_sistema: false, convite: null as { codigo: string; expira_em: string } | null,
}
const BRUNO = {
  id: 'k2', conta_id: 'c-dono', nome: 'Bruno Lima', telefone: null as string | null, email: null, observacao: null,
  emprestimos_em_aberto: 0, emprestimos_em_aberto_texto: 'Nenhum empréstimo em aberto', emprestimos_encerrados: 2,
  tem_atraso: false,
  aviso_exclusao: 'Excluir o contato "Bruno Lima"? Os empréstimos encerrados dele continuam no histórico dos objetos como "Contato removido", e as observações, justificativas e motivos desses empréstimos serão apagados.',
  usa_o_sistema: false, convite: null as { codigo: string; expira_em: string } | null,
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
    expect(post.corpo).toEqual({ nome: 'Ana Souza', telefone: '(11) 98888-7777', email: '', observacao: '', avisar_whatsapp: false })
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

  it('administrador vê o nome da conta ligada ao contato que usa o sistema', async () => {
    apiFalsa({
      'GET /participacoes': { corpo: PARTICIPACOES_ADMIN },
      'GET /contatos': { corpo: { itens: [{ ...ANA, usa_o_sistema: true, conta_ligada: 'ana' }], mensagem: null } },
    })
    montarLogado('/contatos', CONTA_ADMIN)
    expect(await within(await screen.findByRole('row', { name: /Ana Souza/ })).findByText('Usa o sistema como ana')).toBeInTheDocument()
  })

  it('o dono vê só "Usa o sistema", sem a conta', async () => {
    apiFalsa({ 'GET /contatos': { corpo: { itens: [{ ...ANA, usa_o_sistema: true, conta_ligada: null }], mensagem: null } } })
    montarLogado('/contatos')
    const ana = await screen.findByRole('row', { name: /Ana Souza/ })
    expect(within(ana).getByText('Usa o sistema')).toBeInTheDocument()
  })

  it('administrador manda ?conta= da conta em que trabalha (RN72)', async () => {
    const pedidos = apiFalsa({
      'GET /participacoes': { corpo: PARTICIPACOES_ADMIN },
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

const TEXTO_CONVITE = 'Use o código K7PM-29QX no Empresta Aí para ver o que você pegou emprestado de dono. Vale até 08/12/2026.'

describe('Convite no contato', () => {
  it('"Gerar convite" pede o código à API e mostra código e validade; "Copiar código" copia só o código', async () => {
    const copiar = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: copiar }, configurable: true })
    let convite: { codigo: string; expira_em: string } | null = null
    const pedidos = apiFalsa({
      'GET /contatos': () => ({ corpo: { itens: [{ ...BRUNO, convite }], mensagem: null } }),
      'POST /contatos/k2/convite': () => {
        convite = { codigo: 'K7PM-29QX', expira_em: '2026-12-09T01:30:00Z' }
        return { corpo: { ...convite, texto: TEXTO_CONVITE } }
      },
    })
    montarLogado('/contatos')
    await userEvent.click(within(await screen.findByRole('row', { name: /Bruno Lima/ })).getByRole('button', { name: 'Gerar convite' }))
    const janela = await screen.findByRole('dialog', { name: 'Convite para Bruno Lima' })
    expect(within(janela).getByText('K7PM-29QX')).toBeInTheDocument()
    expect(janela).toHaveTextContent('Vale até 08/12/2026')
    expect(within(janela).queryByText(TEXTO_CONVITE)).not.toBeInTheDocument()  // só o código
    expect(within(janela).queryByRole('button', { name: 'Copiar texto' })).not.toBeInTheDocument()
    expect(pedidos.filter(p => p.metodo === 'POST' && p.caminho === '/contatos/k2/convite')).toHaveLength(1)
    await userEvent.click(within(janela).getByRole('button', { name: 'Copiar código' }))
    expect(copiar).toHaveBeenCalledWith('K7PM-29QX')
    expect(await within(janela).findByText('Código copiado.')).toBeInTheDocument()
    await userEvent.click(within(janela).getByRole('button', { name: 'Fechar' }))
    // o convite vigente aparece na lista e reabre sem gerar outro código
    const bruno = await screen.findByRole('row', { name: /Bruno Lima/ })
    expect(await within(bruno).findByText(/Convite K7PM-29QX/)).toBeInTheDocument()
    await userEvent.click(within(bruno).getByRole('button', { name: 'Ver convite' }))
    expect(within(screen.getByRole('dialog', { name: 'Convite para Bruno Lima' })).getByText('K7PM-29QX')).toBeInTheDocument()
    expect(pedidos.filter(p => p.metodo === 'POST')).toHaveLength(1)
  })

  it('convite vigente: "Gerar outro código" troca o código', async () => {
    const pedidos = apiFalsa({
      'GET /contatos': { corpo: { itens: [{ ...BRUNO, convite: { codigo: 'AAAA-BBBB', expira_em: '2026-12-06T01:30:00Z' } }], mensagem: null } },
      'POST /contatos/k2/convite': { corpo: { codigo: 'K7PM-29QX', expira_em: '2026-12-08', texto: TEXTO_CONVITE } },
    })
    montarLogado('/contatos')
    const bruno = await screen.findByRole('row', { name: /Bruno Lima/ })
    expect(within(bruno).getByText('Convite AAAA-BBBB — vale até 05/12/2026')).toBeInTheDocument()
    expect(within(bruno).queryByRole('button', { name: 'Gerar convite' })).not.toBeInTheDocument()
    await userEvent.click(within(bruno).getByRole('button', { name: 'Ver convite' }))
    const janela = screen.getByRole('dialog', { name: 'Convite para Bruno Lima' })
    expect(within(janela).getByText('AAAA-BBBB')).toBeInTheDocument()
    await userEvent.click(within(janela).getByRole('button', { name: 'Gerar outro código' }))
    expect(await within(janela).findByText('K7PM-29QX')).toBeInTheDocument()
    expect(pedidos.filter(p => p.metodo === 'POST')).toHaveLength(1)
  })

  it('erro ao gerar o convite aparece na faixa', async () => {
    apiFalsa({
      'GET /contatos': { corpo: { itens: [BRUNO], mensagem: null } },
      'POST /contatos/k2/convite': { status: 409, corpo: { detail: 'Este contato já usa o sistema. Desfaça a ligação para gerar outro convite' } },
    })
    montarLogado('/contatos')
    await userEvent.click(within(await screen.findByRole('row', { name: /Bruno Lima/ })).getByRole('button', { name: 'Gerar convite' }))
    expect(await screen.findByText('Este contato já usa o sistema. Desfaça a ligação para gerar outro convite')).toBeInTheDocument()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('contato que usa o sistema: tag "Usa o sistema" e "Desfazer ligação" com confirmação, sem "Gerar convite"', async () => {
    let ligado = true
    const pedidos = apiFalsa({
      'GET /contatos': () => ({ corpo: { itens: [{ ...BRUNO, usa_o_sistema: ligado }], mensagem: null } }),
      'DELETE /contatos/k2/ligacao': () => { ligado = false; return { status: 204 } },
    })
    montarLogado('/contatos')
    const bruno = await screen.findByRole('row', { name: /Bruno Lima/ })
    expect(within(bruno).getByText('Usa o sistema')).toBeInTheDocument()
    expect(within(bruno).queryByRole('button', { name: 'Gerar convite' })).not.toBeInTheDocument()
    await userEvent.click(within(bruno).getByRole('button', { name: 'Desfazer ligação' }))
    const janela = screen.getByRole('dialog', { name: 'Desfazer ligação' })
    expect(janela).toHaveTextContent('deixará de ver os empréstimos deste contato')
    await userEvent.click(within(janela).getByRole('button', { name: 'Desfazer ligação' }))
    expect(await within(await screen.findByRole('row', { name: /Bruno Lima/ })).findByRole('button', { name: 'Gerar convite' })).toBeInTheDocument()
    expect(pedidos.some(p => p.metodo === 'DELETE' && p.caminho === '/contatos/k2/ligacao')).toBe(true)
    expect(screen.queryByText('Usa o sistema')).not.toBeInTheDocument()
  })
})

describe('Avisos pelo WhatsApp no contato', () => {
  it('novo contato (RN152): a caixa do consentimento vem desmarcada, com a ajuda, e a escolha vai no POST', async () => {
    const pedidos = apiFalsa({
      'GET /contatos': { corpo: { itens: [], mensagem: 'Nenhum contato cadastrado' } },
      'POST /contatos': { status: 201, corpo: { ...BRUNO, id: 'k3' } },
    })
    montarLogado('/contatos')
    await userEvent.click(await screen.findByRole('button', { name: 'Novo contato' }))
    const janela = screen.getByRole('dialog', { name: 'Novo contato' })
    const caixa = within(janela).getByLabelText('A pessoa concordou em receber avisos pelo WhatsApp')
    expect(caixa).not.toBeChecked()
    expect(caixa).toBeEnabled()
    expect(caixa).toHaveAccessibleDescription('Pergunte antes de marcar. Ela pode parar quando quiser respondendo SAIR.')
    await userEvent.type(within(janela).getByLabelText('Nome'), 'Carla')
    await userEvent.click(caixa)
    await userEvent.click(within(janela).getByRole('button', { name: 'Salvar' }))
    await waitFor(() => expect(pedidos.some(p => p.metodo === 'POST')).toBe(true))
    expect(pedidos.find(p => p.metodo === 'POST')?.corpo).toMatchObject({ nome: 'Carla', avisar_whatsapp: true })
  })

  it('editar: a caixa mostra a escolha guardada e envia no PUT', async () => {
    const pedidos = apiFalsa({
      'GET /contatos': { corpo: { itens: [{ ...BRUNO, avisar_whatsapp: false, whatsapp_descadastrado: false }], mensagem: null } },
      'PUT /contatos/k2': { corpo: BRUNO },
    })
    montarLogado('/contatos')
    await userEvent.click(within(await screen.findByRole('row', { name: /Bruno Lima/ })).getByRole('button', { name: 'Editar' }))
    const janela = screen.getByRole('dialog', { name: 'Editar contato' })
    const caixa = within(janela).getByLabelText('A pessoa concordou em receber avisos pelo WhatsApp')
    expect(caixa).not.toBeChecked()
    await userEvent.click(caixa)
    await userEvent.click(within(janela).getByRole('button', { name: 'Salvar' }))
    await waitFor(() => expect(pedidos.some(p => p.metodo === 'PUT')).toBe(true))
    expect(pedidos.find(p => p.metodo === 'PUT')?.corpo).toMatchObject({ avisar_whatsapp: true })
  })

  it('contato que usa o sistema: a caixa descreve o consentimento e para onde vão os avisos', async () => {
    apiFalsa({ 'GET /contatos': { corpo: { itens: [{ ...ANA, usa_o_sistema: true, avisar_whatsapp: true, whatsapp_descadastrado: false }], mensagem: null } } })
    montarLogado('/contatos')
    await userEvent.click(within(await screen.findByRole('row', { name: /Ana Souza/ })).getByRole('button', { name: 'Editar' }))
    const caixa = within(screen.getByRole('dialog', { name: 'Editar contato' })).getByLabelText('A pessoa concordou em receber avisos pelo WhatsApp')
    expect(caixa).toBeChecked()
    expect(caixa).toHaveAccessibleDescription(
      'Pergunte antes de marcar. Ela pode parar quando quiser respondendo SAIR. Este contato usa o sistema: os avisos vão para o telefone da conta dele, se ele os ligou em Minha conta.',
    )
  })

  it('descadastrado (SAIR): avisa na lista e no modal, a caixa fica desabilitada e o PUT não muda a escolha', async () => {
    const pedidos = apiFalsa({
      'GET /contatos': { corpo: { itens: [{ ...ANA, avisar_whatsapp: true, whatsapp_descadastrado: true }], mensagem: null } },
      'PUT /contatos/k1': { corpo: ANA },
    })
    montarLogado('/contatos')
    const linhaAna = await screen.findByRole('row', { name: /Ana Souza/ })
    expect(within(linhaAna).getByText('Este contato pediu para não receber avisos')).toBeInTheDocument()
    await userEvent.click(within(linhaAna).getByRole('button', { name: 'Editar' }))
    const janela = screen.getByRole('dialog', { name: 'Editar contato' })
    const caixa = within(janela).getByLabelText('A pessoa concordou em receber avisos pelo WhatsApp')
    expect(caixa).toBeDisabled()
    expect(caixa).not.toBeChecked()
    expect(within(janela).getByText('Este contato pediu para não receber avisos')).toBeInTheDocument()
    await userEvent.click(within(janela).getByRole('button', { name: 'Salvar' }))
    await waitFor(() => expect(pedidos.some(p => p.metodo === 'PUT')).toBe(true))
    expect(pedidos.find(p => p.metodo === 'PUT')?.corpo).not.toHaveProperty('avisar_whatsapp')
  })

  describe('contato ligado a conta com nome completo (RN142)', () => {
    const LIGADA = {
      ...ANA, nome: 'Aninha', nome_cadastrado: 'Ana Souza', nome_completo: 'Ana Fulana de Tal', usa_o_sistema: true,
    }

    it('a lista mostra o nome exibido, o nome completo e "cadastrado como"', async () => {
      apiFalsa({ 'GET /contatos': { corpo: { itens: [LIGADA, { ...BRUNO, nome_cadastrado: 'Bruno Lima', nome_completo: null }], mensagem: null } } })
      montarLogado('/contatos')
      const ana = await screen.findByRole('row', { name: /Aninha/ })
      expect(within(ana).getByText('Aninha')).toHaveClass('pessoa-nome')
      expect(within(ana).getByText('Ana Fulana de Tal')).toBeInTheDocument()
      expect(within(ana).getByText('cadastrado como Ana Souza')).toBeInTheDocument()
      // sem nome completo: nada a mais
      expect(within(linha('Bruno Lima')).queryByText(/cadastrado como/)).not.toBeInTheDocument()
    })

    it('nome cadastrado igual ao exibido não repete "cadastrado como"', async () => {
      apiFalsa({ 'GET /contatos': { corpo: { itens: [{ ...LIGADA, nome: 'Ana', nome_cadastrado: 'Ana' }], mensagem: null } } })
      montarLogado('/contatos')
      const ana = await screen.findByRole('row', { name: /Ana Fulana de Tal/ })
      expect(within(ana).queryByText(/cadastrado como/)).not.toBeInTheDocument()
    })

    it('editar usa o nome que o dono digitou e o envia como nome', async () => {
      const pedidos = apiFalsa({
        'GET /contatos': { corpo: { itens: [LIGADA], mensagem: null } },
        'PUT /contatos/k1': { corpo: LIGADA },
      })
      montarLogado('/contatos')
      await userEvent.click(within(await screen.findByRole('row', { name: /Aninha/ })).getByRole('button', { name: 'Editar' }))
      const janela = screen.getByRole('dialog', { name: 'Editar contato' })
      expect(within(janela).getByLabelText('Nome')).toHaveValue('Ana Souza')
      await userEvent.click(within(janela).getByRole('button', { name: 'Salvar' }))
      await waitFor(() => expect(pedidos.find(p => p.metodo === 'PUT')?.corpo).toMatchObject({ nome: 'Ana Souza' }))
    })

    it('sem nome_cadastrado, editar cai para o nome', async () => {
      apiFalsa({ 'GET /contatos': { corpo: { itens: [BRUNO], mensagem: null } } })
      montarLogado('/contatos')
      await userEvent.click(within(await screen.findByRole('row', { name: /Bruno Lima/ })).getByRole('button', { name: 'Editar' }))
      expect(within(screen.getByRole('dialog', { name: 'Editar contato' })).getByLabelText('Nome')).toHaveValue('Bruno Lima')
    })
  })
})
