import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { CONTA_ADMIN, CONTA_DONO, apiFalsa, montarLogado } from '../../test/apiFalsa'

const AURORA = { id: 'cm-a', nome: 'Residencial Aurora', ativa: true, membros: 12, pendentes: 3 }
const BRISA = { id: 'cm-b', nome: 'Vila Brisa', ativa: false, membros: 4, pendentes: 0 }
const linha = (texto: string) => screen.getByRole('row', { name: new RegExp(texto) })

describe('Comunidades (plataforma)', () => {
  afterEach(() => { vi.unstubAllGlobals() })

  it('lista com situação, membros e pendentes', async () => {
    apiFalsa({ 'GET /comunidades': { corpo: [AURORA, BRISA] } })
    montarLogado('/comunidades', CONTA_ADMIN)
    expect(await screen.findByRole('heading', { level: 1, name: 'Comunidades' })).toBeInTheDocument()
    const a = await screen.findByRole('row', { name: /Residencial Aurora/ })
    expect(within(a).getByText('Ativa')).toBeInTheDocument()
    expect(within(a).getByText('12')).toBeInTheDocument()
    expect(within(a).getByText('3')).toBeInTheDocument()
    expect(within(linha('Vila Brisa')).getByText('Desativada')).toBeInTheDocument()
  })

  it('o uso pessoal aparece com a marca "Pessoal", sem renomear nem indicar administrador', async () => {
    apiFalsa({ 'GET /comunidades': { corpo: [AURORA, { id: 'cm-p', nome: 'Uso pessoal de ana', ativa: true, membros: 1, pendentes: 0, pessoal: true }] } })
    montarLogado('/comunidades', CONTA_ADMIN)
    const pessoal = await screen.findByRole('row', { name: /Uso pessoal de ana/ })
    expect(within(pessoal).getByText('Pessoal')).toBeInTheDocument()
    expect(within(pessoal).queryByRole('button', { name: 'Renomear' })).not.toBeInTheDocument()
    expect(within(pessoal).queryByRole('button', { name: 'Indicar administrador' })).not.toBeInTheDocument()
    expect(within(pessoal).getByRole('button', { name: 'Desativar' })).toBeInTheDocument()
    expect(within(linha('Residencial Aurora')).getByRole('button', { name: 'Renomear' })).toBeInTheDocument()
  })

  it('quem não é da plataforma volta para o início', async () => {
    const pedidos = apiFalsa({ 'GET /painel': { corpo: { hoje: '', vencem_em_breve: { itens: [], mensagem: '' }, atrasados: { itens: [], mensagem: '' }, cadastros_pendentes: 0 } } })
    montarLogado('/comunidades', CONTA_DONO)
    await waitFor(() => expect(pedidos.some(p => p.caminho === '/painel')).toBe(true))
    expect(screen.queryByRole('heading', { level: 1, name: 'Comunidades' })).not.toBeInTheDocument()
    expect(pedidos.some(p => p.caminho === '/comunidades')).toBe(false)
  })

  it('cria comunidade e ela aparece na lista', async () => {
    let lista: object[] = [AURORA]
    const pedidos = apiFalsa({
      'GET /comunidades': () => ({ corpo: lista }),
      'POST /comunidades': () => { lista = [AURORA, { ...BRISA, ativa: true }]; return { status: 201, corpo: { id: 'cm-b', nome: 'Vila Brisa', ativa: true } } },
    })
    montarLogado('/comunidades', CONTA_ADMIN)
    await userEvent.click(await screen.findByRole('button', { name: 'Nova comunidade' }))
    const janela = screen.getByRole('dialog', { name: 'Nova comunidade' })
    await userEvent.type(within(janela).getByLabelText('Nome da comunidade'), 'Vila Brisa')
    await userEvent.click(within(janela).getByRole('button', { name: 'Salvar' }))
    expect(await screen.findByRole('row', { name: /Vila Brisa/ })).toBeInTheDocument()
    expect(pedidos.find(p => p.metodo === 'POST')?.corpo).toEqual({ nome: 'Vila Brisa' })
  })

  it('erros 422 e 409 da criação aparecem na janela', async () => {
    let status = 422
    apiFalsa({
      'GET /comunidades': { corpo: [AURORA] },
      'POST /comunidades': () => (status === 422
        ? { status, corpo: { detail: 'Informe o nome da comunidade', erros: ['Informe o nome da comunidade'] } }
        : { status, corpo: { detail: 'Já existe uma comunidade com este nome' } }),
    })
    montarLogado('/comunidades', CONTA_ADMIN)
    await userEvent.click(await screen.findByRole('button', { name: 'Nova comunidade' }))
    const janela = screen.getByRole('dialog', { name: 'Nova comunidade' })
    await userEvent.click(within(janela).getByRole('button', { name: 'Salvar' }))
    expect(await within(janela).findByText('Informe o nome da comunidade')).toBeInTheDocument()
    status = 409
    await userEvent.type(within(janela).getByLabelText('Nome da comunidade'), 'Residencial Aurora')
    await userEvent.click(within(janela).getByRole('button', { name: 'Salvar' }))
    expect(await within(janela).findByText('Já existe uma comunidade com este nome')).toBeInTheDocument()
  })

  it('renomeia a comunidade', async () => {
    const pedidos = apiFalsa({
      'GET /comunidades': { corpo: [AURORA] },
      'PATCH /comunidades/cm-a': { corpo: { id: 'cm-a', nome: 'Aurora Nova', ativa: true } },
    })
    montarLogado('/comunidades', CONTA_ADMIN)
    await userEvent.click(within(await screen.findByRole('row', { name: /Residencial Aurora/ })).getByRole('button', { name: 'Renomear' }))
    const janela = screen.getByRole('dialog', { name: 'Renomear comunidade' })
    const campo = within(janela).getByLabelText('Nome da comunidade')
    expect(campo).toHaveValue('Residencial Aurora')
    await userEvent.clear(campo)
    await userEvent.type(campo, 'Aurora Nova')
    await userEvent.click(within(janela).getByRole('button', { name: 'Salvar' }))
    expect(pedidos.find(p => p.metodo === 'PATCH')?.corpo).toEqual({ nome: 'Aurora Nova' })
  })

  it('desativa (com confirmação) e ativa', async () => {
    let ativa = true
    const pedidos = apiFalsa({
      'GET /comunidades': () => ({ corpo: [{ ...AURORA, ativa }] }),
      'PATCH /comunidades/cm-a': p => { ativa = (p.corpo as { ativa: boolean }).ativa; return { corpo: { ...AURORA, ativa } } },
    })
    montarLogado('/comunidades', CONTA_ADMIN)
    await userEvent.click(within(await screen.findByRole('row', { name: /Residencial Aurora/ })).getByRole('button', { name: 'Desativar' }))
    await userEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Desativar' }))
    expect(await within(linha('Residencial Aurora')).findByText('Desativada')).toBeInTheDocument()
    await userEvent.click(within(linha('Residencial Aurora')).getByRole('button', { name: 'Ativar' }))
    expect(await within(linha('Residencial Aurora')).findByText('Ativa')).toBeInTheDocument()
    expect(pedidos.filter(p => p.metodo === 'PATCH').map(p => p.corpo)).toEqual([{ ativa: false }, { ativa: true }])
  })

  it('indica administrador por e-mail ou nome de usuário; 404 aparece na janela', async () => {
    let status = 404
    const pedidos = apiFalsa({
      'GET /comunidades': { corpo: [AURORA] },
      'POST /comunidades/cm-a/administradores': () => (status === 404
        ? { status, corpo: { detail: 'Conta não encontrada' } }
        : { status: 201, corpo: {} }),
    })
    montarLogado('/comunidades', CONTA_ADMIN)
    await userEvent.click(within(await screen.findByRole('row', { name: /Residencial Aurora/ })).getByRole('button', { name: 'Indicar administrador' }))
    const janela = screen.getByRole('dialog', { name: 'Indicar administrador' })
    await userEvent.type(within(janela).getByLabelText('E-mail ou nome de usuário'), 'ninguem')
    await userEvent.click(within(janela).getByRole('button', { name: 'Salvar' }))
    expect(await within(janela).findByText('Conta não encontrada')).toBeInTheDocument()
    status = 201
    const campo = within(janela).getByLabelText('E-mail ou nome de usuário')
    await userEvent.clear(campo)
    await userEvent.type(campo, 'ana@ex.com')
    await userEvent.click(within(janela).getByRole('button', { name: 'Salvar' }))
    expect(await screen.findByText('ana@ex.com agora é administrador da comunidade Residencial Aurora.')).toBeInTheDocument()
    expect(pedidos.filter(p => p.metodo === 'POST').at(-1)?.corpo).toEqual({ login: 'ana@ex.com' })
  })
})
