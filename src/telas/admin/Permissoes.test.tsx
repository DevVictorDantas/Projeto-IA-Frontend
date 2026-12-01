import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { CONTA_ADMIN, apiFalsa, montarLogado } from '../../test/apiFalsa'

const tudo = (exclusivo: boolean) => ({ cadastrar: true, consultar: true, editar: true, excluir: true, exclusivo_dono: exclusivo })
const nada = { cadastrar: false, consultar: false, editar: false, excluir: false, exclusivo_dono: false }
const pegar = { ...nada, cadastrar: true, consultar: true }
const perfil = (exclusivo: boolean) => ({
  objetos: tudo(exclusivo), contatos: tudo(exclusivo), emprestimos: tudo(exclusivo), pontos_facultativos: tudo(exclusivo),
  peguei_emprestado: exclusivo ? tudo(true) : pegar,
})
const CONTATO = { objetos: nada, contatos: nada, emprestimos: nada, pontos_facultativos: nada, peguei_emprestado: pegar }
const PERMISSOES = { Administrador: perfil(true), Dono: perfil(false), Contato: CONTATO }

const cartao = (nome: string) => screen.getByRole('region', { name: `Perfil ${nome}` })

describe('Permissões por perfil (FORA DA ESPEC)', () => {
  afterEach(() => { vi.unstubAllGlobals() })

  it('mostra as cinco marcas de cada um dos cinco módulos para os três perfis', async () => {
    apiFalsa({ 'GET /permissoes': { corpo: PERMISSOES } })
    montarLogado('/permissoes', CONTA_ADMIN)
    await screen.findByRole('region', { name: 'Perfil Dono' })
    const dono = cartao('Dono')
    expect(within(dono).getByRole('checkbox', { name: 'Objetos: cadastrar' })).toBeChecked()
    expect(within(dono).getByRole('checkbox', { name: 'Pontos facultativos: exclusivo dono' })).not.toBeChecked()
    expect(within(cartao('Administrador')).getByRole('checkbox', { name: 'Empréstimos: exclusivo dono' })).toBeChecked()
    expect(within(dono).getAllByRole('checkbox')).toHaveLength(25)
    expect(within(dono).getByRole('checkbox', { name: 'Peguei emprestado: consultar' })).toBeChecked()
    const contato = cartao('Contato')
    expect(within(contato).getAllByRole('checkbox')).toHaveLength(25)
    expect(within(contato).getByRole('checkbox', { name: 'Objetos: consultar' })).not.toBeChecked()
    expect(within(contato).getByRole('checkbox', { name: 'Peguei emprestado: cadastrar' })).toBeChecked()
    expect(screen.getAllByRole('region', { name: /^Perfil / }).map(r => r.getAttribute('aria-labelledby'))).toHaveLength(3)
  })

  it('"Salvar perfil" envia o perfil inteiro de uma vez', async () => {
    const pedidos = apiFalsa({
      'GET /permissoes': { corpo: PERMISSOES },
      'PUT /permissoes/Dono': p => ({ corpo: p.corpo }),
    })
    montarLogado('/permissoes', CONTA_ADMIN)
    await screen.findByRole('region', { name: 'Perfil Dono' })
    const dono = cartao('Dono')
    await userEvent.click(within(dono).getByRole('checkbox', { name: 'Contatos: excluir' }))
    await userEvent.click(within(dono).getByRole('checkbox', { name: 'Objetos: exclusivo dono' }))
    expect(within(dono).getByText('Alterações não salvas')).toBeInTheDocument()
    await userEvent.click(within(dono).getByRole('button', { name: 'Salvar perfil' }))
    expect(await screen.findByText('Permissões do perfil Dono salvas.')).toBeInTheDocument()
    const put = pedidos.find(p => p.metodo === 'PUT')
    expect(put?.corpo).toEqual({
      ...perfil(false),
      objetos: { ...tudo(false), exclusivo_dono: true },
      contatos: { ...tudo(false), excluir: false },
    })
    expect(pedidos.filter(p => p.metodo === 'PUT')).toHaveLength(1)
    expect(within(dono).queryByText('Alterações não salvas')).not.toBeInTheDocument()
  })

  it('marcar uma caixa sem salvar não chama a API', async () => {
    const pedidos = apiFalsa({ 'GET /permissoes': { corpo: PERMISSOES } })
    montarLogado('/permissoes', CONTA_ADMIN)
    await screen.findByRole('region', { name: 'Perfil Dono' })
    await userEvent.click(within(cartao('Dono')).getByRole('checkbox', { name: 'Objetos: editar' }))
    expect(pedidos.filter(p => p.metodo !== 'GET')).toHaveLength(0)
  })

  it('erro ao salvar aparece no cartão do perfil', async () => {
    apiFalsa({
      'GET /permissoes': { corpo: PERMISSOES },
      'PUT /permissoes/Administrador': { status: 422, corpo: { detail: 'Dados inválidos', campos: ['objetos'] } },
    })
    montarLogado('/permissoes', CONTA_ADMIN)
    await screen.findByRole('region', { name: 'Perfil Administrador' })
    await userEvent.click(within(cartao('Administrador')).getByRole('button', { name: 'Salvar perfil' }))
    expect(await within(cartao('Administrador')).findByText('Dados inválidos')).toBeInTheDocument()
  })
})
