import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { guardarSessao, lerComunidade, lerSessao } from '../api/cliente'
import { guardarConta, useSessao, type Conta } from './contexto'
import { SessaoProvider } from './SessaoProvider'

const CONTA: Conta = {
  id: '1', email: 'dono@ex.com', username: 'dono', administrador_plataforma: false, pendentes: [],
  comunidades: [{ id: 'cm-a', nome: 'Residencial Aurora', papel: 'Membro', modulos: ['objetos'] }],
}

function Sonda() {
  const { conta, aviso, sair } = useSessao()
  return (
    <div>
      <p>conta: {conta?.email ?? 'nenhuma'}</p>
      <p>aviso: {aviso ?? 'nenhum'}</p>
      <button type="button" onClick={() => void sair()}>Sair</button>
    </div>
  )
}

describe('sessão', () => {
  const fetchFalso = vi.fn<typeof fetch>()
  beforeEach(() => {
    vi.stubGlobal('fetch', fetchFalso)
    sessionStorage.clear()
  })
  afterEach(() => {
    fetchFalso.mockReset()
    vi.unstubAllGlobals()
    vi.useRealTimers()
  })

  it('recupera a conta de uma sessão ainda válida', () => {
    guardarSessao('abc', new Date(Date.now() + 60_000).toISOString())
    guardarConta(CONTA)
    render(<SessaoProvider><Sonda /></SessaoProvider>)
    expect(screen.getByText('conta: dono@ex.com')).toBeInTheDocument()
  })

  it('sessão vencida no navegador: sem conta e com o aviso de expiração', () => {
    guardarSessao('abc', new Date(Date.now() - 1000).toISOString())
    guardarConta(CONTA)
    render(<SessaoProvider><Sonda /></SessaoProvider>)
    expect(screen.getByText('conta: nenhuma')).toBeInTheDocument()
    expect(screen.getByText('aviso: Sua sessão expirou. Entre novamente')).toBeInTheDocument()
  })

  it('volta sozinho para fora quando o prazo de 60 minutos passa sem uso', () => {
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval', 'Date'] })
    guardarSessao('abc', new Date(Date.now() + 60 * 60_000).toISOString())
    guardarConta(CONTA)
    render(<SessaoProvider><Sonda /></SessaoProvider>)
    expect(screen.getByText('conta: dono@ex.com')).toBeInTheDocument()
    act(() => { vi.advanceTimersByTime(60 * 60_000 + 20_000) })
    expect(screen.getByText('conta: nenhuma')).toBeInTheDocument()
    expect(screen.getByText('aviso: Sua sessão expirou. Entre novamente')).toBeInTheDocument()
  })

  it('sair avisa o servidor e limpa a sessão', async () => {
    guardarSessao('abc', new Date(Date.now() + 60_000).toISOString())
    guardarConta(CONTA)
    fetchFalso.mockResolvedValue(new Response(null, { status: 204 }))
    render(<SessaoProvider><Sonda /></SessaoProvider>)
    await userEvent.click(screen.getByRole('button', { name: 'Sair' }))
    expect(String(fetchFalso.mock.calls[0][0])).toMatch(/\/auth\/sair$/)
    expect(fetchFalso.mock.calls[0][1]?.method).toBe('POST')
    expect(screen.getByText('conta: nenhuma')).toBeInTheDocument()
    expect(screen.getByText('aviso: nenhum')).toBeInTheDocument()
    expect(lerSessao()).toBeNull()
  })

  it('entrar guarda a primeira comunidade da conta; sair a esquece', async () => {
    fetchFalso.mockResolvedValueOnce(new Response(JSON.stringify({
      access_token: 't', token_type: 'bearer', expira_em: new Date(Date.now() + 60_000).toISOString(), conta: CONTA,
    }), { status: 200, headers: { 'Content-Type': 'application/json' } }))
    function Entra() {
      const { entrar, sair } = useSessao()
      return (
        <>
          <button type="button" onClick={() => void entrar('dono', 'x')}>Entra</button>
          <button type="button" onClick={() => void sair()}>Sai</button>
        </>
      )
    }
    render(<SessaoProvider><Entra /></SessaoProvider>)
    await userEvent.click(screen.getByRole('button', { name: 'Entra' }))
    await vi.waitFor(() => expect(lerComunidade()).toBe('cm-a'))
    fetchFalso.mockResolvedValueOnce(new Response(null, { status: 204 }))
    await userEvent.click(screen.getByRole('button', { name: 'Sai' }))
    await vi.waitFor(() => expect(lerComunidade()).toBeNull())
  })

  it('sessão com comunidade guardada que a conta não tem volta para a primeira', () => {
    guardarSessao('abc', new Date(Date.now() + 60_000).toISOString())
    guardarConta(CONTA)
    sessionStorage.setItem('emprestaAi.comunidade', 'cm-velha')
    render(<SessaoProvider><Sonda /></SessaoProvider>)
    expect(lerComunidade()).toBe('cm-a')
  })

  it('entrar prefere a última comunidade usada, se ainda for da conta (RN102)', async () => {
    const conta: Conta = {
      ...CONTA,
      comunidades: [...CONTA.comunidades, { id: 'cm-b', nome: 'Vila Brisa', papel: 'Membro', modulos: ['objetos'] }],
    }
    localStorage.setItem('emprestaAi.ultimaComunidade.1', 'cm-b')
    fetchFalso.mockResolvedValueOnce(new Response(JSON.stringify({
      access_token: 't', token_type: 'bearer', expira_em: new Date(Date.now() + 60_000).toISOString(), conta,
    }), { status: 200, headers: { 'Content-Type': 'application/json' } }))
    function Entra() {
      const { entrar } = useSessao()
      return <button type="button" onClick={() => void entrar('dono', 'x')}>Entrar</button>
    }
    render(<SessaoProvider><Entra /></SessaoProvider>)
    await userEvent.click(screen.getByRole('button', { name: 'Entrar' }))
    expect(lerComunidade()).toBe('cm-b')
    localStorage.removeItem('emprestaAi.ultimaComunidade.1')
  })
})
