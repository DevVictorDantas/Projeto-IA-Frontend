import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { CONTA_ADMIN, apiFalsa, montarLogado, type Rotas } from '../../test/apiFalsa'
import { limparFotos } from '../../util/fotos'
import { ATRASADO, COM_AVISO, DEVOLVIDO, detalhe, item } from './exemplos'
import { hojeBrasilia } from './datas'

afterEach(() => { vi.unstubAllGlobals() })

const LISTA_VAZIA = { filtros: [], itens: [], mensagem: 'Nenhum empréstimo encontrado para os filtros selecionados' }

async function abrir(rotas: Rotas, caminho = '/emprestimos/e1') {
  const pedidos = apiFalsa({ 'GET /emprestimos': { corpo: LISTA_VAZIA }, ...rotas })
  montarLogado(caminho)
  await screen.findByRole('heading', { level: 1 })
  return pedidos
}

describe('detalhe do empréstimo', () => {
  it('mostra os dados, o prazo e as renovações', async () => {
    await abrir({
      'GET /emprestimos/e1': {
        corpo: detalhe({
          observacao: 'capa rasgada',
          renovacoes: [{ data_renovacao: '2026-11-10', dias_adicionais: 7, data_limite_anterior: '2026-11-10', data_limite_nova: '2026-11-17' }],
        }),
      },
    })
    expect(screen.getByRole('heading', { level: 1, name: 'Dom Casmurro com Ana Souza' })).toBeInTheDocument()
    expect(screen.getByText('17/11/2026 — faltam 15 dias')).toBeInTheDocument()
    expect(screen.getByText('15 dias')).toBeInTheDocument()
    expect(screen.getByLabelText('Observação')).toHaveValue('capa rasgada')
    const renov = screen.getByRole('heading', { name: 'Renovações' }).parentElement!
    expect(within(renov).getByRole('row', { name: /10\/11\/2026 7 10\/11\/2026 17\/11\/2026/ })).toBeInTheDocument()
  })

  it('empréstimo inexistente mostra a mensagem da API', async () => {
    apiFalsa({ 'GET /emprestimos/zz': { status: 404, corpo: { detail: 'Empréstimo não encontrado' } } })
    montarLogado('/emprestimos/zz')
    expect(await screen.findByText('Empréstimo não encontrado')).toBeInTheDocument()
  })

  it('atrasado: sem "Renovar" e com o aviso da RN29', async () => {
    await abrir({ 'GET /emprestimos/e2': { corpo: { ...ATRASADO, renovacoes: [] } } }, '/emprestimos/e2')
    expect(screen.queryByRole('button', { name: 'Renovar' })).not.toBeInTheDocument()
    expect(screen.getByText('Empréstimos atrasados não podem ser renovados')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Registrar devolução' })).toBeInTheDocument()
  })

  it('encerrado: só excluir, observação só para leitura e dados da devolução', async () => {
    await abrir({ 'GET /emprestimos/e3': { corpo: { ...DEVOLVIDO, observacao: 'ok', renovacoes: [] } } }, '/emprestimos/e3')
    expect(screen.queryByRole('button', { name: 'Registrar devolução' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /não devolução/ })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Excluir empréstimo' })).toBeInTheDocument()
    expect(screen.queryByRole('textbox', { name: 'Observação' })).not.toBeInTheDocument()
    expect(screen.getByText('19/11/2026')).toBeInTheDocument()
    expect(screen.getByText('Devolvido com atraso de 1 dia')).toBeInTheDocument()
  })

  it('renova e mostra a nova data limite (HU09)', async () => {
    const pedidos = await abrir({
      'GET /emprestimos/e1': { corpo: detalhe() },
      'POST /emprestimos/e1/renovacoes': { corpo: item({ data_limite: '2026-11-24' }) },
    })
    await userEvent.click(screen.getByRole('button', { name: 'Renovar' }))
    const janela = screen.getByRole('dialog', { name: 'Renovar — Dom Casmurro' })
    await userEvent.type(within(janela).getByLabelText('Dias adicionais'), '7')
    expect(within(janela).getByText('Nova data limite: 24/11/2026')).toBeInTheDocument()
    await userEvent.click(within(janela).getByRole('button', { name: 'Renovar' }))
    expect(await screen.findByText('Empréstimo renovado até 24/11/2026.')).toBeInTheDocument()
    expect(pedidos.find(p => p.metodo === 'POST')!.corpo).toEqual({ dias_adicionais: '7' })
  })

  it('renovação com 0 dias mostra a mensagem da espec', async () => {
    await abrir({
      'GET /emprestimos/e1': { corpo: detalhe() },
      'POST /emprestimos/e1/renovacoes': { status: 422, corpo: { detail: 'Informe pelo menos 1 dia', erros: ['Informe pelo menos 1 dia'] } },
    })
    await userEvent.click(screen.getByRole('button', { name: 'Renovar' }))
    const janela = screen.getByRole('dialog')
    await userEvent.type(within(janela).getByLabelText('Dias adicionais'), '0')
    await userEvent.click(within(janela).getByRole('button', { name: 'Renovar' }))
    expect(await within(janela).findByText('Informe pelo menos 1 dia')).toBeInTheDocument()
  })

  it('registra a devolução com justificativa quando solicitada pelo dono (HU10)', async () => {
    const pedidos = await abrir({
      'GET /emprestimos/e1': { corpo: detalhe() },
      'POST /emprestimos/e1/devolucao': { corpo: { ...DEVOLVIDO, id: 'e1', objeto: { id: 'o1', nome: 'Dom Casmurro' } } },
    })
    await userEvent.click(screen.getByRole('button', { name: 'Registrar devolução' }))
    const janela = screen.getByRole('dialog', { name: 'Registrar devolução — Dom Casmurro' })
    expect(within(janela).getByText('Estado na saída: Bom')).toBeInTheDocument()
    expect(within(janela).getByLabelText('Data de devolução')).toHaveValue(hojeBrasilia())
    expect(within(janela).queryByLabelText('Justificativa')).not.toBeInTheDocument()
    await userEvent.selectOptions(within(janela).getByLabelText('Estado de conservação no retorno'), 'Regular')
    await userEvent.click(within(janela).getByLabelText('Solicitada pelo dono'))
    await userEvent.type(within(janela).getByLabelText('Justificativa'), 'vou viajar')
    await userEvent.click(within(janela).getByRole('button', { name: 'Registrar devolução' }))
    expect(await screen.findByText('Devolução de Dom Casmurro registrada.')).toBeInTheDocument()
    expect(pedidos.find(p => p.metodo === 'POST')!.corpo).toEqual({
      data_devolucao: hojeBrasilia(), estado_conservacao_retorno: 'Regular', solicitada_pelo_dono: true, justificativa: 'vou viajar',
    })
  })

  it('devolução sem estado mostra a mensagem da espec', async () => {
    await abrir({
      'GET /emprestimos/e1': { corpo: detalhe() },
      'POST /emprestimos/e1/devolucao': { status: 422, corpo: { detail: 'x', erros: ['Informe o estado de conservação no retorno'] } },
    })
    await userEvent.click(screen.getByRole('button', { name: 'Registrar devolução' }))
    const janela = screen.getByRole('dialog')
    await userEvent.click(within(janela).getByRole('button', { name: 'Registrar devolução' }))
    expect(await within(janela).findByText('Informe o estado de conservação no retorno')).toBeInTheDocument()
  })

  it('registra a não devolução, com a data limite preenchida (HU11, RN39)', async () => {
    const pedidos = await abrir({
      'GET /emprestimos/e1': { corpo: detalhe() },
      'POST /emprestimos/e1/nao-devolucao': { corpo: item({ situacao: 'Não devolvido', situacao_filtro: 'Encerrado' }) },
    })
    await userEvent.click(screen.getByRole('button', { name: 'Registrar perda/não devolução' }))
    const janela = screen.getByRole('dialog', { name: 'Registrar perda/não devolução — Dom Casmurro' })
    expect(within(janela).getByLabelText('Data em que o objeto deveria ter sido devolvido')).toHaveValue('2026-11-17')
    await userEvent.type(within(janela).getByLabelText('Motivo'), 'perdeu na mudança')
    await userEvent.click(within(janela).getByRole('button', { name: 'Registrar não devolução' }))
    expect(await screen.findByText('Dom Casmurro registrado como não devolvido.')).toBeInTheDocument()
    expect(pedidos.find(p => p.metodo === 'POST')!.corpo).toEqual({ data_prevista_devolucao: '2026-11-17', motivo: 'perdeu na mudança' })
  })

  it('salva a observação (RN21)', async () => {
    const pedidos = await abrir({
      'GET /emprestimos/e1': { corpo: detalhe() },
      'PATCH /emprestimos/e1': { corpo: item({ observacao: 'nova' }) },
    })
    await userEvent.type(screen.getByLabelText('Observação'), 'nova')
    await userEvent.click(screen.getByRole('button', { name: 'Salvar observação' }))
    expect(await screen.findByText('Observação salva.')).toBeInTheDocument()
    expect(pedidos.find(p => p.metodo === 'PATCH')!.corpo).toEqual({ observacao: 'nova' })
  })

  it('exclui depois da confirmação com o texto da RN60 e volta para a lista (HU17)', async () => {
    const pedidos = await abrir({
      'GET /emprestimos/e1': { corpo: detalhe() },
      'DELETE /emprestimos/e1': { status: 204 },
    })
    await userEvent.click(screen.getByRole('button', { name: 'Excluir empréstimo' }))
    const janela = screen.getByRole('dialog')
    expect(within(janela).getByText('Excluir o empréstimo de Dom Casmurro para Ana Souza? Ele sai do histórico e não pode ser recuperado.')).toBeInTheDocument()
    await userEvent.click(within(janela).getByRole('button', { name: 'Excluir' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'Empréstimos' })).toBeInTheDocument()
    expect(screen.getByText('Empréstimo excluído.')).toBeInTheDocument()
    expect(pedidos.some(p => p.metodo === 'DELETE')).toBe(true)
  })

  it('o aviso some ao sair da tela e não volta quando se retorna a ela', async () => {
    await abrir({
      'GET /emprestimos/e1': { corpo: detalhe() },
      'DELETE /emprestimos/e1': { status: 204 },
      'GET /painel': { corpo: { hoje: '2026-11-02', vencem_em_breve: { itens: [], mensagem: 'x' }, atrasados: { itens: [], mensagem: 'y' } } },
    })
    await userEvent.click(screen.getByRole('button', { name: 'Excluir empréstimo' }))
    await userEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Excluir' }))
    expect(await screen.findByText('Empréstimo excluído.')).toBeInTheDocument()
    const menu = screen.getByRole('navigation', { name: 'Principal' })
    await userEvent.click(within(menu).getByRole('link', { name: 'Início' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'Início' })).toBeInTheDocument()
    expect(screen.queryByText('Empréstimo excluído.')).not.toBeInTheDocument()
    await userEvent.click(within(menu).getByRole('link', { name: 'Empréstimos' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'Empréstimos' })).toBeInTheDocument()
    expect(screen.queryByText('Empréstimo excluído.')).not.toBeInTheDocument()
  })

  it('administrador: ações vão com ?conta= (RN72)', async () => {
    const pedidos = apiFalsa({
      'GET /contas': { corpo: [{ id: 'c-admin', email: 'admin@ex.com', username: 'admin', perfil: 'Administrador', ativa: true }] },
      'GET /emprestimos/e1': { corpo: detalhe() },
      'PATCH /emprestimos/e1': { corpo: item() },
    })
    montarLogado('/emprestimos/e1', CONTA_ADMIN)
    await screen.findByRole('heading', { level: 1, name: 'Dom Casmurro com Ana Souza' })
    await waitFor(() => expect(pedidos.some(p => p.caminho === '/emprestimos/e1' && p.query.get('conta') === 'c-admin')).toBe(true))
    await userEvent.click(screen.getByRole('button', { name: 'Salvar observação' }))
    await waitFor(() => expect(pedidos.find(p => p.metodo === 'PATCH')?.query.get('conta')).toBe('c-admin'))
  })
})

const webp = { imagem: 'webp' }
const foto = () => new File([new Uint8Array(10)], 'devolvido.jpg', { type: 'image/jpeg' })

describe('devolução informada por quem pegou emprestado e foto da devolução', () => {
  afterEach(() => limparFotos())

  it('faixa "Devolução informada por <username> em DD/MM/AAAA" com a data, o comentário e a foto', async () => {
    const pedidos = await abrir({
      'GET /emprestimos/e1': { corpo: detalhe(COM_AVISO) },
      'GET /emprestimos/e1/foto-aviso': webp,
    })
    const faixa = screen.getByRole('region', { name: 'Devolução informada por ana.souza em 01/12/2026' })
    expect(faixa).toHaveTextContent('Data da devolução: 30/11/2026')
    expect(faixa).toHaveTextContent('Deixei na portaria')
    expect(await within(faixa).findByRole('img', { name: 'Foto enviada por ana.souza' })).toBeInTheDocument()
    expect(within(faixa).getByRole('button', { name: 'Confirmar devolução' })).toBeInTheDocument()
    expect(within(faixa).getByRole('button', { name: 'Recusar aviso' })).toBeInTheDocument()
    expect(screen.getByText('Devolução informada', { selector: '.tag' })).toBeInTheDocument()
    expect(pedidos.map(p => p.caminho)).toContain('/emprestimos/e1/foto-aviso')
  })

  it('"Confirmar devolução" abre a devolução preenchida com a data informada e o estado de saída', async () => {
    const pedidos = await abrir({
      'GET /emprestimos/e1': { corpo: detalhe(COM_AVISO) },
      'GET /emprestimos/e1/foto-aviso': webp,
      'POST /emprestimos/e1/devolucao': { corpo: { ...DEVOLVIDO, id: 'e1', objeto: { id: 'o1', nome: 'Dom Casmurro' } } },
    })
    await userEvent.click(screen.getByRole('button', { name: 'Confirmar devolução' }))
    const janela = screen.getByRole('dialog', { name: 'Confirmar devolução — Dom Casmurro' })
    expect(within(janela).getByLabelText('Data de devolução')).toHaveValue('2026-11-30')
    expect(within(janela).getByLabelText('Estado de conservação no retorno')).toHaveValue('Bom')
    expect(within(janela).getByLabelText('Solicitada pelo dono')).not.toBeChecked()
    await userEvent.click(within(janela).getByRole('button', { name: 'Confirmar devolução' }))
    expect(await screen.findByText('Devolução de Dom Casmurro registrada.')).toBeInTheDocument()
    expect(pedidos.find(p => p.metodo === 'POST')!.corpo).toEqual({
      data_devolucao: '2026-11-30', estado_conservacao_retorno: 'Bom', solicitada_pelo_dono: false, justificativa: '',
    })
  })

  it('"Recusar aviso" pede confirmação e apaga o aviso', async () => {
    let atual = detalhe(COM_AVISO)
    const pedidos = await abrir({
      'GET /emprestimos/e1': () => ({ corpo: atual }),
      'GET /emprestimos/e1/foto-aviso': webp,
      'DELETE /emprestimos/e1/aviso-devolucao': () => { atual = detalhe(); return { status: 204 } },
    })
    await userEvent.click(screen.getByRole('button', { name: 'Recusar aviso' }))
    const janela = screen.getByRole('dialog', { name: 'Recusar aviso' })
    await userEvent.click(within(janela).getByRole('button', { name: 'Recusar aviso' }))
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Confirmar devolução' })).not.toBeInTheDocument())
    expect(pedidos.some(p => p.metodo === 'DELETE' && p.caminho === '/emprestimos/e1/aviso-devolucao')).toBe(true)
  })

  it('foto opcional no registro da devolução vai em multipart com os mesmos campos', async () => {
    const pedidos = await abrir({
      'GET /emprestimos/e1': { corpo: detalhe() },
      'POST /emprestimos/e1/devolucao': { corpo: { ...DEVOLVIDO, id: 'e1', objeto: { id: 'o1', nome: 'Dom Casmurro' } } },
    })
    await userEvent.click(screen.getByRole('button', { name: 'Registrar devolução' }))
    const janela = screen.getByRole('dialog', { name: 'Registrar devolução — Dom Casmurro' })
    await userEvent.selectOptions(within(janela).getByLabelText('Estado de conservação no retorno'), 'Regular')
    await userEvent.upload(within(janela).getByLabelText(/^Foto da devolução/), foto())
    await userEvent.click(within(janela).getByRole('button', { name: 'Registrar devolução' }))
    expect(await screen.findByText('Devolução de Dom Casmurro registrada.')).toBeInTheDocument()
    const envio = pedidos.find(p => p.metodo === 'POST')!.corpo as FormData
    expect(envio).toBeInstanceOf(FormData)
    expect((envio.get('foto') as File).name).toBe('devolvido.jpg')
    expect(envio.get('data_devolucao')).toBe(hojeBrasilia())
    expect(envio.get('estado_conservacao_retorno')).toBe('Regular')
    expect(envio.get('solicitada_pelo_dono')).toBe('false')
    expect(envio.get('justificativa')).toBe('')
  })

  it('devolvido com foto: a foto da devolução aparece ao lado da foto do objeto', async () => {
    await abrir({
      'GET /emprestimos/e3': { corpo: detalhe({ ...DEVOLVIDO, tem_foto_devolucao: true }) },
      'GET /emprestimos/e3/foto-devolucao': webp,
    }, '/emprestimos/e3')
    expect(await screen.findByRole('img', { name: 'Foto da devolução de Abbey Road' })).toBeInTheDocument()
    expect(screen.getByText('Foto do objeto')).toBeInTheDocument()
  })
})
