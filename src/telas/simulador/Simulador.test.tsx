import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { apiFalsa, montarSemSessao, type Pedido } from '../../test/apiFalsa'

afterEach(() => { vi.unstubAllGlobals() })

const TELEFONES = {
  itens: [
    { telefone: '5511911112222', nome: 'victor', tipo: 'conta' },
    { telefone: '5511933334444', nome: 'Ana Souza', tipo: 'contato' },
  ],
}
const LINK = 'http://localhost:5173/peguei-emprestado/e1?comunidade=cm-a'

/** Conversas por telefone; POST de mensagem acrescenta a entrada e a resposta do menu. */
function simulador() {
  const conversas: Record<string, { id: number; direcao: string; texto: string; criada_em: string }[]> = {
    '5511911112222': [{ id: 1, direcao: 'saida', texto: 'Empréstimo registrado: Dom Casmurro com Ana Souza, até 20/12/2026.', criada_em: '2026-12-18T13:00:00Z' }],
    '5511933334444': [{ id: 2, direcao: 'saida', texto: `victor registrou que te emprestou Dom Casmurro. Veja em ${LINK}`, criada_em: '2026-12-18T13:00:00Z' }],
  }
  let proximo = 10
  return apiFalsa({
    'GET /simulador-whatsapp/telefones': { corpo: TELEFONES },
    'GET /simulador-whatsapp/conversas/5511911112222': () => ({ corpo: { telefone: '5511911112222', nome: 'victor', mensagens: conversas['5511911112222'] } }),
    'GET /simulador-whatsapp/conversas/5511933334444': () => ({ corpo: { telefone: '5511933334444', nome: 'Ana Souza', mensagens: conversas['5511933334444'] } }),
    'POST /simulador-whatsapp/mensagens': (p: Pedido) => {
      const { telefone, texto } = p.corpo as { telefone: string; texto: string }
      const agora = '2026-12-18T13:05:00Z'
      conversas[telefone].push({ id: ++proximo, direcao: 'entrada', texto, criada_em: agora })
      conversas[telefone].push({ id: ++proximo, direcao: 'saida', texto: `Resposta para ${texto}`, criada_em: agora })
      return { corpo: { respostas: 1 } }
    },
  })
}

const aparelho = (n: number) => screen.getByRole('region', { name: `Aparelho ${n}` })

describe('Simulador de mensagens (/simulador)', () => {
  it('abre sem login, com a faixa de simulação e os dois aparelhos com as conversas', async () => {
    simulador()
    montarSemSessao('/simulador')
    expect(screen.getByText('Simulador — nenhuma mensagem real é enviada')).toBeInTheDocument()
    expect(await within(await screen.findByRole('region', { name: 'Aparelho 1' })).findByText(/Empréstimo registrado: Dom Casmurro/)).toBeInTheDocument()
    expect(within(aparelho(1)).getByLabelText('Telefone')).toHaveValue('5511911112222')
    expect(within(aparelho(2)).getByLabelText('Telefone')).toHaveValue('5511933334444')
    expect(within(aparelho(1)).getByRole('option', { name: 'victor — +55 (11) 91111-2222 (conta)' })).toBeInTheDocument()
    // Os endereços das mensagens viram links.
    expect(await within(aparelho(2)).findByRole('link', { name: LINK })).toHaveAttribute('href', LINK)
  })

  it('trocar o telefone mostra a conversa do outro número', async () => {
    simulador()
    montarSemSessao('/simulador')
    const seletor = within(await screen.findByRole('region', { name: 'Aparelho 1' })).getByLabelText('Telefone')
    await userEvent.selectOptions(seletor, '5511933334444')
    expect(await within(aparelho(1)).findByText(/te emprestou Dom Casmurro/)).toBeInTheDocument()
    expect(within(aparelho(1)).queryByText(/Empréstimo registrado/)).not.toBeInTheDocument()
  })

  it('envia o texto digitado pelo telefone escolhido e mostra a resposta', async () => {
    const pedidos = simulador()
    montarSemSessao('/simulador')
    const um = await screen.findByRole('region', { name: 'Aparelho 1' })
    await within(um).findByText(/Empréstimo registrado/)
    await userEvent.type(within(um).getByLabelText('Mensagem'), 'menu')
    await userEvent.click(within(um).getByRole('button', { name: 'Enviar' }))
    expect(await within(um).findByText('Resposta para menu')).toBeInTheDocument()
    expect(within(um).getByLabelText('Mensagem')).toHaveValue('')
    expect(pedidos.find(p => p.metodo === 'POST')?.corpo).toEqual({ telefone: '5511911112222', texto: 'menu' })
  })

  it('os atalhos enviam as palavras-chave', async () => {
    const pedidos = simulador()
    montarSemSessao('/simulador')
    const dois = await screen.findByRole('region', { name: 'Aparelho 2' })
    await within(dois).findByText(/te emprestou/)
    await userEvent.click(within(dois).getByRole('button', { name: 'SAIR' }))
    expect(await within(dois).findByText('Resposta para SAIR')).toBeInTheDocument()
    expect(pedidos.find(p => p.metodo === 'POST')?.corpo).toEqual({ telefone: '5511933334444', texto: 'SAIR' })
  })

  it('backend fora do modo simulador (404): avisa como ligar', async () => {
    apiFalsa({ 'GET /simulador-whatsapp/telefones': { status: 404, corpo: { detail: 'Não encontrado' } } })
    montarSemSessao('/simulador')
    expect(await screen.findByText('Simulador desligado. Use WHATSAPP_MODO=simulador no backend.')).toBeInTheDocument()
    expect(screen.queryByRole('region', { name: 'Aparelho 1' })).not.toBeInTheDocument()
  })

  it('sem telefones cadastrados: explica onde cadastrar', async () => {
    apiFalsa({ 'GET /simulador-whatsapp/telefones': { corpo: { itens: [] } } })
    montarSemSessao('/simulador')
    expect(await screen.findByText('Nenhum telefone cadastrado')).toBeInTheDocument()
  })

  it('atualiza a conversa sozinho', async () => {
    const pedidos = simulador()
    montarSemSessao('/simulador')
    await within(await screen.findByRole('region', { name: 'Aparelho 1' })).findByText(/Empréstimo registrado/)
    const conta = () => pedidos.filter(p => p.caminho === '/simulador-whatsapp/conversas/5511911112222').length
    const antes = conta()
    await waitFor(() => expect(conta()).toBeGreaterThan(antes), { timeout: 3500 })
  })
})
