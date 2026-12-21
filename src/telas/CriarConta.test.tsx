import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Rotas } from '../Rotas'
import { CONTA_CONVIDADO, CONTA_PESSOAL } from '../test/apiFalsa'
import { SessaoProvider } from '../sessao/SessaoProvider'

function json(status: number, corpo: unknown) {
  return new Response(JSON.stringify(corpo), { status, headers: { 'Content-Type': 'application/json' } })
}

function montar(caminho = '/criar-conta') {
  render(
    <SessaoProvider>
      <MemoryRouter initialEntries={[caminho]}>
        <Rotas />
      </MemoryRouter>
    </SessaoProvider>,
  )
}

async function escolherModo(nome: RegExp | string = /Quero entrar numa comunidade/) {
  await userEvent.click(screen.getByRole('radio', { name: nome }))
}

async function escolherComunidade(texto = 'Aur', nome = 'Residencial Aurora') {
  await userEvent.type(screen.getByRole('combobox', { name: 'Comunidade' }), texto)
  await userEvent.click(await screen.findByRole('option', { name: nome }))
}

type Dados = { email: string; username: string; senha: string; confirmacao: string; nomeCompleto?: string; apelido?: string; cpf?: string }

async function preencherCampos(dados: Dados) {
  await userEvent.type(screen.getByLabelText('E-mail'), dados.email)
  await userEvent.type(screen.getByLabelText(/^Nome de usuário/), dados.username)
  if (dados.nomeCompleto) await userEvent.type(screen.getByLabelText('Nome completo'), dados.nomeCompleto)
  if (dados.apelido) await userEvent.type(screen.getByLabelText(/^Apelido/), dados.apelido)
  if (dados.cpf) await userEvent.type(screen.getByLabelText(/^CPF/), dados.cpf)
  await userEvent.type(screen.getByLabelText(/^Senha/), dados.senha)
  await userEvent.type(screen.getByLabelText('Confirme a senha'), dados.confirmacao)
}

async function preencher(dados: Dados, comunidade = true) {
  await escolherModo()
  if (comunidade) await escolherComunidade()
  await preencherCampos(dados)
  await userEvent.click(screen.getByRole('button', { name: 'Criar conta' }))
}

const ANA: Dados = { email: 'ana@exemplo.com', username: 'ana', senha: 'senha-da-ana', confirmacao: 'senha-da-ana', nomeCompleto: 'Ana Fulana de Tal' }
/** Dados pessoais enviados quando só o nome completo é preenchido (RN141). */
const PESSOAIS = { nome_completo: 'Ana Fulana de Tal', apelido: '', cpf: '' }

const AURORA = { id: 'cm-a', nome: 'Residencial Aurora' }

function rotaBusca(url: string) {
  return url.includes('/comunidades/busca')
}

describe('criar conta (HU01, RN77)', () => {
  const fetchFalso = vi.fn<typeof fetch>()
  beforeEach(() => {
    vi.stubGlobal('fetch', fetchFalso)
    fetchFalso.mockImplementation(async (entrada) => {
      if (rotaBusca(String(entrada))) return json(200, [AURORA])
      return json(201, { id: '1', email: 'ana@exemplo.com', username: 'ana', comunidade: AURORA })
    })
  })
  afterEach(() => {
    fetchFalso.mockReset()
    vi.unstubAllGlobals()
  })

  const chamadas = (filtro: (u: string) => boolean) => fetchFalso.mock.calls.filter(([u]) => filtro(String(u)))

  it('a tela de entrar leva para "Criar conta" e volta', async () => {
    montar('/entrar')
    await userEvent.click(screen.getByRole('link', { name: 'Criar conta' }))
    expect(screen.getByRole('heading', { name: 'Criar conta' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('link', { name: 'Entrar' }))
    expect(screen.getByRole('heading', { name: 'Entrar' })).toBeInTheDocument()
  })

  it('uso pessoal vem primeiro e já marcado; convite e comunidade logo abaixo, como opções secundárias', () => {
    montar()
    const grupo = screen.getByRole('group', { name: 'Como você quer usar?' })
    const radios = within(grupo).getAllByRole('radio')
    expect(radios).toHaveLength(3)
    expect(radios[0]).toHaveAccessibleName(/Quero controlar meus empréstimos/)
    expect(radios[0]).toBeChecked()
    expect(radios[1]).toHaveAccessibleName(/Recebi um código de convite/)
    expect(radios[2]).toHaveAccessibleName(/Quero entrar numa comunidade/)
    expect(radios[1].closest('label')).toHaveClass('secundaria')
    expect(radios[2].closest('label')).toHaveClass('secundaria')
    expect(screen.getByText('Só você usa. Não precisa entrar em nenhuma comunidade.')).toBeInTheDocument()
    // Com o modo pessoal já escolhido, os campos aparecem de imediato (sem código nem comunidade).
    expect(screen.getByLabelText('E-mail')).toBeInTheDocument()
    expect(screen.queryByLabelText(/^Código do convite/)).not.toBeInTheDocument()
    expect(screen.queryByRole('combobox', { name: 'Comunidade' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Criar conta' })).toBeInTheDocument()
  })

  it('cada modo mostra os seus campos: código do convite só no convite, busca só na comunidade', async () => {
    montar()
    await escolherModo(/Quero controlar/)
    expect(screen.getByLabelText('E-mail')).toBeInTheDocument()
    expect(screen.queryByLabelText(/^Código do convite/)).not.toBeInTheDocument()
    expect(screen.queryByRole('combobox', { name: 'Comunidade' })).not.toBeInTheDocument()
    await escolherModo(/Recebi um código/)
    expect(screen.getByLabelText(/^Código do convite/)).toBeInTheDocument()
    await escolherModo(/Quero entrar numa comunidade/)
    expect(screen.getByRole('combobox', { name: 'Comunidade' })).toBeInTheDocument()
  })

  it('uso pessoal: envia modo "pessoal" sem comunidade, entra direto e abre o início', async () => {
    fetchFalso.mockImplementation(async (entrada) => {
      const url = String(entrada)
      if (url.endsWith('/auth/criar-conta')) return json(201, { id: '1', email: 'ana@exemplo.com', username: 'ana', modo: 'pessoal', comunidade: { id: 'cm-p', nome: 'Uso pessoal' } })
      if (url.endsWith('/auth/entrar')) return json(200, { access_token: 't', token_type: 'bearer', expira_em: new Date(Date.now() + 60_000).toISOString(), conta: CONTA_PESSOAL })
      return json(200, {})
    })
    montar()
    // Já vem marcado: basta preencher.
    await preencherCampos(ANA)
    await userEvent.click(screen.getByRole('button', { name: 'Criar conta' }))
    await waitFor(() => expect(chamadas(u => u.endsWith('/auth/entrar'))).toHaveLength(1))
    expect(JSON.parse(String(chamadas(u => u.endsWith('/auth/criar-conta'))[0][1]?.body))).toEqual({
      email: 'ana@exemplo.com', username: 'ana', ...PESSOAIS, senha: 'senha-da-ana', confirmacao_senha: 'senha-da-ana', modo: 'pessoal',
    })
    expect(JSON.parse(String(chamadas(u => u.endsWith('/auth/entrar'))[0][1]?.body))).toEqual({ login: 'ana', senha: 'senha-da-ana' })
    expect(await screen.findByRole('link', { name: 'Início' })).toBeInTheDocument()
  })

  it('convite: envia o código, entra direto e abre "Peguei emprestado" na comunidade do convite', async () => {
    fetchFalso.mockImplementation(async (entrada) => {
      const url = String(entrada)
      if (url.endsWith('/auth/criar-conta')) return json(201, { id: 'c-conv', email: 'ana@exemplo.com', username: 'ana', modo: 'convite', comunidade: { id: 'cm-v', nome: 'Empréstimos de victor' }, dono: { username: 'victor' } })
      if (url.endsWith('/auth/entrar')) return json(200, { access_token: 't', token_type: 'bearer', expira_em: new Date(Date.now() + 60_000).toISOString(), conta: CONTA_CONVIDADO })
      return json(200, { em_aberto: { itens: [], mensagem: '' }, historico: { itens: [], mensagem: '' } })
    })
    montar()
    await escolherModo(/Recebi um código/)
    await preencherCampos(ANA)
    await userEvent.type(screen.getByLabelText(/^Código do convite/), 'k7pm-29qx')
    await userEvent.click(screen.getByRole('button', { name: 'Criar conta' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'Peguei emprestado' })).toBeInTheDocument()
    expect(JSON.parse(String(chamadas(u => u.endsWith('/auth/criar-conta'))[0][1]?.body))).toEqual({
      email: 'ana@exemplo.com', username: 'ana', ...PESSOAIS, senha: 'senha-da-ana', confirmacao_senha: 'senha-da-ana', modo: 'convite', codigo_convite: 'k7pm-29qx',
    })
  })

  it('convite com código inválido mostra a mensagem junto com os outros erros e não entra', async () => {
    fetchFalso.mockImplementation(async () => json(422, { detail: 'Código de convite inválido ou expirado', erros: ['Código de convite inválido ou expirado'] }))
    montar()
    await escolherModo(/Recebi um código/)
    await preencherCampos(ANA)
    await userEvent.click(screen.getByRole('button', { name: 'Criar conta' }))
    expect(await screen.findByText('Código de convite inválido ou expirado')).toBeInTheDocument()
    expect(chamadas(u => u.endsWith('/auth/entrar'))).toHaveLength(0)
  })

  it('o campo Comunidade só busca com 3 letras (após trim)', async () => {
    montar()
    await escolherModo()
    const campo = screen.getByRole('combobox', { name: 'Comunidade' })
    await userEvent.type(campo, 'Au')
    await userEvent.type(campo, ' ')
    expect(chamadas(rotaBusca)).toHaveLength(0)
    await userEvent.clear(campo)
    await userEvent.type(campo, 'Aur')
    expect(await screen.findByRole('option', { name: 'Residencial Aurora' })).toBeInTheDocument()
    expect(String(chamadas(rotaBusca)[0][0])).toMatch(/\/comunidades\/busca\?q=Aur$/)
  })

  it('mostra até 10 opções', async () => {
    fetchFalso.mockImplementation(async () =>
      json(200, Array.from({ length: 12 }, (_, i) => ({ id: `c${i}`, nome: `Comunidade ${i}` }))))
    montar()
    await escolherModo()
    await userEvent.type(screen.getByRole('combobox', { name: 'Comunidade' }), 'Com')
    await screen.findAllByRole('option')
    expect(screen.getAllByRole('option')).toHaveLength(10)
  })

  it('dá para escolher a comunidade só com o teclado', async () => {
    montar()
    await escolherModo()
    await userEvent.type(screen.getByRole('combobox', { name: 'Comunidade' }), 'Aur')
    await screen.findByRole('option', { name: 'Residencial Aurora' })
    await userEvent.keyboard('{ArrowDown}{Enter}')
    expect(screen.getByRole('combobox', { name: 'Comunidade' })).toHaveValue('Residencial Aurora')
    expect(screen.queryByRole('option')).not.toBeInTheDocument()
  })

  it('o envio leva comunidade_id e volta para entrar com a mensagem', async () => {
    montar()
    await preencher(ANA)
    expect(await screen.findByRole('heading', { name: 'Entrar' })).toBeInTheDocument()
    expect(screen.getByText('Cadastro enviado. Aguarde a aprovação do administrador da comunidade Residencial Aurora.')).toBeInTheDocument()
    const [url, init] = chamadas(u => u.endsWith('/auth/criar-conta'))[0]
    expect(String(url)).toMatch(/\/auth\/criar-conta$/)
    expect(JSON.parse(String(init?.body))).toEqual({
      email: 'ana@exemplo.com', username: 'ana', ...PESSOAIS, senha: 'senha-da-ana', confirmacao_senha: 'senha-da-ana', modo: 'comunidade', comunidade_id: 'cm-a',
    })
  })

  it('sem escolher a comunidade, a mensagem da API aparece com as outras', async () => {
    fetchFalso.mockImplementation(async () => json(422, {
      detail: 'E-mail inválido', erros: ['E-mail inválido', 'Escolha a comunidade'],
    }))
    montar()
    await preencher({ ...ANA, email: 'ana' }, false)
    expect(await screen.findByText('Escolha a comunidade')).toBeInTheDocument()
    expect(screen.getByText('E-mail inválido')).toBeInTheDocument()
    const corpo = JSON.parse(String(fetchFalso.mock.calls[0][1]?.body))
    expect(corpo.comunidade_id).toBe('')
  })

  it('mudar o texto depois de escolher descarta a escolha', async () => {
    fetchFalso.mockImplementation(async (entrada) =>
      rotaBusca(String(entrada)) ? json(200, [AURORA]) : json(422, { detail: 'Escolha a comunidade', erros: ['Escolha a comunidade'] }))
    montar()
    await escolherModo()
    await escolherComunidade()
    await userEvent.type(screen.getByRole('combobox', { name: 'Comunidade' }), 'x')
    await userEvent.type(screen.getByLabelText('E-mail'), 'a@b.com')
    await userEvent.click(screen.getByRole('button', { name: 'Criar conta' }))
    await waitFor(() => expect(chamadas(u => u.endsWith('/auth/criar-conta'))).toHaveLength(1))
    expect(JSON.parse(String(chamadas(u => u.endsWith('/auth/criar-conta'))[0][1]?.body)).comunidade_id).toBe('')
  })

  it('muitas tentativas (429) mostra a mensagem da API', async () => {
    fetchFalso.mockImplementation(async (entrada) =>
      rotaBusca(String(entrada)) ? json(200, [AURORA]) : json(429, { detail: 'Muitas tentativas. Tente novamente mais tarde' }))
    montar()
    await preencher(ANA)
    expect(await screen.findByText('Muitas tentativas. Tente novamente mais tarde')).toBeInTheDocument()
  })

  it('nos 3 modos, nome completo, apelido e CPF vêm logo depois do nome de usuário, com as dicas', async () => {
    montar()
    for (const modo of [/Quero controlar/, /Recebi um código/, /Quero entrar numa comunidade/]) {
      await escolherModo(modo)
      const campos = screen.getAllByRole('textbox').map(c => c.getAttribute('name'))
      const i = campos.indexOf('username')
      expect(campos.slice(i, i + 4)).toEqual(['username', 'nome_completo', 'apelido', 'cpf'])
    }
    expect(screen.getByText('Como você quer ser chamado. Sem apelido, usamos o primeiro nome.')).toBeInTheDocument()
    expect(screen.getByText('Opcional. Só você vê.')).toBeInTheDocument()
  })

  it('envia apelido e CPF como digitados (RN141, RN143)', async () => {
    montar()
    await preencher({ ...ANA, apelido: ' Aninha ', cpf: '123.456.789-09' })
    await screen.findByRole('heading', { name: 'Entrar' })
    expect(JSON.parse(String(chamadas(u => u.endsWith('/auth/criar-conta'))[0][1]?.body))).toMatchObject({
      nome_completo: 'Ana Fulana de Tal', apelido: 'Aninha', cpf: '123.456.789-09',
    })
  })

  it('erros de nome completo, apelido e CPF aparecem juntos, como a API manda', async () => {
    fetchFalso.mockImplementation(async (entrada) =>
      rotaBusca(String(entrada)) ? json(200, [AURORA]) : json(422, {
        detail: 'Informe o nome completo',
        erros: ['Informe o nome completo', 'O apelido deve ter até 30 caracteres', 'CPF inválido'],
      }))
    montar()
    await preencher({ ...ANA, nomeCompleto: undefined })
    expect(await screen.findByText('Informe o nome completo')).toBeInTheDocument()
    expect(screen.getByText('O apelido deve ter até 30 caracteres')).toBeInTheDocument()
    expect(screen.getByText('CPF inválido')).toBeInTheDocument()
  })

  it('CPF já usado (409) aparece junto com os outros', async () => {
    fetchFalso.mockImplementation(async (entrada) =>
      rotaBusca(String(entrada)) ? json(200, [AURORA]) : json(409, {
        detail: 'Já existe uma conta com este e-mail',
        erros: ['Já existe uma conta com este e-mail', 'Este CPF já está em uso por outra conta'],
      }))
    montar()
    await preencher({ ...ANA, cpf: '12345678909' })
    expect(await screen.findByText('Este CPF já está em uso por outra conta')).toBeInTheDocument()
    expect(screen.getByText('Já existe uma conta com este e-mail')).toBeInTheDocument()
  })

  it('nome de usuário já usado', async () => {
    fetchFalso.mockImplementation(async (entrada) =>
      rotaBusca(String(entrada)) ? json(200, [AURORA]) : json(409, {
        detail: 'Já existe uma conta com este nome de usuário', erros: ['Já existe uma conta com este nome de usuário'],
      }))
    montar()
    await preencher({ ...ANA, username: 'Victor' })
    expect(await screen.findByText('Já existe uma conta com este nome de usuário')).toBeInTheDocument()
  })
})
