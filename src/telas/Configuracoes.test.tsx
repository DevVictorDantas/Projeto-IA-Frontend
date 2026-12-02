import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { CONTA_ADMIN, PARTICIPACOES_ADMIN, apiFalsa, montarLogado } from '../test/apiFalsa'

type Marcas = { carnaval: boolean; cinzas: boolean; corpus_christi: boolean }

function ponto(chave: string, rotulo: string, nao_util: boolean, datas: string[], ajuste: object = {}) {
  return { chave, rotulo, nome: rotulo, justificativa: null, nao_util, datas, datas_calculadas: datas, datas_editadas: false, ...ajuste }
}

function resposta(m: Marcas, carnaval: object = {}) {
  return {
    ano: 2026,
    pontos: [
      ponto('carnaval', 'Carnaval (segunda e terça)', m.carnaval, ['16/02/2026', '17/02/2026'], carnaval),
      ponto('cinzas', 'Quarta-feira de Cinzas', m.cinzas, ['18/02/2026']),
      ponto('corpus_christi', 'Corpus Christi', m.corpus_christi, ['04/06/2026']),
    ],
  }
}

const SUGESTAO = { carnaval: true, cinzas: false, corpus_christi: true }
const OUTRA = { id: 'd1', conta_id: 'c-dono', data: '2026-03-10', nome: 'Aniversário da cidade', justificativa: null }
const URL_PONTOS = '/configuracoes/pontos-facultativos'
const URL_DATAS = '/configuracoes/datas-nao-uteis'

function rotas(extra = {}, inicial: Marcas = SUGESTAO) {
  let atual = resposta(inicial)
  return apiFalsa({
    [`GET ${URL_PONTOS}`]: () => ({ corpo: atual }),
    [`PUT ${URL_PONTOS}`]: p => { atual = resposta(p.corpo as Marcas); return { corpo: atual } },
    [`GET ${URL_DATAS}`]: { corpo: { itens: [OUTRA], mensagem: null } },
    ...extra,
  })
}

const linhas = () => within(screen.getByRole('table')).getAllByRole('row').slice(1)

afterEach(() => { vi.unstubAllGlobals() })

describe('Configurações — pontos facultativos na lista de datas não úteis (HU16, RN57)', () => {
  it('não há mais marcas: os pontos marcados aparecem como linhas, em ordem de data, junto com as outras datas', async () => {
    rotas()
    montarLogado('/configuracoes')
    await screen.findByText('Carnaval (segunda e terça)')
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument()
    expect(linhas().map(l => within(l).getAllByRole('cell')[1].textContent)).toEqual([
      'Carnaval (segunda e terça)', 'Aniversário da cidade', 'Corpus Christi', // Cinzas não está marcada (RN58)
    ])
    expect(linhas()[0]).toHaveTextContent('16/02/2026 e 17/02/2026')
    expect(linhas()[0]).toHaveTextContent('Ponto facultativo, calculado todo ano')
    expect(screen.queryByText(/Sexta-feira Santa/)).not.toBeInTheDocument() // feriado nacional não aparece
  })

  it('excluir um ponto pede confirmação e desmarca só ele', async () => {
    const pedidos = rotas()
    montarLogado('/configuracoes')
    await userEvent.click(await screen.findByRole('button', { name: 'Excluir Carnaval (segunda e terça)' }))
    const janela = screen.getByRole('dialog', { name: 'Excluir ponto facultativo' })
    await userEvent.click(within(janela).getByRole('button', { name: 'Excluir' }))
    expect(await screen.findByText('Carnaval (segunda e terça) excluído. Os empréstimos em aberto foram recalculados.')).toBeInTheDocument()
    expect(pedidos.find(p => p.metodo === 'PUT')!.corpo).toEqual({ carnaval: false, cinzas: false, corpus_christi: true })
    await waitFor(() => expect(screen.queryByRole('cell', { name: 'Carnaval (segunda e terça)' })).not.toBeInTheDocument())
  })

  it('"Cadastrar data" com o nome de um ponto o inclui de novo, com a data calculada pelo sistema', async () => {
    const pedidos = rotas()
    montarLogado('/configuracoes')
    await userEvent.click(await screen.findByRole('button', { name: 'Cadastrar data' }))
    const janela = screen.getByRole('dialog', { name: 'Cadastrar data' })
    await userEvent.type(within(janela).getByLabelText('Nome do feriado'), 'quarta-feira de cinzas')
    expect(within(janela).getByLabelText('Data inicial')).toBeDisabled()
    expect(janela).toHaveTextContent('o sistema calcula a data todo ano (em 18/02/2026)')
    await userEvent.click(within(janela).getByRole('button', { name: 'Salvar' }))
    expect(await screen.findByText('Quarta-feira de Cinzas incluído. Os empréstimos em aberto foram recalculados.')).toBeInTheDocument()
    expect(pedidos.find(p => p.metodo === 'PUT')!.corpo).toEqual({ carnaval: true, cinzas: true, corpus_christi: true })
    expect(pedidos.some(p => p.metodo === 'POST')).toBe(false)
  })

  it('incluir um ponto que já está na lista mostra o erro na janela', async () => {
    rotas()
    montarLogado('/configuracoes')
    await userEvent.click(await screen.findByRole('button', { name: 'Cadastrar data' }))
    const janela = screen.getByRole('dialog', { name: 'Cadastrar data' })
    await userEvent.type(within(janela).getByLabelText('Nome do feriado'), 'Carnaval')
    await userEvent.click(within(janela).getByRole('button', { name: 'Salvar' }))
    expect(await within(janela).findByText('Carnaval (segunda e terça) já está na lista')).toBeInTheDocument()
  })

  it('editar um ponto: nome, datas do ano e justificativa, à realidade do dono', async () => {
    const pedidos = rotas({
      [`PUT ${URL_PONTOS}/carnaval`]: { corpo: resposta(SUGESTAO) },
    })
    montarLogado('/configuracoes')
    await userEvent.click(await screen.findByRole('button', { name: 'Editar Carnaval (segunda e terça)' }))
    const janela = screen.getByRole('dialog', { name: 'Editar ponto facultativo' })
    expect(within(janela).getByLabelText('1º dia')).toHaveValue('2026-02-16')
    expect(within(janela).getByLabelText('2º dia (opcional)')).toHaveValue('2026-02-17')
    expect(janela).toHaveTextContent('A data editada vale só em 2026; nos próximos anos o sistema volta a calcular.')
    const nome = within(janela).getByLabelText('Nome do feriado')
    await userEvent.clear(nome)
    await userEvent.type(nome, 'Carnaval (só terça)')
    await userEvent.clear(within(janela).getByLabelText('1º dia'))
    await userEvent.type(within(janela).getByLabelText('Justificativa (opcional)'), 'Na minha cidade')
    await userEvent.click(within(janela).getByRole('button', { name: 'Salvar' }))
    expect(await screen.findByText('Carnaval (só terça) alterado. Os empréstimos em aberto foram recalculados.')).toBeInTheDocument()
    expect(pedidos.find(p => p.caminho === `${URL_PONTOS}/carnaval`)!.corpo).toEqual({
      nome: 'Carnaval (só terça)', justificativa: 'Na minha cidade', datas: ['2026-02-17'],
    })
  })

  it('ponto editado mostra o nome e a justificativa do dono e avisa que a data vale só no ano', async () => {
    apiFalsa({
      [`GET ${URL_PONTOS}`]: { corpo: resposta(SUGESTAO, { nome: 'Carnaval (só terça)', justificativa: 'Na minha cidade', datas: ['17/02/2026'], datas_editadas: true }) },
      [`GET ${URL_DATAS}`]: { corpo: { itens: [], mensagem: 'Nenhuma data cadastrada' } },
    })
    montarLogado('/configuracoes')
    const linha = (await screen.findByText('Carnaval (só terça)')).closest('tr')!
    expect(linha).toHaveTextContent('17/02/2026')
    expect(linha).toHaveTextContent('Na minha cidade')
    expect(linha).toHaveTextContent('Ponto facultativo; data editada só em 2026')
  })

  it('erro da API ao editar aparece na janela', async () => {
    rotas({ [`PUT ${URL_PONTOS}/corpus_christi`]: { status: 422, corpo: { detail: 'A data deve ser de 2026', erros: ['A data deve ser de 2026'] } } })
    montarLogado('/configuracoes')
    await userEvent.click(await screen.findByRole('button', { name: 'Editar Corpus Christi' }))
    const janela = screen.getByRole('dialog', { name: 'Editar ponto facultativo' })
    expect(within(janela).getByLabelText('Data')).toHaveValue('2026-06-04')
    await userEvent.click(within(janela).getByRole('button', { name: 'Salvar' }))
    expect(await within(janela).findByText('A data deve ser de 2026')).toBeInTheDocument()
  })

  it('administrador lê e muda os pontos da conta em que trabalha (RN72)', async () => {
    const pedidos = rotas({ 'GET /participacoes': { corpo: PARTICIPACOES_ADMIN } })
    montarLogado('/configuracoes', CONTA_ADMIN)
    await screen.findByText('Carnaval (segunda e terça)')
    await waitFor(() => expect(pedidos.filter(p => p.caminho === URL_PONTOS).at(-1)?.query.get('conta')).toBe('c-admin'))
    await userEvent.click(screen.getByRole('button', { name: 'Excluir Corpus Christi' }))
    await userEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Excluir' }))
    await waitFor(() => expect(pedidos.find(p => p.metodo === 'PUT')?.query.get('conta')).toBe('c-admin'))
  })
})
