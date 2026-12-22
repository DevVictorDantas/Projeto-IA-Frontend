import { act, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { guardarComunidade } from '../api/cliente'
import {
  COMUNIDADE_A, COMUNIDADE_B, COMUNIDADE_CONVIDADO, COMUNIDADE_PESSOAL, CONTA_ADMIN, CONTA_CONVIDADO, CONTA_PESSOAL, CONTA_DONO, CONTA_MEMBRO_2C, CONTA_SEM_COMUNIDADE, PARTICIPACOES_ADMIN,
  apiFalsa, montarLogado,
} from '../test/apiFalsa'

const PARTICIPACOES = {
  pendentes: [],
  membros: [
    ...PARTICIPACOES_ADMIN.membros,
    { id: 'p-victor', conta_id: 'c-victor', username: 'victor', email: 'victor@exemplo.com', papel: 'Membro', situacao: 'Aprovada', pedido_em: '2026-11-02T10:00:00Z' },
    { id: 'p-velha', conta_id: 'c-velha', username: 'velha', email: 'velha@exemplo.com', papel: 'Membro', situacao: 'Suspensa', pedido_em: '2026-11-03T10:00:00Z' },
  ],
}

describe('conta de trabalho do administrador (RN72)', () => {
  afterEach(() => { vi.unstubAllGlobals() })

  it('começa na própria conta e lista só os membros aprovados da comunidade', async () => {
    apiFalsa({ 'GET /participacoes': { corpo: PARTICIPACOES } })
    montarLogado('/configuracoes', CONTA_ADMIN)
    const seletor = await screen.findByLabelText('Trabalhando na conta')
    expect(await screen.findByRole('option', { name: 'admin@ex.com (minha conta)' })).toBeInTheDocument()
    expect(seletor).toHaveValue('c-admin')
    expect(screen.queryByRole('option', { name: /velha/ })).not.toBeInTheDocument()
  })

  it('a escolha fica guardada durante a sessão', async () => {
    apiFalsa({ 'GET /participacoes': { corpo: PARTICIPACOES } })
    montarLogado('/configuracoes', CONTA_ADMIN)
    await screen.findByRole('option', { name: 'victor@exemplo.com' })
    await userEvent.selectOptions(screen.getByLabelText('Trabalhando na conta'), 'c-victor')
    expect(screen.getByLabelText('Trabalhando na conta')).toHaveValue('c-victor')
    expect(sessionStorage.getItem('emprestaAi.contaTrabalho')).toBe('c-victor')
  })

  it('o membro não vê o seletor nem pede a lista de participações', async () => {
    const pedidos = apiFalsa({})
    montarLogado('/configuracoes')
    expect(screen.queryByLabelText('Trabalhando na conta')).not.toBeInTheDocument()
    expect(pedidos.some(p => p.caminho === '/participacoes')).toBe(false)
  })
})

describe('seletor de comunidade', () => {
  afterEach(() => { vi.unstubAllGlobals() })

  it('aparece com 2 comunidades e não com 1', () => {
    apiFalsa({})
    montarLogado('/configuracoes', CONTA_MEMBRO_2C)
    expect(screen.getByLabelText('Comunidade')).toHaveValue('cm-a')
    expect(screen.getByRole('option', { name: 'Vila Brisa' })).toBeInTheDocument()
  })

  it('não aparece com 1 comunidade', () => {
    apiFalsa({})
    montarLogado('/configuracoes', CONTA_DONO)
    expect(screen.queryByLabelText('Comunidade')).not.toBeInTheDocument()
  })

  it('aparece para a plataforma mesmo com 1 comunidade', async () => {
    apiFalsa({ 'GET /participacoes': { corpo: PARTICIPACOES } })
    montarLogado('/configuracoes', CONTA_ADMIN)
    expect(screen.getByLabelText('Comunidade')).toBeInTheDocument()
  })

  it('trocar guarda a comunidade, apaga a conta de trabalho, volta ao início e o pedido seguinte leva X-Comunidade', async () => {
    const pedidos = apiFalsa({
      'GET /participacoes': { corpo: PARTICIPACOES },
      'GET /painel': { corpo: { hoje: '2026-12-01', vencem_em_breve: { itens: [], mensagem: 'Nenhum' }, atrasados: { itens: [], mensagem: 'Nenhum' } } },
      'GET /emprestimos': { corpo: { filtros: [], itens: [], mensagem: 'Nenhum' } },
    })
    montarLogado('/emprestimos', { ...CONTA_ADMIN, comunidades: [{ ...COMUNIDADE_A, papel: 'Administrador' }, { ...COMUNIDADE_B, papel: 'Administrador' }] })
    await screen.findByRole('option', { name: 'victor@exemplo.com' })
    await userEvent.selectOptions(screen.getByLabelText('Trabalhando na conta'), 'c-victor')
    expect(sessionStorage.getItem('emprestaAi.contaTrabalho')).toBe('c-victor')
    await userEvent.selectOptions(screen.getByLabelText('Comunidade'), 'cm-b')
    expect(sessionStorage.getItem('emprestaAi.comunidade')).toBe('cm-b')
    expect(sessionStorage.getItem('emprestaAi.contaTrabalho')).toBeNull()
    expect(await screen.findByRole('heading', { level: 1, name: 'Início' })).toBeInTheDocument()
    await waitFor(() => expect(pedidos.filter(p => p.caminho === '/painel' && p.cabecalhos.get('X-Comunidade') === 'cm-b')).not.toHaveLength(0))
    const doPainel = pedidos.filter(p => p.caminho === '/painel').at(-1)!
    expect(doPainel.query.get('conta')).not.toBe('c-victor')
  })

  it('trocar guarda a última comunidade usada da conta (RN102)', async () => {
    apiFalsa({})
    localStorage.removeItem('emprestaAi.ultimaComunidade.c-dois')
    montarLogado('/configuracoes', CONTA_MEMBRO_2C)
    await userEvent.selectOptions(screen.getByLabelText('Comunidade'), 'cm-b')
    expect(localStorage.getItem('emprestaAi.ultimaComunidade.c-dois')).toBe('cm-b')
  })

  it('a comunidade mudando por outro caminho zera a conta de trabalho e recarrega /participacoes da nova comunidade', async () => {
    const pedidos = apiFalsa({ 'GET /participacoes': { corpo: PARTICIPACOES } })
    const conta = { ...CONTA_ADMIN, comunidades: [{ ...COMUNIDADE_A, papel: 'Administrador' as const }, { ...COMUNIDADE_B, papel: 'Administrador' as const }] }
    montarLogado('/configuracoes', conta)
    await screen.findByRole('option', { name: 'victor@exemplo.com' })
    await userEvent.selectOptions(screen.getByLabelText('Trabalhando na conta'), 'c-victor')
    expect(sessionStorage.getItem('emprestaAi.contaTrabalho')).toBe('c-victor')
    act(() => { guardarComunidade('cm-b') })
    await waitFor(() => expect(sessionStorage.getItem('emprestaAi.contaTrabalho')).toBeNull())
    await waitFor(() => expect(pedidos.some(p => p.caminho === '/participacoes' && p.query.get('c') === 'cm-b')).toBe(true))
  })

  it('o menu segue os módulos da comunidade escolhida', async () => {
    apiFalsa({})
    montarLogado('/configuracoes', CONTA_MEMBRO_2C)
    expect(nomesDoMenu()).toContain('Emprestei')
    await userEvent.selectOptions(screen.getByLabelText('Comunidade'), 'cm-b')
    expect(nomesDoMenu()).toEqual(['Meus objetos', 'Explorar comunidade', 'Contatos', 'Minhas comunidades', 'Sobre'])
  })
})

const PEGUEI_VAZIO = {
  em_aberto: { itens: [], mensagem: 'Nenhum empréstimo em aberto' },
  historico: { itens: [], mensagem: 'Nenhum empréstimo encerrado' },
  ligacoes: 0,
  mensagem_sem_ligacao: 'Você ainda não tem empréstimos ligados à sua conta. Peça ao dono o código do convite.',
}
const nomesDoMenu = () =>
  within(screen.getByRole('navigation', { name: 'Principal' })).getAllByRole('link').map(l => l.textContent)

describe('menu pelos módulos da comunidade e pelo papel', () => {
  afterEach(() => { vi.unstubAllGlobals() })

  it('membro vê o menu de hoje mais "Minhas comunidades", sem Membros, Comunidades nem Contas', () => {
    apiFalsa({})
    montarLogado('/configuracoes', CONTA_DONO)
    expect(nomesDoMenu()).toEqual(['Início', 'Meus objetos', 'Explorar comunidade', 'Contatos', 'Emprestei', 'Configurações', 'Peguei emprestado', 'Minhas comunidades', 'Sobre'])
  })

  it('módulo sem permissão de consultar some do menu', () => {
    apiFalsa({})
    montarLogado('/configuracoes', { ...CONTA_DONO, comunidades: [{ ...COMUNIDADE_A, modulos: ['objetos', 'pontos_facultativos'] }] })
    expect(nomesDoMenu()).toEqual(['Meus objetos', 'Explorar comunidade', 'Configurações', 'Minhas comunidades', 'Sobre'])
  })

  it('administrador da comunidade vê "Membros", mas não "Comunidades" nem "Contas"', async () => {
    apiFalsa({ 'GET /participacoes': { corpo: PARTICIPACOES } })
    montarLogado('/configuracoes', { ...CONTA_DONO, comunidades: [{ ...COMUNIDADE_A, papel: 'Administrador' }] })
    expect(nomesDoMenu()).toContain('Membros')
    expect(nomesDoMenu()).not.toContain('Comunidades')
    expect(nomesDoMenu()).not.toContain('Contas')
    await screen.findByLabelText('Trabalhando na conta')
  })

  it('administrador da plataforma vê "Membros", "Comunidades" e "Contas"', async () => {
    apiFalsa({ 'GET /participacoes': { corpo: PARTICIPACOES } })
    montarLogado('/configuracoes', CONTA_ADMIN)
    expect(nomesDoMenu()).toEqual(expect.arrayContaining(['Membros', 'Comunidades', 'Contas', 'Minhas comunidades']))
    await screen.findByLabelText('Trabalhando na conta')
  })

  it('início de quem não consulta empréstimos vai para "Peguei emprestado"', async () => {
    apiFalsa({ 'GET /peguei-emprestado': { corpo: PEGUEI_VAZIO } })
    montarLogado('/', { ...CONTA_DONO, comunidades: [{ ...COMUNIDADE_A, modulos: ['peguei_emprestado'] }] })
    expect(await screen.findByRole('heading', { level: 1, name: 'Peguei emprestado' })).toBeInTheDocument()
  })

  it('conta sem comunidades cai em "Minhas comunidades", em qualquer rota', async () => {
    apiFalsa({})
    montarLogado('/objetos', CONTA_SEM_COMUNIDADE)
    expect(await screen.findByRole('heading', { level: 1, name: 'Minhas comunidades' })).toBeInTheDocument()
    expect(nomesDoMenu()).toEqual(['Minhas comunidades', 'Sobre'])
  })

  it('"/membros" é só de administrador', () => {
    apiFalsa({})
    montarLogado('/membros', CONTA_DONO)
    expect(screen.queryByRole('heading', { level: 1, name: 'Membros' })).not.toBeInTheDocument()
  })
})

describe('uso pessoal e convidado', () => {
  afterEach(() => { vi.unstubAllGlobals() })

  it('uso pessoal: sem "Explorar comunidade", Membros, Permissões nem "Trabalhando na conta"', async () => {
    apiFalsa({ 'GET /participacoes': { corpo: PARTICIPACOES_ADMIN } })
    montarLogado('/objetos', CONTA_PESSOAL)
    expect(nomesDoMenu()).toEqual(['Início', 'Meus objetos', 'Contatos', 'Emprestei', 'Configurações', 'Peguei emprestado', 'Minhas comunidades', 'Sobre'])
    await waitFor(() => expect(screen.queryByText('Carregando…')).not.toBeInTheDocument())
    expect(screen.queryByLabelText('Trabalhando na conta')).not.toBeInTheDocument()
    expect(screen.queryByLabelText('Comunidade')).not.toBeInTheDocument()
  })

  it('uso pessoal: "/membros" e "/permissoes" voltam para o início', async () => {
    apiFalsa({ 'GET /participacoes': { corpo: PARTICIPACOES_ADMIN }, 'GET /painel': { corpo: { hoje: '', vencem_em_breve: { itens: [], mensagem: '' }, atrasados: { itens: [], mensagem: '' }, cadastros_pendentes: 0 } } })
    montarLogado('/permissoes', CONTA_PESSOAL)
    await waitFor(() => expect(screen.getByRole('link', { name: 'Início' })).toHaveAttribute('aria-current', 'page'))
    expect(screen.queryByRole('heading', { level: 1, name: 'Permissões' })).not.toBeInTheDocument()
  })

  it('convidado: menu só com "Peguei emprestado" e "Minhas comunidades", e cai em "Peguei emprestado"', async () => {
    apiFalsa({ 'GET /peguei-emprestado': { corpo: PEGUEI_VAZIO } })
    montarLogado('/', CONTA_CONVIDADO)
    expect(await screen.findByRole('heading', { level: 1, name: 'Peguei emprestado' })).toBeInTheDocument()
    expect(nomesDoMenu()).toEqual(['Peguei emprestado', 'Minhas comunidades', 'Sobre'])
  })

  it('convidado: rotas dos outros módulos levam para "Peguei emprestado"', async () => {
    apiFalsa({ 'GET /peguei-emprestado': { corpo: PEGUEI_VAZIO } })
    montarLogado('/objetos', CONTA_CONVIDADO)
    expect(await screen.findByRole('heading', { level: 1, name: 'Peguei emprestado' })).toBeInTheDocument()
  })

  it('o seletor mostra os nomes da sessão quando há mais de uma entrada', () => {
    apiFalsa({})
    montarLogado('/objetos', { ...CONTA_DONO, comunidades: [COMUNIDADE_PESSOAL, COMUNIDADE_A, COMUNIDADE_CONVIDADO] })
    const seletor = screen.getByLabelText('Comunidade')
    expect(within(seletor).getAllByRole('option').map(o => o.textContent)).toEqual(['Uso pessoal', 'Residencial Aurora', 'Empréstimos de victor'])
  })

  it('trocar para a comunidade de convidado mostra só "Peguei emprestado"', async () => {
    apiFalsa({ 'GET /peguei-emprestado': { corpo: PEGUEI_VAZIO }, 'GET /painel': { corpo: { hoje: '', vencem_em_breve: { itens: [], mensagem: '' }, atrasados: { itens: [], mensagem: '' }, cadastros_pendentes: 0 } } })
    montarLogado('/objetos', { ...CONTA_DONO, comunidades: [COMUNIDADE_A, COMUNIDADE_CONVIDADO] })
    await userEvent.selectOptions(screen.getByLabelText('Comunidade'), 'cm-v')
    expect(await screen.findByRole('heading', { level: 1, name: 'Peguei emprestado' })).toBeInTheDocument()
    expect(nomesDoMenu()).toEqual(['Peguei emprestado', 'Minhas comunidades', 'Sobre'])
  })
})

describe('cartão da conta no rodapé do menu', () => {
  afterEach(() => { vi.unstubAllGlobals() })

  it('mostra o nome de usuário e o e-mail da conta, com o botão Sair', () => {
    apiFalsa({})
    montarLogado('/configuracoes', CONTA_DONO)
    const lateral = document.getElementById('menu-lateral')!
    expect(within(lateral).getByText('dono')).toBeInTheDocument()
    expect(within(lateral).getByText('dono@ex.com')).toBeInTheDocument()
    expect(within(lateral).getByRole('button', { name: 'Sair' })).toBeInTheDocument()
  })
})

describe('cartão da conta no menu (RN141)', () => {
  afterEach(() => { vi.unstubAllGlobals() })
  const cartao = () => screen.getByRole('link', { name: /Minha conta/ })

  it('sem nome completo mostra o nome de usuário', () => {
    apiFalsa({})
    montarLogado('/minhas-comunidades', { ...CONTA_DONO, nome_completo: null, apelido: 'Ignorado' })
    expect(within(cartao()).getByText('dono')).toHaveClass('usuario')
  })

  it('com nome completo e apelido mostra o apelido', () => {
    apiFalsa({})
    montarLogado('/minhas-comunidades', { ...CONTA_DONO, nome_completo: 'Ana Fulana de Tal', apelido: 'Aninha' })
    expect(within(cartao()).getByText('Aninha')).toHaveClass('usuario')
    expect(within(cartao()).queryByText('dono')).not.toBeInTheDocument()
  })

  it('com nome completo e sem apelido mostra o primeiro nome', () => {
    apiFalsa({})
    montarLogado('/minhas-comunidades', { ...CONTA_DONO, nome_completo: '  Ana Fulana de Tal', apelido: null })
    expect(within(cartao()).getByText('Ana')).toHaveClass('usuario')
  })
})

describe('dica de "Trabalhando na conta" (avaliação de usabilidade de 22/12)', () => {
  afterEach(() => { vi.unstubAllGlobals(); sessionStorage.removeItem('emprestaAi.contaTrabalho') })

  it('na própria conta, convida a escolher; em outra conta, diz em nome de quem se age', async () => {
    apiFalsa({ 'GET /participacoes': { corpo: PARTICIPACOES } })
    montarLogado('/configuracoes', CONTA_ADMIN)
    await screen.findByRole('option', { name: 'victor@exemplo.com' })
    const seletor = screen.getByLabelText('Trabalhando na conta')
    expect(seletor).toHaveAccessibleDescription('Escolha um membro para ver e cuidar dos dados dele.')
    await userEvent.selectOptions(seletor, 'c-victor')
    expect(screen.getByLabelText('Trabalhando na conta')).toHaveAccessibleDescription('Você está agindo em nome de victor@exemplo.com.')
  })
})
