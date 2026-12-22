import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { COMUNIDADE_B, CONTA_DONO, apiFalsa, montarLogado } from '../../test/apiFalsa'
import { hojeBrasilia } from '../emprestimos/datas'
import { item } from '../emprestimos/exemplos'

const PEDIDO = {
  id: 'p1', situacao: 'Pendente', pedido_em: '2026-12-01T12:00:00Z', respondido_em: null,
  solicitante: { username: 'bia' }, dias: 1, recado: 'Preciso para uma prateleira',
  objeto: { id: 'o1', nome: 'Furadeira', categoria: 'Ferramentas', foto_atualizada_em: null, status: 'Disponível', volta_ate: null },
}
const PAINEL = {
  hoje: '2026-12-02',
  vencem_em_breve: { itens: [], mensagem: 'Nenhum empréstimo vence nos próximos dias' },
  atrasados: { itens: [], mensagem: 'Nenhum empréstimo atrasado' },
}

describe('Pedidos recebidos', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('Início mostra os pendentes; "Aprovar" abre "Aprovar e emprestar", que aprova, registra e recarrega', async () => {
    let aprovado = false
    const pedidos = apiFalsa({
      'GET /painel': { corpo: PAINEL },
      'GET /emprestimos': { corpo: { filtros: [], itens: [], mensagem: null } },
      'GET /pedidos/recebidos': () => ({ corpo: { itens: aprovado ? [] : [PEDIDO] } }),
      'GET /emprestimos/previa': { corpo: { data_limite: '2026-12-23', texto: 'Data limite: 23/12/2026 — falta 1 dia' } },
      'POST /pedidos/p1/aprovacao': () => { aprovado = true; return { corpo: { ...PEDIDO, situacao: 'Aprovado', emprestimo: { id: 'e9' }, contato_criado: true } } },
    })
    montarLogado('/')
    const secao = await screen.findByRole('region', { name: 'Pedidos para os seus objetos' })
    expect(secao).toHaveTextContent('Furadeira')
    expect(secao).toHaveTextContent('bia quer pegar por 1 dia')
    expect(secao).toHaveTextContent('“Preciso para uma prateleira”')
    expect(pedidos.find(p => p.caminho === '/pedidos/recebidos')!.query.get('situacao')).toBe('Pendente')
    await userEvent.click(screen.getByRole('button', { name: /Aprovar pedido de bia/ }))
    // Abrir a janela não aprova nada.
    expect(pedidos.some(p => p.caminho === '/pedidos/p1/aprovacao')).toBe(false)
    const janela = screen.getByRole('dialog', { name: 'Aprovar e emprestar — Furadeira' })
    expect(janela).toHaveTextContent('Para bia. O empréstimo começa hoje e entra nos seus empréstimos. Se ainda não estiver nos seus contatos, entra automaticamente, já ligado à conta — sem código de convite.')
    expect(within(janela).getByLabelText('Prazo em dias')).toHaveValue(1) // os dias do pedido
    expect(within(janela).queryByLabelText('Data do empréstimo')).not.toBeInTheDocument()
    expect(within(janela).queryByLabelText('Observação (opcional)')).not.toBeInTheDocument()
    expect(await within(janela).findByText('Data limite: 23/12/2026 — falta 1 dia')).toBeInTheDocument()
    expect(pedidos.find(p => p.caminho === '/emprestimos/previa')!.query.get('data_emprestimo')).toBe(hojeBrasilia())
    expect(within(janela).getByRole('button', { name: 'Voltar' })).toBeInTheDocument()
    const painelAntes = pedidos.filter(p => p.caminho === '/painel').length
    await userEvent.click(within(janela).getByRole('button', { name: 'Aprovar e emprestar' }))
    const aviso = await screen.findByRole('status')
    expect(aviso).toHaveTextContent('Pedido aprovado. Empréstimo registrado para bia.')
    expect(within(aviso).getByRole('link', { name: 'Ver empréstimo' })).toHaveAttribute('href', '/emprestimos/e9')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    const envio = pedidos.find(p => p.metodo === 'POST' && p.caminho === '/pedidos/p1/aprovacao')!
    expect(envio.corpo).toEqual({ prazo_dias: 1 })
    expect(pedidos.some(p => p.caminho === '/pedidos/p1/emprestimo')).toBe(false)
    await waitFor(() => expect(screen.queryByRole('region', { name: 'Pedidos para os seus objetos' })).not.toBeInTheDocument())
    await waitFor(() => expect(pedidos.filter(p => p.caminho === '/painel').length).toBeGreaterThan(painelAntes))
  })

  it('Início sem pedidos pendentes não mostra a seção; recusar chama /recusa', async () => {
    apiFalsa({
      'GET /painel': { corpo: PAINEL },
      'GET /emprestimos': { corpo: { filtros: [], itens: [], mensagem: null } },
      'GET /pedidos/recebidos': { corpo: { itens: [] } },
    })
    montarLogado('/')
    await screen.findByText('Empréstimos em aberto')
    expect(screen.queryByText('Pedidos para os seus objetos')).not.toBeInTheDocument()
  })

  it('detalhe do objeto lista os pedidos do objeto e recusa', async () => {
    const pedidos = apiFalsa({
      'GET /objetos/o1': { corpo: { id: 'o1', nome: 'Furadeira', categoria: 'Ferramentas', estado_conservacao: 'Bom', status: 'Disponível', status_texto: 'Disponível', atrasado: false } },
      'GET /objetos/o1/historico': { corpo: { objeto: { id: 'o1', nome: 'Furadeira' }, itens: [], mensagem: 'Nenhum empréstimo' } },
      'GET /pedidos/recebidos': { corpo: { itens: [PEDIDO, { ...PEDIDO, id: 'p2', situacao: 'Aprovado', solicitante: { username: 'caio' }, dias: null, recado: null }, { ...PEDIDO, id: 'p3', situacao: 'Recusado', solicitante: { username: 'duda' }, dias: 15, recado: null }] } },
      'POST /pedidos/p1/recusa': { corpo: { ...PEDIDO, situacao: 'Recusado' } },
    })
    montarLogado('/objetos/o1')
    const secao = await screen.findByRole('region', { name: 'Pedidos' })
    expect(pedidos.find(p => p.caminho === '/pedidos/recebidos')!.query.get('objeto')).toBe('o1')
    // pedido antigo (sem dias): como antes
    const caio = within(secao).getByText(/^caio quer pegar/)
    expect(caio).toHaveTextContent(/^caio quer pegar$/)
    expect(within(secao).getByText('duda quer pegar por 15 dias')).toBeInTheDocument()
    expect(secao.querySelectorAll('.recado-pedido')).toHaveLength(1)
    expect(screen.getAllByRole('button', { name: /Recusar pedido/ })).toHaveLength(1)
    await userEvent.click(screen.getByRole('button', { name: /Recusar pedido de bia/ }))
    expect(await screen.findByText('Pedido de bia recusado.')).toBeInTheDocument()
  })
})

describe('Pedido aprovado vira empréstimo', () => {
  afterEach(() => vi.unstubAllGlobals())

  const OBJETO = { id: 'o1', nome: 'Furadeira', categoria: 'Ferramentas', estado_conservacao: 'Bom', status: 'Disponível', status_texto: 'Disponível', atrasado: false }
  const HISTORICO = { objeto: { id: 'o1', nome: 'Furadeira' }, itens: [], mensagem: 'Nenhum empréstimo' }
  const APROVADO = { ...PEDIDO, id: 'p2', situacao: 'Aprovado', respondido_em: '2026-12-02T12:00:00Z', dias: 7, emprestimo: null }
  const PREVIA = { data_limite: '2026-12-29', texto: 'Data limite: 29/12/2026 — faltam 7 dias' }

  it('"Aprovar e emprestar": prazo alterado vai no corpo; recusa da API aparece na janela e o pedido continua pendente', async () => {
    const pedidos = apiFalsa({
      'GET /objetos/o1': { corpo: OBJETO },
      'GET /objetos/o1/historico': { corpo: HISTORICO },
      'GET /pedidos/recebidos': { corpo: { itens: [PEDIDO] } },
      'GET /emprestimos/previa': { corpo: PREVIA },
      'POST /pedidos/p1/aprovacao': { status: 422, corpo: { detail: 'Contato com empréstimo em atraso', erros: ['Contato com empréstimo em atraso'] } },
    })
    montarLogado('/objetos/o1')
    const secao = await screen.findByRole('region', { name: 'Pedidos' })
    await userEvent.click(within(secao).getByRole('button', { name: /Aprovar pedido de bia/ }))
    const janela = screen.getByRole('dialog', { name: 'Aprovar e emprestar — Furadeira' })
    await userEvent.clear(within(janela).getByLabelText('Prazo em dias'))
    await userEvent.type(within(janela).getByLabelText('Prazo em dias'), '10')
    await userEvent.click(within(janela).getByRole('button', { name: 'Aprovar e emprestar' }))
    expect(await within(janela).findByText('Contato com empréstimo em atraso')).toBeInTheDocument()
    expect(pedidos.find(p => p.caminho === '/pedidos/p1/aprovacao')!.corpo).toEqual({ prazo_dias: 10 })
    await userEvent.click(within(janela).getByRole('button', { name: 'Voltar' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(within(secao).getByRole('button', { name: /Aprovar pedido de bia/ })).toBeInTheDocument()
  })

  it('pedido antigo sem dias: prazo vazio vai sem prazo_dias, e a API responde', async () => {
    const pedidos = apiFalsa({
      'GET /objetos/o1': { corpo: OBJETO },
      'GET /objetos/o1/historico': { corpo: HISTORICO },
      'GET /pedidos/recebidos': { corpo: { itens: [{ ...PEDIDO, dias: null }] } },
      'POST /pedidos/p1/aprovacao': { status: 422, corpo: { detail: 'O prazo deve ser de pelo menos 1 dia', erros: ['O prazo deve ser de pelo menos 1 dia'] } },
    })
    montarLogado('/objetos/o1')
    await userEvent.click(await screen.findByRole('button', { name: /Aprovar pedido de bia/ }))
    const janela = screen.getByRole('dialog', { name: 'Aprovar e emprestar — Furadeira' })
    expect(within(janela).getByLabelText('Prazo em dias')).toHaveValue(null)
    await userEvent.click(within(janela).getByRole('button', { name: 'Aprovar e emprestar' }))
    expect(await within(janela).findByText('O prazo deve ser de pelo menos 1 dia')).toBeInTheDocument()
    expect(pedidos.find(p => p.caminho === '/pedidos/p1/aprovacao')!.corpo).toEqual({})
  })

  it('objeto fora de "Disponível": sem "Aprovar", com a nota; "Recusar" continua', async () => {
    apiFalsa({
      'GET /objetos/o1': { corpo: { ...OBJETO, status: 'Emprestado', status_texto: 'Emprestado — com Ana Souza até 17/11/2026' } },
      'GET /objetos/o1/historico': { corpo: HISTORICO },
      'GET /pedidos/recebidos': { corpo: { itens: [
        { ...PEDIDO, objeto: { ...PEDIDO.objeto, status: 'Emprestado', volta_ate: '2026-11-17' } },
        { ...PEDIDO, id: 'p4', solicitante: { username: 'caio' }, objeto: { ...PEDIDO.objeto, status: 'Extraviado' } },
      ] } },
      'POST /pedidos/p1/recusa': { corpo: { ...PEDIDO, situacao: 'Recusado' } },
    })
    montarLogado('/objetos/o1')
    const secao = await screen.findByRole('region', { name: 'Pedidos' })
    expect(within(secao).queryByRole('button', { name: /Aprovar pedido/ })).not.toBeInTheDocument()
    expect(within(secao).getAllByText('Dá para aprovar quando o objeto voltar.')).toHaveLength(2)
    expect(within(secao).getAllByRole('button', { name: /Recusar pedido/ })).toHaveLength(2)
    await userEvent.click(within(secao).getByRole('button', { name: /Recusar pedido de bia/ }))
    expect(await screen.findByText('Pedido de bia recusado.')).toBeInTheDocument()
  })

  it('detalhe do objeto: "Registrar empréstimo" no aprovado sem empréstimo, "Ver empréstimo" no que já tem; erros na janela', async () => {
    const pedidos = apiFalsa({
      'GET /objetos/o1': { corpo: OBJETO },
      'GET /objetos/o1/historico': { corpo: HISTORICO },
      'GET /pedidos/recebidos': { corpo: { itens: [APROVADO, { ...APROVADO, id: 'p3', solicitante: { username: 'caio' }, emprestimo: { id: 'e5' } }] } },
      'GET /emprestimos/previa': { corpo: PREVIA },
      'POST /pedidos/p2/emprestimo': { status: 422, corpo: { detail: 'Contato com empréstimo em atraso', erros: ['Contato com empréstimo em atraso', 'O objeto não está disponível'] } },
    })
    montarLogado('/objetos/o1')
    const secao = await screen.findByRole('region', { name: 'Pedidos' })
    expect(within(secao).getAllByRole('button', { name: /Registrar empréstimo/ })).toHaveLength(1)
    expect(within(secao).getByText('Empréstimo registrado')).toBeInTheDocument()
    expect(within(secao).getByRole('link', { name: 'Ver empréstimo de Furadeira para caio' })).toHaveAttribute('href', '/emprestimos/e5')

    await userEvent.click(within(secao).getByRole('button', { name: 'Registrar empréstimo de Furadeira para bia' }))
    const janela = screen.getByRole('dialog', { name: 'Registrar empréstimo — Furadeira' })
    expect(within(janela).getByLabelText('Prazo em dias')).toHaveValue(7)
    await userEvent.clear(within(janela).getByLabelText('Prazo em dias'))
    await userEvent.type(within(janela).getByLabelText('Prazo em dias'), '10')
    await userEvent.click(within(janela).getByRole('button', { name: 'Registrar empréstimo' }))
    expect(await within(janela).findByText('O objeto não está disponível')).toBeInTheDocument()
    expect(within(janela).getByText('Contato com empréstimo em atraso')).toBeInTheDocument()
    expect(pedidos.find(p => p.caminho === '/pedidos/p2/emprestimo')!.corpo).toMatchObject({ prazo_dias: 10 })
    await userEvent.click(within(janela).getByRole('button', { name: 'Voltar' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('sucesso no detalhe do objeto recarrega o objeto e o histórico', async () => {
    let registrado = false
    const pedidos = apiFalsa({
      'GET /objetos/o1': { corpo: OBJETO },
      'GET /objetos/o1/historico': { corpo: HISTORICO },
      'GET /pedidos/recebidos': () => ({ corpo: { itens: [{ ...APROVADO, emprestimo: registrado ? { id: 'e9' } : null }] } }),
      'GET /emprestimos/previa': { corpo: PREVIA },
      'POST /pedidos/p2/emprestimo': () => { registrado = true; return { status: 201, corpo: { emprestimo: item({ id: 'e9' }), contato_criado: false } } },
    })
    montarLogado('/objetos/o1')
    await userEvent.click(await screen.findByRole('button', { name: 'Registrar empréstimo de Furadeira para bia' }))
    await userEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Registrar empréstimo' }))
    expect(await screen.findByRole('link', { name: 'Ver empréstimo de Furadeira para bia' })).toHaveAttribute('href', '/emprestimos/e9')
    expect(pedidos.filter(p => p.caminho === '/objetos/o1').length).toBeGreaterThan(1)
    expect(pedidos.filter(p => p.caminho === '/objetos/o1/historico').length).toBeGreaterThan(1)
  })

  it('sem o módulo de empréstimos: sem "Registrar empréstimo" nem "Aprovar" (aprovar cria empréstimo); "Recusar" continua', async () => {
    const SEM_EMPRESTIMOS = { ...CONTA_DONO, comunidades: [COMUNIDADE_B] }
    apiFalsa({
      'GET /objetos/o1': { corpo: OBJETO },
      'GET /objetos/o1/historico': { corpo: HISTORICO },
      'GET /pedidos/recebidos': { corpo: { itens: [APROVADO, PEDIDO] } },
    })
    montarLogado('/objetos/o1', SEM_EMPRESTIMOS)
    const secao = await screen.findByRole('region', { name: 'Pedidos' })
    expect(within(secao).queryByRole('button', { name: /Registrar empréstimo/ })).not.toBeInTheDocument()
    expect(within(secao).queryByRole('button', { name: /Aprovar pedido de bia/ })).not.toBeInTheDocument()
    expect(within(secao).getByRole('button', { name: /Recusar pedido de bia/ })).toBeInTheDocument()
  })
})
