import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { CONTA_ADMIN, PARTICIPACOES_ADMIN, apiFalsa, montarLogado } from '../../test/apiFalsa'

const PONTOS = { ano: 2026, pontos: [] }
const URL = '/configuracoes/datas-nao-uteis'
const CONCEICAO = { id: 'd1', conta_id: 'c-dono', data: '2026-12-08', data_fim: null, nome: 'Nossa Senhora da Conceição', justificativa: 'Feriado municipal' }

function rotas(extra = {}, itens: object[] = [CONCEICAO]) {
  return apiFalsa({
    'GET /configuracoes/pontos-facultativos': { corpo: PONTOS },
    [`GET ${URL}`]: { corpo: { itens, mensagem: itens.length ? null : 'Nenhuma data cadastrada' } },
    ...extra,
  })
}

const cartao = () => screen.getByRole('region', { name: 'Datas não úteis' })

afterEach(() => { vi.unstubAllGlobals() })

describe('Configurações — outras datas não úteis (RN78)', () => {
  it('lista as datas cadastradas com data, nome e justificativa', async () => {
    rotas({}, [CONCEICAO, { ...CONCEICAO, id: 'd2', data: '2026-07-09', nome: 'Revolução', justificativa: null }])
    montarLogado('/configuracoes')
    const linha = (await screen.findByText('08/12/2026')).closest('tr')!
    expect(linha).toHaveTextContent('Nossa Senhora da Conceição')
    expect(linha).toHaveTextContent('Feriado municipal')
    expect(screen.getByText('09/07/2026').closest('tr')).toHaveTextContent('Revolução—')
  })

  it('sem datas, mostra a mensagem da API', async () => {
    rotas({}, [])
    montarLogado('/configuracoes')
    expect(await screen.findByText('Nenhuma data cadastrada')).toBeInTheDocument()
    expect(within(cartao()).queryByRole('table')).not.toBeInTheDocument()
  })

  it('"Cadastrar data" abre a janela com data, nome com sugestões e justificativa opcional, e salva', async () => {
    const pedidos = rotas({ [`POST ${URL}`]: { status: 201, corpo: { ...CONCEICAO, id: 'd9', data: '2026-11-11', nome: 'Aniversário da cidade', justificativa: null } } })
    montarLogado('/configuracoes')
    await userEvent.click(await screen.findByRole('button', { name: 'Cadastrar data' }))
    const janela = screen.getByRole('dialog', { name: 'Cadastrar data' })
    const nome = within(janela).getByLabelText('Nome do feriado')
    const sugestoes = document.getElementById(nome.getAttribute('list')!)!
    expect([...sugestoes.querySelectorAll('option')].map(o => o.value)).toContain('Aniversário da cidade')
    await userEvent.type(within(janela).getByLabelText('Data inicial'), '2026-11-11')
    await userEvent.type(nome, '  Aniversário da cidade ')
    await userEvent.click(within(janela).getByRole('button', { name: 'Salvar' }))
    expect(await screen.findByText('Data 11/11/2026 cadastrada. Os empréstimos em aberto foram recalculados.')).toBeInTheDocument()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(pedidos.find(p => p.metodo === 'POST')!.corpo).toEqual({ data: '2026-11-11', data_fim: '', nome: 'Aniversário da cidade', justificativa: '' })
    expect(pedidos.filter(p => p.metodo === 'GET' && p.caminho === URL)).toHaveLength(2) // recarregou a lista
  })

  it('cadastra um período (data inicial e final) e mostra numa linha só', async () => {
    const RECESSO = { ...CONCEICAO, id: 'd7', data: '2026-12-28', data_fim: '2026-12-31', nome: 'Recesso', justificativa: null }
    const pedidos = rotas({ [`POST ${URL}`]: { status: 201, corpo: RECESSO } }, [CONCEICAO, RECESSO])
    montarLogado('/configuracoes')
    expect((await screen.findByText('28/12/2026 a 31/12/2026')).closest('tr')).toHaveTextContent('Recesso')
    await userEvent.click(screen.getByRole('button', { name: 'Cadastrar data' }))
    const janela = screen.getByRole('dialog', { name: 'Cadastrar data' })
    await userEvent.type(within(janela).getByLabelText('Nome do feriado'), 'Recesso')
    await userEvent.type(within(janela).getByLabelText('Data inicial'), '2026-12-28')
    await userEvent.type(within(janela).getByLabelText('Data final (opcional)'), '2026-12-31')
    await userEvent.click(within(janela).getByRole('button', { name: 'Salvar' }))
    expect(await screen.findByText('Período 28/12/2026 a 31/12/2026 cadastrado. Os empréstimos em aberto foram recalculados.')).toBeInTheDocument()
    expect(pedidos.find(p => p.metodo === 'POST')!.corpo).toEqual({ data: '2026-12-28', data_fim: '2026-12-31', nome: 'Recesso', justificativa: '' })
    expect(screen.getByRole('button', { name: 'Editar 28/12/2026 a 31/12/2026' })).toBeInTheDocument()
  })

  it('mostra todos os erros da API na janela e não fecha', async () => {
    rotas({ [`POST ${URL}`]: { status: 422, corpo: { detail: 'Informe a data', erros: ['Informe a data', 'Informe o nome do feriado'] } } })
    montarLogado('/configuracoes')
    await userEvent.click(await screen.findByRole('button', { name: 'Cadastrar data' }))
    const janela = screen.getByRole('dialog', { name: 'Cadastrar data' })
    await userEvent.click(within(janela).getByRole('button', { name: 'Salvar' }))
    expect(await within(janela).findByText('Informe a data')).toBeInTheDocument()
    expect(within(janela).getByText('Informe o nome do feriado')).toBeInTheDocument()
  })

  it('data repetida mostra a mensagem da espec', async () => {
    rotas({ [`POST ${URL}`]: { status: 409, corpo: { detail: 'Essa data já está cadastrada' } } })
    montarLogado('/configuracoes')
    await userEvent.click(await screen.findByRole('button', { name: 'Cadastrar data' }))
    const janela = screen.getByRole('dialog', { name: 'Cadastrar data' })
    await userEvent.type(within(janela).getByLabelText('Data inicial'), '2026-12-08')
    await userEvent.type(within(janela).getByLabelText('Nome do feriado'), 'Outro')
    await userEvent.click(within(janela).getByRole('button', { name: 'Salvar' }))
    expect(await within(janela).findByText('Essa data já está cadastrada')).toBeInTheDocument()
  })

  it('editar abre preenchido e envia PUT', async () => {
    const pedidos = rotas({ [`PUT ${URL}/d1`]: { corpo: { ...CONCEICAO, justificativa: null } } })
    montarLogado('/configuracoes')
    await userEvent.click(await screen.findByRole('button', { name: 'Editar 08/12/2026' }))
    const janela = screen.getByRole('dialog', { name: 'Editar data' })
    expect(within(janela).getByLabelText('Data inicial')).toHaveValue('2026-12-08')
    expect(within(janela).getByLabelText('Nome do feriado')).toHaveValue('Nossa Senhora da Conceição')
    await userEvent.clear(within(janela).getByLabelText('Justificativa (opcional)'))
    await userEvent.click(within(janela).getByRole('button', { name: 'Salvar' }))
    expect(await screen.findByText('Data 08/12/2026 alterada. Os empréstimos em aberto foram recalculados.')).toBeInTheDocument()
    expect(pedidos.find(p => p.metodo === 'PUT')!.corpo).toEqual({ data: '2026-12-08', data_fim: '', nome: 'Nossa Senhora da Conceição', justificativa: '' })
  })

  it('excluir pede confirmação e apaga', async () => {
    const pedidos = rotas({ [`DELETE ${URL}/d1`]: { status: 204 } })
    montarLogado('/configuracoes')
    await userEvent.click(await screen.findByRole('button', { name: 'Excluir 08/12/2026' }))
    const janela = screen.getByRole('dialog', { name: 'Excluir data' })
    expect(janela).toHaveTextContent('Excluir a data 08/12/2026 (Nossa Senhora da Conceição)?')
    await userEvent.click(within(janela).getByRole('button', { name: 'Excluir' }))
    expect(await screen.findByText('Data 08/12/2026 excluída. Os empréstimos em aberto foram recalculados.')).toBeInTheDocument()
    expect(pedidos.some(p => p.metodo === 'DELETE' && p.caminho === `${URL}/d1`)).toBe(true)
  })

  it('administrador lê e cadastra na conta em que trabalha (RN72)', async () => {
    const pedidos = rotas({
      'GET /participacoes': { corpo: PARTICIPACOES_ADMIN },
      [`POST ${URL}`]: { status: 201, corpo: CONCEICAO },
    })
    montarLogado('/configuracoes', CONTA_ADMIN)
    await screen.findByText('08/12/2026')
    await waitFor(() => expect(pedidos.filter(p => p.caminho === URL).at(-1)?.query.get('conta')).toBe('c-admin'))
    await userEvent.click(screen.getByRole('button', { name: 'Cadastrar data' }))
    const janela = screen.getByRole('dialog', { name: 'Cadastrar data' })
    await userEvent.type(within(janela).getByLabelText('Data inicial'), '2026-12-08')
    await userEvent.type(within(janela).getByLabelText('Nome do feriado'), 'Conceição')
    await userEvent.click(within(janela).getByRole('button', { name: 'Salvar' }))
    await waitFor(() => expect(pedidos.find(p => p.metodo === 'POST')?.query.get('conta')).toBe('c-admin'))
  })
})
