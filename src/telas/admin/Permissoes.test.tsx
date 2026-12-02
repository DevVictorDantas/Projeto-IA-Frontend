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
const PERMISSOES = { Administrador: perfil(true), Membro: perfil(false) }

const cartao = (nome: string) => screen.getByRole('region', { name: `Perfil ${nome}` })

describe('Permissões por perfil (FORA DA ESPEC)', () => {
  afterEach(() => { vi.unstubAllGlobals() })

  it('mostra as cinco marcas de cada um dos cinco módulos para Administrador e Membro, só da comunidade atual', async () => {
    const pedidos = apiFalsa({ 'GET /permissoes': { corpo: PERMISSOES } })
    montarLogado('/permissoes', CONTA_ADMIN)
    await screen.findByRole('region', { name: 'Perfil Membro' })
    const membro = cartao('Membro')
    expect(within(membro).getByRole('checkbox', { name: 'Objetos: cadastrar' })).toBeChecked()
    expect(within(membro).getByRole('checkbox', { name: 'Pontos facultativos: exclusivo dono' })).not.toBeChecked()
    expect(within(cartao('Administrador')).getByRole('checkbox', { name: 'Empréstimos: exclusivo dono' })).toBeChecked()
    expect(within(membro).getAllByRole('checkbox')).toHaveLength(25)
    expect(within(membro).getByRole('checkbox', { name: 'Peguei emprestado: consultar' })).toBeChecked()
    expect(screen.getAllByRole('region', { name: /^Perfil / }).map(r => r.getAttribute('aria-labelledby'))).toHaveLength(2)
    expect(screen.queryByRole('region', { name: 'Perfil Dono' })).not.toBeInTheDocument()
    expect(screen.queryByRole('region', { name: 'Perfil Contato' })).not.toBeInTheDocument()
    expect(screen.getByText('Residencial Aurora', { selector: 'strong' })).toBeInTheDocument()
    expect(pedidos.find(p => p.caminho === '/permissoes')?.cabecalhos.get('X-Comunidade')).toBe('cm-a')
  })

  it('em Empréstimos a coluna excluir se chama "Cancelar"; nos outros módulos continua "Excluir"', async () => {
    apiFalsa({ 'GET /permissoes': { corpo: PERMISSOES } })
    montarLogado('/permissoes', CONTA_ADMIN)
    await screen.findByRole('region', { name: 'Perfil Membro' })
    const membro = cartao('Membro')
    expect(within(membro).getByRole('checkbox', { name: 'Empréstimos: cancelar' })).toBeChecked()
    expect(within(membro).queryByRole('checkbox', { name: 'Empréstimos: excluir' })).not.toBeInTheDocument()
    expect(within(membro).getByRole('checkbox', { name: 'Objetos: excluir' })).toBeChecked()
  })

  it('"Salvar perfil" envia o perfil inteiro de uma vez', async () => {
    const pedidos = apiFalsa({
      'GET /permissoes': { corpo: PERMISSOES },
      'PUT /permissoes/Membro': p => ({ corpo: p.corpo }),
    })
    montarLogado('/permissoes', CONTA_ADMIN)
    await screen.findByRole('region', { name: 'Perfil Membro' })
    const membro = cartao('Membro')
    await userEvent.click(within(membro).getByRole('checkbox', { name: 'Contatos: excluir' }))
    await userEvent.click(within(membro).getByRole('checkbox', { name: 'Objetos: exclusivo dono' }))
    expect(within(membro).getByText('Alterações não salvas')).toBeInTheDocument()
    await userEvent.click(within(membro).getByRole('button', { name: 'Salvar perfil' }))
    expect(await screen.findByText('Permissões do perfil Membro salvas.')).toBeInTheDocument()
    const put = pedidos.find(p => p.metodo === 'PUT')
    expect(put?.corpo).toEqual({
      ...perfil(false),
      objetos: { ...tudo(false), exclusivo_dono: true },
      contatos: { ...tudo(false), excluir: false },
    })
    expect(pedidos.filter(p => p.metodo === 'PUT')).toHaveLength(1)
    expect(within(membro).queryByText('Alterações não salvas')).not.toBeInTheDocument()
  })

  it('marcar uma caixa sem salvar não chama a API', async () => {
    const pedidos = apiFalsa({ 'GET /permissoes': { corpo: PERMISSOES } })
    montarLogado('/permissoes', CONTA_ADMIN)
    await screen.findByRole('region', { name: 'Perfil Membro' })
    await userEvent.click(within(cartao('Membro')).getByRole('checkbox', { name: 'Objetos: editar' }))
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
