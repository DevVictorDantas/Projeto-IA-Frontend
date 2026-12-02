import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { lerComunidade } from '../api/cliente'
import {
  COMUNIDADE_CONVIDADO, COMUNIDADE_PESSOAL, CONTA_ADMIN, CONTA_DONO, CONTA_MEMBRO_2C, CONTA_PESSOAL, CONTA_SEM_COMUNIDADE,
  apiFalsa, montarLogado,
} from '../test/apiFalsa'

const BRISA = { id: 'cm-b', nome: 'Vila Brisa' }

async function pedir(texto = 'Bri', nome = 'Vila Brisa') {
  await userEvent.type(screen.getByRole('combobox', { name: 'Comunidade' }), texto)
  await userEvent.click(await screen.findByRole('option', { name: nome }))
  await userEvent.click(screen.getByRole('button', { name: 'Pedir participação' }))
}

describe('Minhas comunidades', () => {
  afterEach(() => { vi.unstubAllGlobals() })

  it('lista as aprovadas com o papel e as pendentes como "Aguardando aprovação"', async () => {
    apiFalsa({})
    montarLogado('/minhas-comunidades', { ...CONTA_MEMBRO_2C, pendentes: [{ id: 'cm-c', nome: 'Bairro Sol' }] })
    expect(await screen.findByRole('heading', { level: 1, name: 'Minhas comunidades' })).toBeInTheDocument()
    expect(within(screen.getByRole('listitem', { name: 'Residencial Aurora' })).getByText('Membro')).toBeInTheDocument()
    expect(screen.getByRole('listitem', { name: 'Vila Brisa' })).toBeInTheDocument()
    expect(within(screen.getByRole('listitem', { name: 'Bairro Sol' })).getByText('Aguardando aprovação')).toBeInTheDocument()
  })

  it('pede participação: 201 mostra o aviso e atualiza a conta (GET /auth/eu)', async () => {
    const pedidos = apiFalsa({
      'GET /comunidades/busca': { corpo: [BRISA] },
      'POST /participacoes': { status: 201, corpo: { comunidade: BRISA, situacao: 'Pendente' } },
      'GET /auth/eu': { corpo: { ...CONTA_DONO, pendentes: [BRISA] } },
    })
    montarLogado('/minhas-comunidades', CONTA_DONO)
    await pedir()
    expect(await screen.findByText('Pedido enviado. Aguarde a aprovação do administrador da comunidade Vila Brisa.')).toBeInTheDocument()
    expect(pedidos.find(p => p.metodo === 'POST')?.corpo).toEqual({ comunidade_id: 'cm-b' })
    expect(await within(await screen.findByRole('listitem', { name: 'Vila Brisa' })).findByText('Aguardando aprovação')).toBeInTheDocument()
  })

  it('200 Pendente e 200 Aprovada mostram a situação atual (a API não distingue 201 de 200 no corpo)', async () => {
    let situacao = 'Pendente'
    apiFalsa({
      'GET /comunidades/busca': { corpo: [BRISA] },
      'POST /participacoes': () => ({ corpo: { comunidade: BRISA, situacao } }),
      'GET /auth/eu': { corpo: CONTA_DONO },
    })
    montarLogado('/minhas-comunidades', CONTA_DONO)
    await pedir()
    expect(await screen.findByText('Pedido enviado. Aguarde a aprovação do administrador da comunidade Vila Brisa.')).toBeInTheDocument()
    situacao = 'Aprovada'
    await pedir('Bri')
    expect(await screen.findByText('Você já participa da comunidade Vila Brisa.')).toBeInTheDocument()
  })

  it('409 de participação suspensa mostra a mensagem da API', async () => {
    const msg = 'Sua participação nesta comunidade está suspensa. Fale com o administrador da comunidade'
    apiFalsa({
      'GET /comunidades/busca': { corpo: [BRISA] },
      'POST /participacoes': { status: 409, corpo: { detail: msg } },
    })
    montarLogado('/minhas-comunidades', CONTA_DONO)
    await pedir()
    expect(await screen.findByText(msg)).toBeInTheDocument()
  })

  it('sem escolher comunidade, mostra "Escolha a comunidade" da API', async () => {
    apiFalsa({ 'POST /participacoes': { status: 422, corpo: { detail: 'Escolha a comunidade', erros: ['Escolha a comunidade'] } } })
    montarLogado('/minhas-comunidades', CONTA_DONO)
    await userEvent.click(screen.getByRole('button', { name: 'Pedir participação' }))
    expect(await screen.findByText('Escolha a comunidade')).toBeInTheDocument()
  })

  it('havendo pendentes, atualiza a conta ao abrir: pendente aprovada vira comunidade', async () => {
    apiFalsa({ 'GET /auth/eu': { corpo: { ...CONTA_SEM_COMUNIDADE, comunidades: [{ ...BRISA, papel: 'Membro', modulos: ['objetos'] }], pendentes: [] } } })
    montarLogado('/minhas-comunidades', CONTA_SEM_COMUNIDADE)
    await waitFor(() => expect(within(screen.getByRole('listitem', { name: 'Vila Brisa' })).getByText('Membro')).toBeInTheDocument())
    expect(screen.queryByText('Aguardando aprovação')).not.toBeInTheDocument()
  })

  it('conta sem comunidades só vê esta tela, com a busca "Participar de uma comunidade"', async () => {
    apiFalsa({})
    montarLogado('/objetos', CONTA_SEM_COMUNIDADE)
    expect(await screen.findByRole('heading', { level: 1, name: 'Minhas comunidades' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Participar de uma comunidade' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Objetos' })).not.toBeInTheDocument()
    expect(screen.getByRole('listitem', { name: 'Vila Brisa' })).toBeInTheDocument()
  })

  it('administrador da plataforma sem comunidades: "/" vai para Comunidades e o texto é o da plataforma', async () => {
    apiFalsa({ 'GET /comunidades': { corpo: [] } })
    montarLogado('/', { ...CONTA_ADMIN, comunidades: [] })
    expect(await screen.findByRole('heading', { level: 1, name: 'Comunidades' })).toBeInTheDocument()
  })

  it('administrador da plataforma sem comunidades vê "Nenhuma comunidade cadastrada"', async () => {
    apiFalsa({})
    montarLogado('/minhas-comunidades', { ...CONTA_ADMIN, comunidades: [] })
    expect(await screen.findByText('Nenhuma comunidade cadastrada. Crie a primeira em Comunidades.')).toBeInTheDocument()
    expect(screen.queryByText(/Você ainda não participa/)).not.toBeInTheDocument()
  })

  it('busca sem resultado mostra "Nenhuma comunidade encontrada" em região de status', async () => {
    apiFalsa({ 'GET /comunidades/busca': { corpo: [] } })
    montarLogado('/minhas-comunidades', CONTA_DONO)
    await userEvent.type(screen.getByRole('combobox', { name: 'Comunidade' }), 'xyz')
    expect(await screen.findByText('Nenhuma comunidade encontrada')).toBeInTheDocument()
    expect(screen.getByText('Nenhuma comunidade encontrada').closest('[role="status"]')).not.toBeNull()
  })

  it('lista o uso pessoal e as comunidades de convidado com a explicação', async () => {
    apiFalsa({})
    montarLogado('/minhas-comunidades', { ...CONTA_DONO, comunidades: [COMUNIDADE_PESSOAL, ...CONTA_DONO.comunidades, COMUNIDADE_CONVIDADO] })
    expect(within(await screen.findByRole('listitem', { name: 'Uso pessoal' })).getByText('Só para os seus empréstimos')).toBeInTheDocument()
    expect(within(screen.getByRole('listitem', { name: 'Empréstimos de victor' })).getByText('Convidado — só Peguei emprestado')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Criar meu uso pessoal' })).not.toBeInTheDocument()
  })

  it('"Criar meu uso pessoal": POST /uso-pessoal, recarrega a sessão, escolhe a comunidade e vai para o início', async () => {
    const pedidos = apiFalsa({
      'POST /uso-pessoal': { status: 201, corpo: { comunidade: { id: 'cm-p', nome: 'Uso pessoal' } } },
      'GET /auth/eu': { corpo: { ...CONTA_DONO, comunidades: [COMUNIDADE_PESSOAL, ...CONTA_DONO.comunidades] } },
      'GET /painel': { corpo: { hoje: '', vencem_em_breve: { itens: [], mensagem: '' }, atrasados: { itens: [], mensagem: '' }, cadastros_pendentes: 0 } },
    })
    montarLogado('/minhas-comunidades', CONTA_DONO)
    await userEvent.click(screen.getByRole('button', { name: 'Criar meu uso pessoal' }))
    await waitFor(() => expect(lerComunidade()).toBe('cm-p'))
    expect(pedidos.find(p => p.caminho === '/uso-pessoal')?.cabecalhos.has('X-Comunidade')).toBe(false)
    await waitFor(() => expect(screen.getByRole('link', { name: 'Início' })).toHaveAttribute('aria-current', 'page'))
  })

  it('conta sem nenhuma entrada: "Usar só para os meus empréstimos" cria o uso pessoal e entra', async () => {
    apiFalsa({
      'POST /uso-pessoal': { status: 201, corpo: { comunidade: { id: 'cm-p', nome: 'Uso pessoal' } } },
      'GET /auth/eu': { corpo: { ...CONTA_PESSOAL, id: 'c-sem', pendentes: [] } },
      'GET /painel': { corpo: { hoje: '', vencem_em_breve: { itens: [], mensagem: '' }, atrasados: { itens: [], mensagem: '' }, cadastros_pendentes: 0 } },
    })
    montarLogado('/minhas-comunidades', { ...CONTA_SEM_COMUNIDADE, pendentes: [] })
    await userEvent.click(screen.getByRole('button', { name: 'Usar só para os meus empréstimos' }))
    await waitFor(() => expect(lerComunidade()).toBe('cm-p'))
    expect(await screen.findByRole('link', { name: 'Início' })).toBeInTheDocument()
  })

  it('"Tenho um código" vincula, escolhe a comunidade devolvida e abre "Peguei emprestado"', async () => {
    apiFalsa({
      'POST /convites/usar': { corpo: { comunidade: { id: 'cm-v', nome: 'Empréstimos de victor' }, dono: { username: 'victor' } } },
      'GET /auth/eu': { corpo: { ...CONTA_SEM_COMUNIDADE, pendentes: [], comunidades: [COMUNIDADE_CONVIDADO] } },
      'GET /peguei-emprestado': { corpo: { em_aberto: { itens: [], mensagem: '' }, historico: { itens: [], mensagem: '' } } },
    })
    montarLogado('/minhas-comunidades', { ...CONTA_SEM_COMUNIDADE, pendentes: [] })
    await userEvent.click(screen.getByRole('button', { name: 'Tenho um código' }))
    const janela = screen.getByRole('dialog', { name: 'Tenho um código' })
    await userEvent.type(within(janela).getByLabelText(/^Código do convite/), 'k7pm-29qx')
    await userEvent.click(within(janela).getByRole('button', { name: 'Confirmar' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'Peguei emprestado' })).toBeInTheDocument()
    expect(lerComunidade()).toBe('cm-v')
  })
})
