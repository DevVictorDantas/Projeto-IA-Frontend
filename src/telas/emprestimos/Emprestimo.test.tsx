import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { CONTA_ADMIN, PARTICIPACOES_ADMIN, apiFalsa, montarLogado, type Rotas } from '../../test/apiFalsa'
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
    // linha do tempo ao lado dos dados, com a barra dos dias enquanto está em aberto
    const tempo = screen.getByRole('region', { name: 'Linha do tempo' })
    expect(within(tempo).getByRole('progressbar', { name: 'Dias do prazo' })).toBeInTheDocument()
    expect(within(tempo).getByText('Renovado (+7 dias)')).toBeInTheDocument()
  })

  it('contato ligado a conta com nome completo: mostra o nome completo e "cadastrado como" (RN142)', async () => {
    await abrir({
      'GET /emprestimos/e1': {
        corpo: detalhe({ contato: { id: 'k1', nome: 'Aninha', nome_cadastrado: 'Ana Souza', nome_completo: 'Ana Fulana de Tal' } }),
      },
    })
    const ficha = screen.getByRole('region', { name: 'Dados do empréstimo' })
    expect(within(ficha).getByText('Aninha')).toHaveClass('pessoa-nome')
    expect(within(ficha).getByText('Ana Fulana de Tal')).toBeInTheDocument()
    expect(within(ficha).getByText('cadastrado como Ana Souza')).toBeInTheDocument()
  })

  it('contato sem nome completo: só o nome', async () => {
    await abrir({ 'GET /emprestimos/e1': { corpo: detalhe({ contato: { id: 'k1', nome: 'Ana Souza', nome_cadastrado: 'Ana Souza', nome_completo: null } }) } })
    const ficha = screen.getByRole('region', { name: 'Dados do empréstimo' })
    expect(within(ficha).queryByText(/cadastrado como/)).not.toBeInTheDocument()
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

  it('devolvido: sem ações no topo, cancelar só no link discreto, observação só para leitura e dados da devolução', async () => {
    await abrir({ 'GET /emprestimos/e3': { corpo: { ...DEVOLVIDO, observacao: 'ok', renovacoes: [] } } }, '/emprestimos/e3')
    expect(screen.queryByRole('button', { name: 'Registrar devolução' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /não devolução/ })).not.toBeInTheDocument()
    expect(document.querySelector('.acoes-emprestimo')).toBeNull()
    const discreto = screen.getByText(/Registrou por engano\?/)
    expect(within(discreto).getByRole('button', { name: 'Cancelar empréstimo' })).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: 'Cancelar empréstimo' })).toHaveLength(1)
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

  it('cancela depois da confirmação, recarrega o detalhe e mostra o aviso', async () => {
    const cancelado = detalhe({
      situacao: 'Cancelado', situacao_filtro: 'Cancelado', cancelado_em: '2026-11-05T15:00:00-03:00', texto_prazo: null,
      acoes: { renovar: false, registrar_devolucao: false, registrar_nao_devolucao: false, editar_observacao: false, cancelar: false },
    })
    let cancelou = false
    const pedidos = await abrir({
      'GET /emprestimos/e1': () => ({ corpo: cancelou ? cancelado : detalhe() }),
      'POST /emprestimos/e1/cancelamento': () => { cancelou = true; return { corpo: cancelado } },
    })
    await userEvent.click(screen.getByRole('button', { name: 'Cancelar empréstimo' }))
    const janela = screen.getByRole('dialog')
    expect(within(janela).getByText(detalhe().confirmacao_cancelamento)).toBeInTheDocument()
    await userEvent.click(within(janela).getByRole('button', { name: 'Cancelar empréstimo' }))
    expect(await screen.findByText('Empréstimo cancelado.')).toBeInTheDocument()
    expect(await screen.findByText('Cancelado em')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: /Dom Casmurro/ })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Cancelar empréstimo' })).not.toBeInTheDocument()
    expect(pedidos.some(p => p.metodo === 'POST' && p.caminho.includes('/cancelamento'))).toBe(true)
    expect(pedidos.some(p => p.metodo === 'DELETE')).toBe(false)
  })

  it('devolvido: o link discreto abre a mesma confirmação e cancela', async () => {
    const pedidos = await abrir({
      'GET /emprestimos/e3': { corpo: { ...DEVOLVIDO, renovacoes: [] } },
      'POST /emprestimos/e3/cancelamento': { corpo: { ...DEVOLVIDO, situacao: 'Cancelado' } },
    }, '/emprestimos/e3')
    await userEvent.click(screen.getByRole('button', { name: 'Cancelar empréstimo' }))
    const janela = screen.getByRole('dialog')
    await userEvent.click(within(janela).getByRole('button', { name: 'Cancelar empréstimo' }))
    expect(await screen.findByText('Empréstimo cancelado.')).toBeInTheDocument()
    expect(pedidos.some(p => p.metodo === 'POST' && p.caminho.includes('/e3/cancelamento'))).toBe(true)
  })

  it('não devolvido: mantém o botão de cancelar nas ações, sem o link discreto', async () => {
    const naoDevolvido = { ...DEVOLVIDO, situacao: 'Não devolvido', renovacoes: [] }
    await abrir({ 'GET /emprestimos/e3': { corpo: naoDevolvido } }, '/emprestimos/e3')
    const acoes = document.querySelector('.acoes-emprestimo') as HTMLElement
    expect(within(acoes).getByRole('button', { name: 'Cancelar empréstimo' })).toBeInTheDocument()
    expect(screen.queryByText(/Registrou por engano/)).not.toBeInTheDocument()
  })

  it('sem acoes.cancelar não mostra o botão', async () => {
    await abrir({ 'GET /emprestimos/e1': { corpo: detalhe({ acoes: { ...detalhe().acoes, cancelar: false } }) } })
    expect(screen.queryByRole('button', { name: 'Cancelar empréstimo' })).not.toBeInTheDocument()
  })

  it('administrador: ações vão com ?conta= (RN72)', async () => {
    const pedidos = apiFalsa({
      'GET /participacoes': { corpo: PARTICIPACOES_ADMIN },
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

const CONTATO_K1 = {
  id: 'k1', conta_id: 'c-dono', nome: 'Ana Souza', telefone: null, email: null, observacao: null,
  emprestimos_em_aberto: 1, emprestimos_em_aberto_texto: '1 empréstimo em aberto', emprestimos_encerrados: 0,
  tem_atraso: false, aviso_exclusao: '', usa_o_sistema: false, conta_ligada: null,
  convite: null as { codigo: string; expira_em: string } | null,
}

describe('convite a partir do empréstimo (D71)', () => {
  it('contato sem conta ligada: "Gerar código de convite" gera o código e abre a janela do convite', async () => {
    const pedidos = await abrir({
      'GET /emprestimos/e1': { corpo: detalhe() },
      'GET /contatos/k1': { corpo: CONTATO_K1 },
      'POST /contatos/k1/convite': { corpo: { codigo: 'ABCD-1234', expira_em: '2026-11-22T12:00:00Z', texto: '' } },
    })
    expect(await screen.findByText(/Quer que Ana Souza acompanhe este empréstimo pelo Empresta Aí\?/)).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Gerar código de convite' }))
    const janela = await screen.findByRole('dialog', { name: 'Convite para Ana Souza' })
    expect(within(janela).getByText('ABCD-1234')).toBeInTheDocument()
    expect(pedidos.filter(p => p.metodo === 'POST' && p.caminho === '/contatos/k1/convite')).toHaveLength(1)
  })

  it('com convite vigente, só mostra o código (sem gerar outro)', async () => {
    const pedidos = await abrir({
      'GET /emprestimos/e1': { corpo: detalhe() },
      'GET /contatos/k1': { corpo: { ...CONTATO_K1, convite: { codigo: 'WXYZ-9876', expira_em: '2026-11-22T12:00:00Z' } } },
    })
    await userEvent.click(await screen.findByRole('button', { name: 'Gerar código de convite' }))
    expect(within(await screen.findByRole('dialog')).getByText('WXYZ-9876')).toBeInTheDocument()
    expect(pedidos.some(p => p.metodo === 'POST')).toBe(false)
  })

  it('contato com conta ligada: frase de acompanhamento, sem botão', async () => {
    await abrir({
      'GET /emprestimos/e1': { corpo: detalhe() },
      'GET /contatos/k1': { corpo: { ...CONTATO_K1, usa_o_sistema: true } },
    })
    expect(await screen.findByText('Ana Souza acompanha este empréstimo pelo Empresta Aí.')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Gerar código de convite' })).not.toBeInTheDocument()
  })

  it('o link de voltar leva a "Emprestei"', async () => {
    await abrir({ 'GET /emprestimos/e1': { corpo: detalhe() } })
    expect(screen.getByRole('button', { name: 'Emprestei' })).toBeInTheDocument()
  })
})

describe('frases de ajuda nas janelas (D71)', () => {
  it.each([
    ['Renovar', 'Use para combinar uma nova data limite com o contato.'],
    ['Registrar devolução', 'Use quando o objeto voltou para você.'],
    ['Registrar perda/não devolução', 'Use quando o objeto não vai voltar (perdido, quebrado, não devolvido). O empréstimo fica encerrado no histórico.'],
    ['Cancelar empréstimo', 'Use quando o empréstimo foi registrado por engano ou não aconteceu. Ele continua no histórico do objeto, marcado como cancelado.'],
  ])('"%s" mostra a frase no topo', async (botao, frase) => {
    await abrir({ 'GET /emprestimos/e1': { corpo: detalhe() } })
    await userEvent.click(screen.getByRole('button', { name: botao }))
    expect(within(screen.getByRole('dialog')).getByText(frase)).toHaveClass('ajuda-modal')
  })
})

describe('avisos pelo WhatsApp do empréstimo (RN150)', () => {
  it('lista os avisos com para quem foi, sem telefone, e usa ?conta= do administrador', async () => {
    const pedidos = apiFalsa({
      'GET /participacoes': { corpo: PARTICIPACOES_ADMIN },
      'GET /emprestimos/e1': { corpo: detalhe() },
      'GET /emprestimos/e1/avisos-whatsapp': {
        corpo: {
          itens: [
            { id: 2, evento: 'lembrete_prazo', papel: 'quem_pegou', texto: 'Lembrete: Dom Casmurro vence em 2 dias (17/11/2026).\nResponda MENU para ver as opções.', situacao: 'Enviada', criada_em: '2026-11-15T12:00:00Z', enviada_em: '2026-11-15T12:00:05Z', erro: null },
            { id: 1, evento: 'emprestimo_registrado', papel: 'dono', texto: 'Empréstimo registrado: Dom Casmurro', situacao: 'Pendente', criada_em: '2026-11-02T13:00:00Z', enviada_em: null, erro: null },
          ],
        },
      },
    })
    montarLogado('/emprestimos/e1', CONTA_ADMIN)
    const titulo = await screen.findByRole('heading', { level: 2, name: 'Avisos pelo WhatsApp' })
    const cartao = titulo.closest('section')!
    const itens = within(cartao).getAllByRole('listitem')
    expect(itens[0]).toHaveTextContent('15/11/2026 às 09:00 · Para: Quem pegou')
    expect(within(itens[0]).getByText('Lembrete: Dom Casmurro vence em 2 dias (17/11/2026).')).toBeInTheDocument()
    expect(within(itens[0]).getByText('Enviada')).toBeInTheDocument()
    expect(itens[1]).toHaveTextContent('Para: Você')
    expect(within(itens[1]).getByText('Aguardando')).toBeInTheDocument()
    const pedido = pedidos.find(p => p.caminho === '/emprestimos/e1/avisos-whatsapp')!
    expect(pedido.query.get('conta')).toBe('c-admin')
  })

  it('sem avisos (ou rota indisponível), o cartão não aparece', async () => {
    await abrir({ 'GET /emprestimos/e1': { corpo: detalhe() }, 'GET /emprestimos/e1/avisos-whatsapp': { corpo: { itens: [] } } })
    await screen.findByRole('heading', { name: 'Renovações' })
    expect(screen.queryByRole('heading', { name: 'Avisos pelo WhatsApp' })).not.toBeInTheDocument()
  })
})

