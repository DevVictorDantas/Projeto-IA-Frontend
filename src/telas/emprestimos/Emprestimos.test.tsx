import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { CONTA_ADMIN, PARTICIPACOES_ADMIN, apiFalsa, montarLogado, type Pedido } from '../../test/apiFalsa'
import { ATRASADO, COM_AVISO, DEVOLVIDO, OPCOES, detalhe, item } from './exemplos'

const LISTA = { filtros: ['Vigente', 'Atrasado', 'Encerrado'], itens: [ATRASADO, item(), DEVOLVIDO], mensagem: null }

function situacoes(p: Pedido) {
  return p.query.getAll('situacao')
}

afterEach(() => { vi.unstubAllGlobals() })

describe('lista de empréstimos (HU12)', () => {
  it('no primeiro acesso abre sem filtro, com todas as situações marcadas', async () => {
    const pedidos = apiFalsa({ 'GET /emprestimos': { corpo: LISTA } })
    montarLogado('/emprestimos')
    expect(await screen.findByRole('button', { name: 'Zelda' })).toBeInTheDocument()
    for (const s of ['Vigente', 'Atrasado', 'Encerrado']) expect(screen.getByRole('checkbox', { name: s })).toBeChecked()
    expect(pedidos.filter(p => p.caminho === '/emprestimos').length).toBeGreaterThan(0)
    // linha com textos prontos da API e situação escrita
    const linha = screen.getByRole('button', { name: 'Zelda' }).closest('tr')!
    expect(linha).toHaveTextContent('Bruno Lima')
    expect(linha).toHaveTextContent('02/11/2026')
    expect(linha).toHaveTextContent('06/11/2026 — Atrasado há 3 dias')
    expect(within(linha).getByText('Atrasado')).toBeInTheDocument()
    expect(screen.getByText('17/11/2026 — devolvido em 19/11/2026, com atraso de 1 dia')).toBeInTheDocument()
  })

  it('mantém as situações marcadas pelo usuário na próxima visita', async () => {
    const pedidos = apiFalsa({ 'GET /emprestimos': { corpo: LISTA } })
    const { unmount } = montarLogado('/emprestimos')
    await screen.findByRole('button', { name: 'Zelda' })
    await userEvent.click(screen.getByRole('checkbox', { name: 'Encerrado' }))
    await waitFor(() => expect(situacoes(pedidos.at(-1)!)).toEqual(['Vigente', 'Atrasado']))
    unmount()

    const segunda = apiFalsa({ 'GET /emprestimos': { corpo: LISTA } })
    montarLogado('/emprestimos')
    await screen.findByRole('button', { name: 'Zelda' })
    expect(screen.getByRole('checkbox', { name: 'Encerrado' })).not.toBeChecked()
    expect(situacoes(segunda.find(p => p.caminho === '/emprestimos')!)).toEqual(['Vigente', 'Atrasado'])
  })

  it('"Cancelado" vem desmarcado; marcá-lo pede a situação e mostra a tag', async () => {
    const CANCELADO = item({
      id: 'e9', situacao: 'Cancelado', situacao_filtro: 'Cancelado', cancelado_em: '2026-11-05T15:00:00-03:00',
      texto_prazo: null, texto_lista: '17/11/2026 — cancelado em 05/11/2026',
    })
    const pedidos = apiFalsa({ 'GET /emprestimos': p => ({ corpo: { ...LISTA, itens: situacoes(p).includes('Cancelado') ? [CANCELADO] : [DEVOLVIDO] } }) })
    montarLogado('/emprestimos')
    await screen.findByRole('button', { name: 'Abbey Road' })
    expect(screen.getByRole('checkbox', { name: 'Cancelado' })).not.toBeChecked()
    expect(situacoes(pedidos.find(p => p.caminho === '/emprestimos')!)).not.toContain('Cancelado')
    await userEvent.click(screen.getByRole('checkbox', { name: 'Cancelado' }))
    const linha = (await screen.findByText('17/11/2026 — cancelado em 05/11/2026')).closest('tr')!
    expect(within(linha).getByText('Cancelado')).toHaveClass('cancelado')
    expect(situacoes(pedidos.at(-1)!)).toContain('Cancelado')
  })

  it('empréstimo com devolução informada mostra a tag na lista', async () => {
    apiFalsa({ 'GET /emprestimos': { corpo: { ...LISTA, itens: [COM_AVISO] } } })
    montarLogado('/emprestimos')
    const linha = (await screen.findByRole('button', { name: 'Dom Casmurro' })).closest('tr')!
    expect(within(linha).getByText('Vigente')).toBeInTheDocument()
    expect(within(linha).getByText('Devolução informada')).toBeInTheDocument()
  })

  it('lista vazia mostra a mensagem da API no lugar da tabela', async () => {
    apiFalsa({ 'GET /emprestimos': { corpo: { filtros: ['Encerrado'], itens: [], mensagem: 'Nenhum empréstimo encontrado para os filtros selecionados' } } })
    montarLogado('/emprestimos')
    expect(await screen.findByText('Nenhum empréstimo encontrado para os filtros selecionados')).toBeInTheDocument()
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
  })

  it('administrador pede a lista da conta escolhida (RN72)', async () => {
    const pedidos = apiFalsa({
      'GET /participacoes': { corpo: PARTICIPACOES_ADMIN },
      'GET /emprestimos': { corpo: LISTA },
    })
    montarLogado('/emprestimos', CONTA_ADMIN)
    await screen.findByRole('button', { name: 'Zelda' })
    await waitFor(() => expect(pedidos.some(p => p.caminho === '/emprestimos' && p.query.get('conta') === 'c-admin')).toBe(true))
  })
})

describe('novo empréstimo (HU08)', () => {
  function rotas(extra = {}) {
    return apiFalsa({
      'GET /emprestimos': { corpo: LISTA },
      'GET /emprestimos/opcoes': { corpo: OPCOES },
      'GET /emprestimos/previa': p => ({
        corpo: p.query.get('prazo_dias') === '15'
          ? { data_limite: '2026-11-17', texto: 'Data limite: 17/11/2026 — faltam 15 dias' }
          : { data_limite: null, texto: null },
      }),
      'GET /emprestimos/e9': { corpo: detalhe({ id: 'e9' }) },
      ...extra,
    })
  }

  async function abrir() {
    montarLogado('/emprestimos')
    await screen.findByRole('button', { name: 'Zelda' })
    await userEvent.click(screen.getByRole('button', { name: 'Novo empréstimo' }))
    return screen.findByRole('dialog', { name: 'Novo empréstimo' })
  }

  it('só mostra objetos disponíveis, data de hoje preenchida e prévia enquanto digita o prazo (RN14, RN15, RN23)', async () => {
    rotas()
    const janela = await abrir()
    const objetos = within(janela).getByLabelText('Objeto')
    await waitFor(() => expect(within(objetos).getAllByRole('option').map(o => o.textContent)).toEqual(['Selecione', 'Dom Casmurro (Bom)', 'Catan (Ótimo)']))
    expect(within(janela).getByLabelText('Data do empréstimo')).toHaveValue('2026-11-02')
    await userEvent.type(within(janela).getByLabelText('Prazo em dias'), '15')
    expect(await within(janela).findByText('Data limite: 17/11/2026 — faltam 15 dias')).toBeInTheDocument()
  })

  it('contato com atraso mostra a mensagem e não deixa salvar (RN20)', async () => {
    const pedidos = rotas()
    const janela = await abrir()
    await waitFor(() => expect(within(janela).getAllByRole('option', { name: 'Bruno Lima' }).length).toBe(1))
    await userEvent.selectOptions(within(janela).getByLabelText('Contato'), 'Bruno Lima')
    const alerta = 'Bruno Lima tem empréstimo atrasado e não pode receber novos empréstimos'
    expect(within(janela).getByText(alerta)).toBeInTheDocument()
    expect(within(janela).getByRole('button', { name: 'Registrar empréstimo' })).toBeDisabled()
    await userEvent.click(within(janela).getByRole('button', { name: 'Registrar empréstimo' }))
    expect(pedidos.some(p => p.metodo === 'POST')).toBe(false)
  })

  it('registra e abre o detalhe do empréstimo criado', async () => {
    const pedidos = rotas({ 'POST /emprestimos': { status: 201, corpo: item({ id: 'e9' }) } })
    const janela = await abrir()
    await waitFor(() => expect(within(janela).getAllByRole('option', { name: 'Ana Souza' }).length).toBe(1))
    await userEvent.selectOptions(within(janela).getByLabelText('Objeto'), 'Dom Casmurro (Bom)')
    await userEvent.selectOptions(within(janela).getByLabelText('Contato'), 'Ana Souza')
    await userEvent.type(within(janela).getByLabelText('Prazo em dias'), '15')
    await userEvent.type(within(janela).getByLabelText('Observação (opcional)'), 'capa rasgada')
    await userEvent.click(within(janela).getByRole('button', { name: 'Registrar empréstimo' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'Dom Casmurro com Ana Souza' })).toBeInTheDocument()
    expect(pedidos.find(p => p.metodo === 'POST')!.corpo).toEqual({
      objeto_id: 'o1', contato_id: 'k1', data_emprestimo: '2026-11-02', prazo_dias: '15', observacao: 'capa rasgada',
    })
    expect(screen.getByText('Empréstimo de Dom Casmurro para Ana Souza registrado.')).toBeInTheDocument()
  })

  it('mostra os erros da API com as mensagens da espec', async () => {
    rotas({ 'POST /emprestimos': { status: 422, corpo: { detail: 'Informe o objeto', erros: ['Informe o objeto', 'Informe o contato', 'O prazo deve ser de pelo menos 1 dia'] } } })
    const janela = await abrir()
    await userEvent.click(within(janela).getByRole('button', { name: 'Registrar empréstimo' }))
    expect(await within(janela).findByText('Informe o objeto')).toBeInTheDocument()
    expect(within(janela).getByText('Informe o contato')).toBeInTheDocument()
    expect(within(janela).getByText('O prazo deve ser de pelo menos 1 dia')).toBeInTheDocument()
  })

  it('sem objeto disponível, mostra o aviso da API', async () => {
    rotas({ 'GET /emprestimos/opcoes': { corpo: { ...OPCOES, objetos: [], mensagem_objetos: 'Nenhum objeto disponível para empréstimo.' } } })
    const janela = await abrir()
    expect(await within(janela).findByText('Nenhum objeto disponível para empréstimo.')).toBeInTheDocument()
  })
})

describe('legenda das situações e ajuda da tolerância (avaliação de usabilidade de 22/12)', () => {
  it('a legenda explica "em aberto", "encerrado" e "cancelado" junto do filtro', async () => {
    apiFalsa({ 'GET /emprestimos': { corpo: LISTA } })
    montarLogado('/emprestimos')
    await screen.findByRole('button', { name: 'Zelda' })
    expect(document.querySelector('.barra-filtros .legenda-situacoes')).toHaveTextContent(
      'Em aberto = Vigente ou Atrasado. Encerrado = Devolvido ou Não devolvido. Cancelado = registrado por engano.',
    )
  })

  it('"Vigente (tolerância)" traz a ajuda no title e em texto para leitor de tela', async () => {
    const tolerancia = item({ id: 'e7', texto_prazo: 'Prazo venceu em 15/11/2026 — sem atraso até 17/11/2026' })
    apiFalsa({ 'GET /emprestimos': { corpo: { ...LISTA, itens: [tolerancia] } } })
    montarLogado('/emprestimos')
    const linha = (await screen.findByRole('button', { name: 'Dom Casmurro' })).closest('tr')!
    const tag = linha.querySelector('.tag.tolerancia')!
    expect(tag).toHaveAttribute('title', 'Passou da data limite, mas ainda dentro dos dias de tolerância')
    expect(tag).toHaveTextContent('Vigente (tolerância) — Passou da data limite, mas ainda dentro dos dias de tolerância')
    expect(tag.querySelector('.sr')).not.toBeNull()
  })
})
