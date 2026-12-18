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
    const erros = await screen.findByRole('alert')
    expect(within(erros).getByText('Informe o telefone para receber avisos pelo WhatsApp')).toBeInTheDocument()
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
})
