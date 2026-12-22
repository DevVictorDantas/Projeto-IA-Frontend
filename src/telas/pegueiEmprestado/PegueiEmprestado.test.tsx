// Área "Peguei emprestado": o que a conta pegou emprestado de um ou mais donos (só leitura).
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { CONTA_ADMIN, CONTA_CONVIDADO, PARTICIPACOES_ADMIN, CONTA_DONO, apiFalsa, montarLogado, type Pedido } from '../../test/apiFalsa'
import { lerComunidade } from '../../api/cliente'
import { limparFotos } from '../../util/fotos'
import { DEVOLVIDO, SEM_LIGACAO, lista, pegado } from './exemplos'

describe('Peguei emprestado — lista', () => {
  beforeEach(() => limparFotos())
  afterEach(() => vi.unstubAllGlobals())

  it('"Em aberto" em cartões com o dono e "Histórico" em lista', async () => {
    apiFalsa({ 'GET /peguei-emprestado': { corpo: lista() } })
    montarLogado('/peguei-emprestado', CONTA_DONO)
    const abertos = await screen.findByRole('region', { name: 'Em aberto' })
    const cartao = within(abertos).getByRole('link', { name: /Furadeira/ })
    expect(cartao).toHaveAttribute('href', '/peguei-emprestado/p1')
    expect(cartao).toHaveTextContent('de victor')
    expect(cartao).toHaveTextContent('05/12/2026 — faltam 4 dias')
    expect(within(cartao).getByText('Vigente')).toBeInTheDocument()

    const historico = screen.getByRole('region', { name: 'Histórico' })
    const catan = within(historico).getByRole('row', { name: /Catan/ })
    expect(catan).toHaveTextContent('carla')
    expect(catan).toHaveTextContent('15/10/2026 — devolvido em 16/10/2026, com atraso de 1 dia')
    expect(within(catan).getByText('Devolvido')).toBeInTheDocument()
    expect(within(catan).getByRole('link', { name: 'Catan' })).toHaveAttribute('href', '/peguei-emprestado/p2')
  })

  it('empréstimo com devolução informada mostra a tag no cartão', async () => {
    const aviso = { data_devolucao: '2026-12-01', comentario: null, informado_em: '2026-12-01T10:00:00-03:00' }
    apiFalsa({ 'GET /peguei-emprestado': { corpo: lista({ em_aberto: { itens: [pegado({ aviso_devolucao: aviso, pode_informar_devolucao: false })], mensagem: null } }) } })
    montarLogado('/peguei-emprestado', CONTA_DONO)
    const cartao = within(await screen.findByRole('region', { name: 'Em aberto' })).getByRole('link', { name: /Furadeira/ })
    expect(within(cartao).getByText('Devolução informada')).toBeInTheDocument()
  })

  it('sem ligação: a mensagem e o botão "Tenho um código", sem as seções', async () => {
    apiFalsa({ 'GET /peguei-emprestado': { corpo: SEM_LIGACAO } })
    montarLogado('/peguei-emprestado', CONTA_DONO)
    expect(await screen.findByText('Você ainda não tem empréstimos ligados à sua conta. Peça ao dono o código do convite.')).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: 'Tenho um código' }).length).toBeGreaterThan(0)
    expect(screen.queryByRole('region', { name: 'Em aberto' })).not.toBeInTheDocument()
  })

  it('com ligação e sem empréstimos: as mensagens de cada seção', async () => {
    apiFalsa({ 'GET /peguei-emprestado': { corpo: { ...SEM_LIGACAO, ligacoes: 1, mensagem_sem_ligacao: null } } })
    montarLogado('/peguei-emprestado', CONTA_DONO)
    expect(await screen.findByText('Nenhum empréstimo em aberto')).toBeInTheDocument()
    expect(screen.getByText('Nenhum empréstimo encerrado')).toBeInTheDocument()
  })

  it('"Tenho um código" liga a conta e avisa de qual dono', async () => {
    let ligado = false
    const pedidos = apiFalsa({
      'GET /peguei-emprestado': () => ({ corpo: ligado ? lista() : SEM_LIGACAO }),
      'POST /convites/usar': () => { ligado = true; return { corpo: { comunidade: { id: 'cm-a', nome: 'Residencial Aurora' }, dono: { username: 'victor' } } } },
      'GET /auth/eu': { corpo: CONTA_DONO },
    })
    montarLogado('/peguei-emprestado', CONTA_DONO)
    await screen.findByText(SEM_LIGACAO.mensagem_sem_ligacao!)
    await userEvent.click(screen.getAllByRole('button', { name: 'Tenho um código' })[0])
    const janela = screen.getByRole('dialog', { name: 'Tenho um código' })
    await userEvent.type(within(janela).getByLabelText(/^Código do convite/), 'k7pm-29qx')
    await userEvent.click(within(janela).getByRole('button', { name: 'Confirmar' }))
    expect(await screen.findByText('Agora você vê o que pegou emprestado de victor.')).toBeInTheDocument()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(pedidos.find(p => p.metodo === 'POST')?.corpo).toEqual({ codigo: 'k7pm-29qx' })
    expect(await screen.findByRole('region', { name: 'Em aberto' })).toBeInTheDocument()
  })

  it('"Tenho um código" não manda a comunidade atual (vale em qualquer uma)', async () => {
    const pedidos = apiFalsa({
      'GET /peguei-emprestado': { corpo: SEM_LIGACAO },
      'POST /convites/usar': { corpo: { comunidade: { id: 'cm-a', nome: 'Residencial Aurora' }, dono: { username: 'victor' } } },
      'GET /auth/eu': { corpo: CONTA_DONO },
    })
    montarLogado('/peguei-emprestado', CONTA_DONO)
    await screen.findByText(SEM_LIGACAO.mensagem_sem_ligacao!)
    await userEvent.click(screen.getAllByRole('button', { name: 'Tenho um código' })[0])
    const janela = screen.getByRole('dialog', { name: 'Tenho um código' })
    expect(within(janela).queryByText(/só vale na comunidade/)).not.toBeInTheDocument()
    await userEvent.type(within(janela).getByLabelText(/^Código do convite/), 'k7pm-29qx')
    await userEvent.click(within(janela).getByRole('button', { name: 'Confirmar' }))
    await screen.findByText('Agora você vê o que pegou emprestado de victor.')
    expect(pedidos.find(p => p.metodo === 'POST')?.cabecalhos.has('X-Comunidade')).toBe(false)
  })

  it('o código de outra comunidade recarrega a sessão e troca para ela', async () => {
    const OUTRA = { id: 'cm-v', nome: 'Empréstimos de victor', papel: 'Convidado', modulos: ['peguei_emprestado'], pessoal: true, convidado: true }
    const pedidos = apiFalsa({
      'GET /peguei-emprestado': { corpo: SEM_LIGACAO },
      'POST /convites/usar': { corpo: { comunidade: { id: 'cm-v', nome: 'Empréstimos de victor' }, dono: { username: 'victor' } } },
      'GET /auth/eu': { corpo: { ...CONTA_DONO, comunidades: [...CONTA_DONO.comunidades, OUTRA] } },
    })
    montarLogado('/peguei-emprestado', CONTA_DONO)
    await screen.findByText(SEM_LIGACAO.mensagem_sem_ligacao!)
    await userEvent.click(screen.getAllByRole('button', { name: 'Tenho um código' })[0])
    await userEvent.type(within(screen.getByRole('dialog')).getByLabelText(/^Código do convite/), 'k7pm-29qx')
    await userEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Confirmar' }))
    await screen.findByText('Agora você vê o que pegou emprestado de victor.')
    await vi.waitFor(() => expect(lerComunidade()).toBe('cm-v'))
    // a lista é pedida de novo, já na comunidade nova
    await vi.waitFor(() => expect(pedidos.filter(p => p.caminho === '/peguei-emprestado').at(-1)?.cabecalhos.get('X-Comunidade')).toBe('cm-v'))
  })

  it('código inválido: a mensagem aparece na janela', async () => {
    apiFalsa({
      'GET /peguei-emprestado': { corpo: SEM_LIGACAO },
      'POST /convites/usar': { status: 422, corpo: { detail: 'Código de convite inválido ou expirado', erros: ['Código de convite inválido ou expirado'] } },
    })
    montarLogado('/peguei-emprestado', CONTA_DONO)
    await screen.findByText(SEM_LIGACAO.mensagem_sem_ligacao!)
    await userEvent.click(screen.getAllByRole('button', { name: 'Tenho um código' })[0])
    const janela = screen.getByRole('dialog', { name: 'Tenho um código' })
    await userEvent.type(within(janela).getByLabelText(/^Código do convite/), 'AAAA-BBBB')
    await userEvent.click(within(janela).getByRole('button', { name: 'Confirmar' }))
    expect(await within(janela).findByText('Código de convite inválido ou expirado')).toBeInTheDocument()
  })

  it('a área não tem mais "Quero emprestar meus objetos"', async () => {
    apiFalsa({ 'GET /peguei-emprestado': { corpo: lista() } })
    montarLogado('/peguei-emprestado', CONTA_DONO)
    await screen.findByRole('region', { name: 'Em aberto' })
    expect(screen.queryByRole('button', { name: 'Quero emprestar meus objetos' })).not.toBeInTheDocument()
  })

  it('administrador vê a área da conta escolhida (?conta=)', async () => {
    const pedidos = apiFalsa({
      'GET /participacoes': { corpo: PARTICIPACOES_ADMIN },
      'GET /peguei-emprestado': { corpo: lista() },
    })
    montarLogado('/peguei-emprestado', CONTA_ADMIN)
    await screen.findByRole('region', { name: 'Em aberto' })
    await waitFor(() => {
      expect(pedidos.filter((p: Pedido) => p.caminho === '/peguei-emprestado').at(-1)?.query.get('conta')).toBe('c-admin')
    })
  })
})

const webp = { imagem: 'webp' }
const foto = (nome = 'foto.jpg', tipo = 'image/jpeg') => new File([new Uint8Array(10)], nome, { type: tipo })

describe('Peguei emprestado — detalhe e devolução informada', () => {
  beforeEach(() => limparFotos())
  afterEach(() => vi.unstubAllGlobals())

  it('mostra o dono, os dados do empréstimo e a observação do objeto', async () => {
    apiFalsa({
      'GET /peguei-emprestado/p1': { corpo: pegado({ renovacoes: [{ texto: '25/11/2026: +5 (30/11/2026 → 05/12/2026)' }] }) },
    })
    montarLogado('/peguei-emprestado/p1', CONTA_DONO)
    expect(await screen.findByRole('heading', { level: 1, name: 'Furadeira' })).toBeInTheDocument()
    const dados = document.querySelector('dl.dados') as HTMLElement
    expect(dados).toHaveTextContent('Donovictor')
    expect(within(dados).getByRole('link', { name: 'victor@exemplo.com' })).toHaveAttribute('href', 'mailto:victor@exemplo.com')
    expect(dados).toHaveTextContent('Data do empréstimo20/11/2026')
    expect(dados).toHaveTextContent('Data limite05/12/2026 — faltam 4 dias')
    expect(dados).toHaveTextContent('Estado na saídaBom')
    expect(dados).toHaveTextContent('ObservaçãoUsar só na reforma')
    expect(dados).toHaveTextContent('Observação do objetoBivolt, com maleta')
    expect(dados).toHaveTextContent('25/11/2026: +5 (30/11/2026 → 05/12/2026)')
    expect(screen.getByRole('button', { name: 'Informar devolução' })).toBeInTheDocument()
  })

  it('encerrado: dados da devolução, foto do objeto e foto da devolução, sem "Informar devolução"', async () => {
    const pedidos = apiFalsa({
      'GET /peguei-emprestado/p2': { corpo: { ...DEVOLVIDO, objeto: { ...DEVOLVIDO.objeto, foto_atualizada_em: 'v1' } } },
      'GET /peguei-emprestado/p2/foto': webp,
      'GET /peguei-emprestado/p2/foto-devolucao': webp,
    })
    montarLogado('/peguei-emprestado/p2', CONTA_DONO)
    expect(await screen.findByRole('img', { name: 'Foto de Catan' })).toBeInTheDocument()
    expect(await screen.findByRole('img', { name: 'Foto da devolução de Catan' })).toBeInTheDocument()
    const dados = document.querySelector('dl.dados') as HTMLElement
    expect(dados).toHaveTextContent('Data de devolução16/10/2026')
    expect(dados).toHaveTextContent('Estado no retornoBom')
    expect(dados).toHaveTextContent('Devolvido com atraso de 1 dia')
    expect(screen.queryByRole('button', { name: 'Informar devolução' })).not.toBeInTheDocument()
    expect(pedidos.map(p => p.caminho)).toContain('/peguei-emprestado/p2/foto-devolucao')
  })

  it('empréstimo de outra pessoa (404) mostra a mensagem', async () => {
    apiFalsa({ 'GET /peguei-emprestado/p9': { status: 404, corpo: { detail: 'Empréstimo não encontrado' } } })
    montarLogado('/peguei-emprestado/p9', CONTA_DONO)
    expect(await screen.findByText('Empréstimo não encontrado')).toBeInTheDocument()
  })

  it('"Informar devolução" sem foto: "Anexe uma foto do objeto" e nada é enviado', async () => {
    const pedidos = apiFalsa({ 'GET /peguei-emprestado/p1': { corpo: pegado() } })
    montarLogado('/peguei-emprestado/p1', CONTA_DONO)
    await userEvent.click(await screen.findByRole('button', { name: 'Informar devolução' }))
    const janela = screen.getByRole('dialog', { name: 'Informar devolução — Furadeira' })
    await userEvent.click(within(janela).getByRole('button', { name: 'Informar devolução' }))
    expect(await within(janela).findByText('Anexe uma foto do objeto')).toBeInTheDocument()
    expect(pedidos.filter(p => p.metodo === 'POST')).toHaveLength(0)
  })

  it('"Informar devolução" envia foto, data e comentário em multipart; depois fica aguardando o dono', async () => {
    let item = pegado()
    const pedidos = apiFalsa({
      'GET /peguei-emprestado/p1': () => ({ corpo: item }),
      'GET /peguei-emprestado/p1/foto-aviso': webp,
      'POST /peguei-emprestado/p1/devolucao': () => {
        item = pegado({
          aviso_devolucao: { data_devolucao: '2026-11-30', comentario: 'Deixei na portaria', informado_em: '2026-12-01T09:00:00-03:00' },
          pode_informar_devolucao: false,
        })
        return { corpo: item }
      },
    })
    montarLogado('/peguei-emprestado/p1', CONTA_DONO)
    await userEvent.click(await screen.findByRole('button', { name: 'Informar devolução' }))
    const janela = screen.getByRole('dialog', { name: 'Informar devolução — Furadeira' })
    await userEvent.upload(within(janela).getByLabelText(/^Foto do objeto/), foto())
    const data = within(janela).getByLabelText('Data da devolução')
    await userEvent.clear(data)
    await userEvent.type(data, '2026-11-30')
    await userEvent.type(within(janela).getByLabelText('Comentário (opcional)'), 'Deixei na portaria')
    await userEvent.click(within(janela).getByRole('button', { name: 'Informar devolução' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    const envio = pedidos.find(p => p.metodo === 'POST')!.corpo as FormData
    expect(envio).toBeInstanceOf(FormData)
    expect((envio.get('foto') as File).name).toBe('foto.jpg')
    expect(envio.get('data_devolucao')).toBe('2026-11-30')
    expect(envio.get('comentario')).toBe('Deixei na portaria')
    expect(await screen.findByText('Devolução informada em 01/12/2026 — aguardando o dono')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Informar devolução' })).not.toBeInTheDocument()
    expect(screen.getByText('Deixei na portaria')).toBeInTheDocument()
  })

  it('foto de outro tipo é recusada na tela', async () => {
    const pedidos = apiFalsa({ 'GET /peguei-emprestado/p1': { corpo: pegado() } })
    montarLogado('/peguei-emprestado/p1', CONTA_DONO)
    await userEvent.click(await screen.findByRole('button', { name: 'Informar devolução' }))
    const janela = screen.getByRole('dialog', { name: 'Informar devolução — Furadeira' })
    await userEvent.upload(within(janela).getByLabelText(/^Foto do objeto/), foto('foto.gif', 'image/gif'), { applyAccept: false })
    await userEvent.click(within(janela).getByRole('button', { name: 'Informar devolução' }))
    expect(await within(janela).findByText('A foto deve ser uma imagem JPEG, PNG ou WebP')).toBeInTheDocument()
    expect(pedidos.filter(p => p.metodo === 'POST')).toHaveLength(0)
  })

  it('aviso recusado pelo dono: mostra a mensagem e deixa informar de novo', async () => {
    apiFalsa({ 'GET /peguei-emprestado/p1': { corpo: pegado({ aviso_recusado_em: '2026-12-04T14:00:00-03:00', aviso_recusado_informado_em: '2026-12-02T09:00:00-03:00' }) } })
    montarLogado('/peguei-emprestado/p1', CONTA_DONO)
    expect(await screen.findByText('O dono não confirmou a devolução informada em 02/12/2026')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Informar devolução' })).toBeInTheDocument()
  })
})

describe('Peguei emprestado — ajuda (avaliação de usabilidade de 22/12)', () => {
  beforeEach(() => limparFotos())
  afterEach(() => { vi.unstubAllGlobals(); localStorage.clear() })

  it('legenda das situações, sem a parte de Cancelado', async () => {
    apiFalsa({ 'GET /peguei-emprestado': { corpo: lista() } })
    montarLogado('/peguei-emprestado', CONTA_DONO)
    await screen.findByRole('region', { name: 'Em aberto' })
    const legenda = document.querySelector('.legenda-situacoes')!
    expect(legenda).toHaveTextContent('Em aberto = Vigente ou Atrasado. Encerrado = Devolvido ou Não devolvido.')
    expect(legenda).not.toHaveTextContent('Cancelado')
  })

  it('membro não vê o "Como funciona"', async () => {
    apiFalsa({ 'GET /peguei-emprestado': { corpo: lista() } })
    montarLogado('/peguei-emprestado', CONTA_DONO)
    await screen.findByRole('region', { name: 'Em aberto' })
    expect(screen.queryByRole('region', { name: 'Como funciona' })).not.toBeInTheDocument()
  })

  it('convidado vê o "Como funciona"; "Ocultar" fica guardado por conta e comunidade', async () => {
    apiFalsa({ 'GET /peguei-emprestado': { corpo: lista() } })
    const { unmount } = montarLogado('/peguei-emprestado', CONTA_CONVIDADO)
    const cartao = await screen.findByRole('region', { name: 'Como funciona' })
    expect(cartao).toHaveTextContent('Aqui aparece o que você pegou emprestado de quem te convidou.')
    expect(cartao).toHaveTextContent('"Informar devolução"')
    expect(cartao).toHaveTextContent('"Tenho um código"')
    await userEvent.click(within(cartao).getByRole('button', { name: 'Ocultar' }))
    expect(screen.queryByRole('region', { name: 'Como funciona' })).not.toBeInTheDocument()
    expect(localStorage.getItem('empresta-ai:como-funciona-oculto:c-conv:cm-v')).toBe('1')
    unmount()
    montarLogado('/peguei-emprestado', CONTA_CONVIDADO)
    await screen.findByRole('region', { name: 'Em aberto' })
    expect(screen.queryByRole('region', { name: 'Como funciona' })).not.toBeInTheDocument()
  })
})
