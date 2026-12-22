import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { CONTA_DONO, apiFalsa, montarLogado } from '../test/apiFalsa'

afterEach(() => { vi.unstubAllGlobals() })

const COM_TELEFONE = { ...CONTA_DONO, telefone: '5511987654321', avisos_whatsapp: true }

describe('Minha conta (telefone e avisos pelo WhatsApp)', () => {
  it('o cartão da conta no menu abre a tela', async () => {
    apiFalsa({ 'GET /auth/eu': { corpo: CONTA_DONO } })
    montarLogado('/minhas-comunidades')
    await userEvent.click(screen.getByRole('link', { name: /Minha conta/ }))
    expect(await screen.findByRole('heading', { name: 'Minha conta' })).toBeInTheDocument()
    expect(screen.getByLabelText(/Telefone \(WhatsApp\)/)).toHaveValue('')
    expect(screen.getByLabelText('Quero receber avisos pelo WhatsApp')).not.toBeChecked()
  })

  it('mostra o telefone guardado e salva telefone e avisos, sem X-Comunidade', async () => {
    const pedidos = apiFalsa({
      'GET /auth/eu': { corpo: CONTA_DONO },
      'PATCH /auth/eu': { corpo: COM_TELEFONE },
    })
    montarLogado('/minha-conta')
    const campo = await screen.findByLabelText(/Telefone \(WhatsApp\)/)
    await userEvent.type(campo, '(11) 98765-4321')
    await userEvent.click(screen.getByLabelText('Quero receber avisos pelo WhatsApp'))
    await userEvent.click(screen.getByRole('button', { name: 'Salvar' }))
    expect(await screen.findByText('Dados salvos')).toBeInTheDocument()
    const patch = pedidos.find(p => p.metodo === 'PATCH')!
    expect(patch.caminho).toBe('/auth/eu')
    expect(patch.corpo).toEqual({ telefone: '(11) 98765-4321', avisos_whatsapp: true })
    expect(patch.cabecalhos.get('X-Comunidade')).toBeNull()
    // O formulário passa a mostrar o que a API guardou.
    expect(screen.getByLabelText(/Telefone \(WhatsApp\)/)).toHaveValue('(11) 98765-4321')
    expect(screen.getByLabelText('Quero receber avisos pelo WhatsApp')).toBeChecked()
    expect(screen.getByText('+55 (11) 98765-4321')).toBeInTheDocument()
  })

  it('apagar o telefone manda vazio', async () => {
    const pedidos = apiFalsa({
      'GET /auth/eu': { corpo: COM_TELEFONE },
      'PATCH /auth/eu': { corpo: CONTA_DONO },
    })
    montarLogado('/minha-conta')
    const campo = await screen.findByLabelText(/Telefone \(WhatsApp\)/)
    expect(campo).toHaveValue('(11) 98765-4321')
    await userEvent.clear(campo)
    await userEvent.click(screen.getByLabelText('Quero receber avisos pelo WhatsApp'))
    await userEvent.click(screen.getByRole('button', { name: 'Salvar' }))
    await screen.findByText('Dados salvos')
    expect(pedidos.find(p => p.metodo === 'PATCH')!.corpo).toEqual({ telefone: '', avisos_whatsapp: false })
  })

  it('avisos sem telefone: mostra o erro da API e não salva', async () => {
    apiFalsa({
      'GET /auth/eu': { corpo: CONTA_DONO },
      'PATCH /auth/eu': {
        status: 422,
        corpo: { detail: 'Informe o telefone para receber avisos pelo WhatsApp', erros: ['Informe o telefone para receber avisos pelo WhatsApp'] },
      },
    })
    montarLogado('/minha-conta')
    await userEvent.click(await screen.findByLabelText('Quero receber avisos pelo WhatsApp'))
    await userEvent.click(screen.getByRole('button', { name: 'Salvar' }))
    const avisos = screen.getByRole('heading', { name: 'Avisos pelo WhatsApp' }).closest('section')!
    expect(await within(avisos).findByText('Informe o telefone para receber avisos pelo WhatsApp')).toBeInTheDocument()
    expect(screen.queryByText('Dados salvos')).not.toBeInTheDocument()
    expect(screen.getByLabelText('Quero receber avisos pelo WhatsApp')).toBeChecked()
  })

  it('422 com todos os erros juntos e 409 de telefone em uso', async () => {
    let vez = 0
    apiFalsa({
      'GET /auth/eu': { corpo: CONTA_DONO },
      'PATCH /auth/eu': () => (++vez === 1
        ? { status: 422, corpo: { detail: 'Telefone inválido', erros: ['Telefone inválido', 'Informe o telefone para receber avisos pelo WhatsApp'] } }
        : { status: 409, corpo: { detail: 'Este telefone já está em uso por outra conta' } }),
    })
    montarLogado('/minha-conta')
    await userEvent.type(await screen.findByLabelText(/Telefone \(WhatsApp\)/), '12')
    await userEvent.click(screen.getByRole('button', { name: 'Salvar' }))
    expect(await screen.findByText('Telefone inválido')).toBeInTheDocument()
    expect(screen.getByText('Informe o telefone para receber avisos pelo WhatsApp')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Salvar' }))
    expect(await screen.findByText('Este telefone já está em uso por outra conta')).toBeInTheDocument()
    expect(screen.queryByText('Telefone inválido')).not.toBeInTheDocument()
  })

  describe('Alterar senha (HU40, RN140)', () => {
    async function preencher(atual: string, nova: string, confirmacao: string) {
      const cartao = (await screen.findByRole('heading', { name: 'Alterar senha' })).closest('section')!
      await userEvent.type(within(cartao).getByLabelText('Senha atual'), atual)
      await userEvent.type(within(cartao).getByLabelText('Nova senha'), nova)
      await userEvent.type(within(cartao).getByLabelText('Confirme a nova senha'), confirmacao)
      await userEvent.click(within(cartao).getByRole('button', { name: 'Alterar senha' }))
      return cartao
    }

    it('envia as três senhas sem X-Comunidade, avisa e limpa o formulário', async () => {
      const pedidos = apiFalsa({ 'GET /auth/eu': { corpo: CONTA_DONO }, 'POST /auth/senha': { status: 204 } })
      montarLogado('/minha-conta')
      const cartao = await preencher('senha-forte-10', 'senha-nova-123', 'senha-nova-123')
      expect(await screen.findByText('Senha alterada. As outras sessões abertas da sua conta foram encerradas.')).toBeInTheDocument()
      const post = pedidos.find(p => p.metodo === 'POST' && p.caminho === '/auth/senha')!
      expect(post.corpo).toEqual({ senha_atual: 'senha-forte-10', nova_senha: 'senha-nova-123', confirmacao_senha: 'senha-nova-123' })
      expect(post.cabecalhos.get('X-Comunidade')).toBeNull()
      expect(within(cartao).getByLabelText('Senha atual')).toHaveValue('')
      expect(within(cartao).getByLabelText('Nova senha')).toHaveValue('')
      // continua na tela, logado
      expect(screen.getByRole('heading', { name: 'Minha conta' })).toBeInTheDocument()
    })

    it('mostra os erros da API juntos e mantém o que foi digitado', async () => {
      apiFalsa({
        'GET /auth/eu': { corpo: CONTA_DONO },
        'POST /auth/senha': {
          status: 422,
          corpo: { detail: 'Senha atual incorreta', erros: ['Senha atual incorreta', 'As senhas não conferem'] },
        },
      })
      montarLogado('/minha-conta')
      const cartao = await preencher('errada-123', 'senha-nova-123', 'outra-coisa')
      expect(await within(cartao).findByText('Senha atual incorreta')).toBeInTheDocument()
      expect(within(cartao).getByText('As senhas não conferem')).toBeInTheDocument()
      expect(within(cartao).getByLabelText('Nova senha')).toHaveValue('senha-nova-123')
      expect(screen.queryByText(/Senha alterada/)).not.toBeInTheDocument()
    })
  })

  describe('Dados pessoais (HU41, RN141, RN143)', () => {
    const COMPLETA = { ...CONTA_DONO, nome_completo: 'Ana Fulana de Tal', apelido: 'Aninha', cpf: '12345678909' }
    const cartao = async () => (await screen.findByRole('heading', { name: 'Dados pessoais' })).closest('section')!

    it('é o primeiro cartão da coluna da direita', async () => {
      apiFalsa({ 'GET /auth/eu': { corpo: CONTA_DONO } })
      montarLogado('/minha-conta')
      await cartao()
      const titulos = screen.getAllByRole('heading', { level: 2 }).map(h => h.textContent)
      expect(titulos).toEqual(['Dados pessoais', 'Avisos pelo WhatsApp', 'Alterar senha'])
    })

    it('conta sem nome completo: aviso pedindo para preencher e campos vazios', async () => {
      apiFalsa({ 'GET /auth/eu': { corpo: { ...CONTA_DONO, nome_completo: null, apelido: null, cpf: null } } })
      montarLogado('/minha-conta')
      const c = await cartao()
      expect(within(c).getByText('Preencha o seu nome completo.')).toBeInTheDocument()
      expect(within(c).getByLabelText('Nome completo')).toHaveValue('')
      expect(within(c).getByLabelText(/^CPF/)).toHaveValue('')
      expect(screen.queryByText(/^CPF \*\*\*/)).not.toBeInTheDocument()
    })

    it('mostra nome completo e CPF mascarado em Dados de acesso; o campo traz o CPF inteiro', async () => {
      apiFalsa({ 'GET /auth/eu': { corpo: { ...COMPLETA, telefone: '5511987654321' } } })
      montarLogado('/minha-conta')
      const c = await cartao()
      const acesso = screen.getByRole('region', { name: 'Dados de acesso' })
      expect(within(acesso).getByText('Ana Fulana de Tal')).toBeInTheDocument()
      expect(within(acesso).getByText('dono')).toBeInTheDocument()
      expect(within(acesso).getByText('dono@ex.com')).toBeInTheDocument()
      expect(within(acesso).getByText('+55 (11) 98765-4321')).toBeInTheDocument()
      expect(within(acesso).getByText('CPF ***.456.789-**')).toBeInTheDocument()
      expect(within(acesso).queryByText(/123\.456/)).not.toBeInTheDocument()
      expect(within(c).queryByText('Preencha o seu nome completo.')).not.toBeInTheDocument()
      expect(within(c).getByLabelText('Nome completo')).toHaveValue('Ana Fulana de Tal')
      expect(within(c).getByLabelText(/^Apelido/)).toHaveValue('Aninha')
      expect(within(c).getByLabelText(/^CPF/)).toHaveValue('123.456.789-09')
    })

    it('salva com PATCH sem X-Comunidade, avisa e atualiza a tela e o menu', async () => {
      const pedidos = apiFalsa({
        'GET /auth/eu': { corpo: CONTA_DONO },
        'PATCH /auth/eu': { corpo: COMPLETA },
      })
      montarLogado('/minha-conta')
      const c = await cartao()
      await userEvent.type(within(c).getByLabelText('Nome completo'), ' Ana Fulana de Tal ')
      await userEvent.type(within(c).getByLabelText(/^Apelido/), 'Aninha')
      await userEvent.type(within(c).getByLabelText(/^CPF/), '123.456.789-09')
      await userEvent.click(within(c).getByRole('button', { name: 'Salvar dados pessoais' }))
      expect(await screen.findByText('Dados salvos')).toBeInTheDocument()
      const patch = pedidos.find(p => p.metodo === 'PATCH')!
      expect(patch.caminho).toBe('/auth/eu')
      expect(patch.corpo).toEqual({ nome_completo: 'Ana Fulana de Tal', apelido: 'Aninha', cpf: '123.456.789-09' })
      expect(patch.cabecalhos.get('X-Comunidade')).toBeNull()
      // Formulário remontado com o que a API guardou; cartão da esquerda e menu atualizados.
      expect(within(c).getByLabelText(/^CPF/)).toHaveValue('123.456.789-09')
      expect(screen.getByText('CPF ***.456.789-**')).toBeInTheDocument()
      expect(screen.getByRole('link', { name: /Minha conta/ })).toHaveTextContent('Aninha')
    })

    it('apagar apelido e CPF manda vazio', async () => {
      const pedidos = apiFalsa({
        'GET /auth/eu': { corpo: COMPLETA },
        'PATCH /auth/eu': { corpo: { ...COMPLETA, apelido: null, cpf: null } },
      })
      montarLogado('/minha-conta')
      const c = await cartao()
      await userEvent.clear(within(c).getByLabelText(/^Apelido/))
      await userEvent.clear(within(c).getByLabelText(/^CPF/))
      await userEvent.click(within(c).getByRole('button', { name: 'Salvar dados pessoais' }))
      await screen.findByText('Dados salvos')
      expect(pedidos.find(p => p.metodo === 'PATCH')!.corpo).toEqual({ nome_completo: 'Ana Fulana de Tal', apelido: '', cpf: '' })
      expect(within(c).getByLabelText(/^CPF/)).toHaveValue('')
      expect(screen.queryByText(/^CPF \*\*\*/)).not.toBeInTheDocument()
    })

    it('erros da API aparecem dentro do cartão, juntos, e o que foi digitado fica', async () => {
      let vez = 0
      apiFalsa({
        'GET /auth/eu': { corpo: COMPLETA },
        'PATCH /auth/eu': () => (++vez === 1
          ? { status: 422, corpo: { detail: 'Informe o nome completo', erros: ['Informe o nome completo', 'CPF inválido'] } }
          : { status: 409, corpo: { detail: 'Este CPF já está em uso por outra conta' } }),
      })
      montarLogado('/minha-conta')
      const c = await cartao()
      await userEvent.clear(within(c).getByLabelText('Nome completo'))
      await userEvent.clear(within(c).getByLabelText(/^CPF/))
      await userEvent.type(within(c).getByLabelText(/^CPF/), '111')
      await userEvent.click(within(c).getByRole('button', { name: 'Salvar dados pessoais' }))
      expect(await within(c).findByText('Informe o nome completo')).toBeInTheDocument()
      expect(within(c).getByText('CPF inválido')).toBeInTheDocument()
      expect(within(c).getByLabelText(/^CPF/)).toHaveValue('111')
      expect(screen.queryByText('Dados salvos')).not.toBeInTheDocument()
      await userEvent.click(within(c).getByRole('button', { name: 'Salvar dados pessoais' }))
      expect(await within(c).findByText('Este CPF já está em uso por outra conta')).toBeInTheDocument()
      expect(within(c).queryByText('CPF inválido')).not.toBeInTheDocument()
    })
  })

  describe('canal e últimos avisos (RN149, RN150)', () => {
    const AVISOS = {
      itens: [
        { id: 3, evento: 'lembrete_prazo', texto: 'Lembrete: Dom Casmurro, que victor te emprestou, vence em 2 dias (17/11/2026).\nResponda MENU para ver as opções.', situacao: 'Falhou', criada_em: '2026-11-15T12:00:00Z', enviada_em: null, erro: 'WAHA respondeu 500' },
        { id: 2, evento: 'emprestimo_registrado', texto: 'Empréstimo registrado: Dom Casmurro\nVeja: http://x', situacao: 'Enviada', criada_em: '2026-11-02T13:05:00Z', enviada_em: '2026-11-02T13:05:10Z', erro: null },
        { id: 1, evento: 'pedido_recebido', texto: 'Pedido novo', situacao: 'Pendente', criada_em: '2026-11-01T10:00:00Z', enviada_em: null, erro: null },
      ],
    }
    const cartaoAvisos = async () => (await screen.findByRole('heading', { level: 2, name: 'Avisos pelo WhatsApp' })).closest('section')!

    it.each([
      ['fora', 'Os avisos pelo WhatsApp estão fora do ar no momento. As mensagens ficam guardadas e saem quando o canal voltar.'],
      ['pausado', 'Os envios pelo WhatsApp estão pausados por alguns minutos para evitar bloqueio.'],
      ['desligado', 'Os avisos pelo WhatsApp não estão ligados neste servidor.'],
    ])('canal %s: mostra a nota', async (canal, nota) => {
      apiFalsa({
        'GET /auth/eu': { corpo: COM_TELEFONE },
        'GET /whatsapp/situacao': { corpo: { modo: 'waha', canal, desde: null } },
        'GET /auth/eu/avisos-whatsapp': { corpo: { itens: [] } },
      })
      montarLogado('/minha-conta')
      expect(await within(await cartaoAvisos()).findByText(nota)).toBeInTheDocument()
    })

    it('canal ok: sem nota; a ajuda cita os lembretes; lista vazia diz "Nenhum aviso ainda."', async () => {
      const pedidos = apiFalsa({
        'GET /auth/eu': { corpo: COM_TELEFONE },
        'GET /whatsapp/situacao': { corpo: { modo: 'waha', canal: 'ok', desde: null } },
        'GET /auth/eu/avisos-whatsapp': { corpo: { itens: [] } },
      })
      montarLogado('/minha-conta')
      const c = await cartaoAvisos()
      expect(await within(c).findByText('Nenhum aviso ainda.')).toBeInTheDocument()
      expect(within(c).queryByRole('note')).not.toBeInTheDocument()
      expect(within(c).getByText(/um lembrete 2 dias antes do prazo e se atrasar/)).toBeInTheDocument()
      expect(within(c).getByRole('heading', { level: 3, name: 'Últimos avisos para o seu número' })).toBeInTheDocument()
      expect(pedidos.find(p => p.caminho === '/auth/eu/avisos-whatsapp')).toBeDefined()
    })

    it('lista os avisos com data e hora de Brasília, a primeira linha e a situação por texto', async () => {
      apiFalsa({
        'GET /auth/eu': { corpo: COM_TELEFONE },
        'GET /whatsapp/situacao': { corpo: { modo: 'simulador', canal: 'ok', desde: null } },
        'GET /auth/eu/avisos-whatsapp': { corpo: AVISOS },
      })
      montarLogado('/minha-conta')
      const c = await cartaoAvisos()
      const itens = await within(c).findAllByRole('listitem')
      expect(itens).toHaveLength(3)
      expect(within(itens[0]).getByText('15/11/2026 às 09:00')).toBeInTheDocument()
      expect(within(itens[0]).getByText('Lembrete: Dom Casmurro, que victor te emprestou, vence em 2 dias (17/11/2026).')).toBeInTheDocument()
      expect(within(itens[0]).queryByText(/Responda MENU/)).not.toBeInTheDocument()
      const falhou = within(itens[0]).getByText(/Não entregue/)
      expect(falhou).toHaveAttribute('title', 'WAHA respondeu 500')
      expect(falhou).toHaveTextContent('Não entregue — WAHA respondeu 500')
      expect(within(itens[1]).getByText('Enviada')).toBeInTheDocument()
      expect(within(itens[2]).getByText('Aguardando')).toBeInTheDocument()
    })

    it('situação do canal indisponível: a tela abre normalmente, sem nota', async () => {
      apiFalsa({
        'GET /auth/eu': { corpo: COM_TELEFONE },
        'GET /auth/eu/avisos-whatsapp': { corpo: { itens: [] } },
      })
      montarLogado('/minha-conta')
      const c = await cartaoAvisos()
      await within(c).findByText('Nenhum aviso ainda.')
      expect(within(c).queryByRole('note')).not.toBeInTheDocument()
    })
  })
})
