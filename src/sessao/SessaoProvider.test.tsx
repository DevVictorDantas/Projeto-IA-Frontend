import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { guardarSessao, lerSessao } from '../api/cliente'
import { guardarConta, useSessao, type Conta } from './contexto'
import { SessaoProvider } from './SessaoProvider'

const CONTA: Conta = { id: '1', email: 'dono@ex.com', username: 'dono', perfil: 'Dono' }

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
})
