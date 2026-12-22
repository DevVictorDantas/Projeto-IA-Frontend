import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { CONTA_ADMIN, CONTA_CONVIDADO, CONTA_DONO, CONTA_SEM_COMUNIDADE, PARTICIPACOES_ADMIN, apiFalsa, montarLogado } from '../test/apiFalsa'

afterEach(() => { vi.unstubAllGlobals() })

const secao = (nome: string) => screen.getByRole('heading', { level: 2, name: nome }).closest('section')!
const perfil = (nome: string) => screen.getByRole('heading', { level: 3, name: nome }).closest('section')!

describe('tela Sobre (D91)', () => {
  it('o item "Sobre" do menu abre a tela, com os cartões na ordem', async () => {
    apiFalsa({})
    montarLogado('/minhas-comunidades')
    const menu = screen.getByRole('navigation', { name: 'Principal' })
    await userEvent.click(within(menu).getByRole('link', { name: 'Sobre' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'Sobre o Empresta Aí' })).toBeInTheDocument()
    expect(screen.getAllByRole('heading', { level: 2 }).map(h => h.textContent)).toEqual([
      'O que é o Empresta Aí', 'O que dá para fazer', 'Guia rápido', 'Situações do empréstimo', 'Avisos pelo WhatsApp', 'Sobre o projeto',
    ])
  })

  it('abre sem comunidade e sem pedir nada à API', async () => {
    const pedidos = apiFalsa({})
    montarLogado('/sobre', CONTA_SEM_COMUNIDADE)
    expect(await screen.findByRole('heading', { level: 1, name: 'Sobre o Empresta Aí' })).toBeInTheDocument()
    expect(pedidos).toEqual([])
    // Sem comunidade, só o que vale para todos vira link.
    const quemPega = perfil('Para quem pega emprestado')
    expect(within(quemPega).getByRole('link', { name: 'Minhas comunidades' })).toHaveAttribute('href', '/minhas-comunidades')
    expect(within(quemPega).queryByRole('link', { name: 'Peguei emprestado' })).not.toBeInTheDocument()
    expect(within(quemPega).getByText('Peguei emprestado')).toBeInTheDocument()
    expect(within(perfil('Para quem empresta')).queryAllByRole('link')).toEqual([])
  })

  it('o convidado vê a tela (não é levado para Peguei emprestado) e só tem o link dela', async () => {
    apiFalsa({})
    montarLogado('/sobre', CONTA_CONVIDADO)
    expect(await screen.findByRole('heading', { level: 1, name: 'Sobre o Empresta Aí' })).toBeInTheDocument()
    expect(within(perfil('Para quem pega emprestado')).getByRole('link', { name: 'Peguei emprestado' })).toHaveAttribute('href', '/peguei-emprestado')
    expect(within(perfil('Para quem pega emprestado')).queryByRole('link', { name: 'Explorar comunidade' })).not.toBeInTheDocument()
    expect(within(perfil('Para quem empresta')).queryByRole('link', { name: 'Meus objetos' })).not.toBeInTheDocument()
  })

  it('membro: links das telas que ele tem, sem os de administração', async () => {
    apiFalsa({})
    montarLogado('/sobre', CONTA_DONO)
    await screen.findByRole('heading', { level: 1, name: 'Sobre o Empresta Aí' })
    const empresta = perfil('Para quem empresta')
    for (const [nome, para] of [['Início', '/'], ['Meus objetos', '/objetos'], ['Contatos', '/contatos'], ['Emprestei', '/emprestimos'], ['Configurações', '/configuracoes']]) {
      expect(within(empresta).getByRole('link', { name: nome })).toHaveAttribute('href', para)
    }
    expect(within(perfil('Para quem pega emprestado')).getByRole('link', { name: 'Explorar comunidade' })).toHaveAttribute('href', '/comunidade')
    expect(within(perfil('Para o administrador da comunidade')).queryAllByRole('link')).toEqual([])
    expect(within(perfil('Para o administrador da plataforma')).queryAllByRole('link')).toEqual([])
    expect(within(perfil('Para o administrador da plataforma')).getByText('Contas')).toBeInTheDocument()
  })

  it('administrador da plataforma: links de Membros, Permissões, Comunidades e Contas', async () => {
    apiFalsa({ 'GET /participacoes': { corpo: PARTICIPACOES_ADMIN } })
    montarLogado('/sobre', CONTA_ADMIN)
    await screen.findByRole('heading', { level: 1, name: 'Sobre o Empresta Aí' })
    const comunidade = perfil('Para o administrador da comunidade')
    expect(within(comunidade).getByRole('link', { name: 'Membros' })).toHaveAttribute('href', '/membros')
    expect(within(comunidade).getByRole('link', { name: 'Permissões' })).toHaveAttribute('href', '/permissoes')
    const plataforma = perfil('Para o administrador da plataforma')
    expect(within(plataforma).getByRole('link', { name: 'Comunidades' })).toHaveAttribute('href', '/comunidades')
    expect(within(plataforma).getByRole('link', { name: 'Contas' })).toHaveAttribute('href', '/contas')
    // Sobre não é tela de dados: sem o seletor "Trabalhando na conta".
    expect(screen.queryByLabelText('Trabalhando na conta')).not.toBeInTheDocument()
  })

  it('guia, situações e WhatsApp: passos numerados, legenda e palavras MENU/SAIR/VOLTAR', async () => {
    apiFalsa({})
    montarLogado('/sobre')
    await screen.findByRole('heading', { level: 1, name: 'Sobre o Empresta Aí' })
    const guia = secao('Guia rápido')
    const listas = within(guia).getAllByRole('list')
    expect(within(listas[0]).getAllByRole('listitem')).toHaveLength(6)
    expect(within(listas[1]).getAllByRole('listitem')).toHaveLength(3)
    expect(within(secao('Situações do empréstimo')).getByText(/registrado por engano/)).toBeInTheDocument()
    const whatsapp = secao('Avisos pelo WhatsApp')
    expect(within(whatsapp).getByText('lembrete 2 dias antes do prazo')).toBeInTheDocument()
    for (const palavra of ['MENU', 'SAIR', 'VOLTAR']) expect(within(whatsapp).getByText(palavra)).toBeInTheDocument()
    expect(within(whatsapp).getByRole('link', { name: 'Minha conta' })).toHaveAttribute('href', '/minha-conta')
    expect(within(secao('Sobre o projeto')).getByText('Projeto acadêmico de Victor de Sá Dantas.')).toBeInTheDocument()
  })
})
