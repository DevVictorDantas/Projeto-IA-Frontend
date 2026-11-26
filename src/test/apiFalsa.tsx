// Ajudantes de teste das telas: sessão logada + API simulada por rota.
import { render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { vi } from 'vitest'
import { guardarSessao } from '../api/cliente'
import { Rotas } from '../Rotas'
import { guardarConta, type Perfil } from '../sessao/contexto'
import { SessaoProvider } from '../sessao/SessaoProvider'

export const CONTA_DONO = { id: 'c-dono', email: 'dono@ex.com', username: 'dono', perfil: 'Dono' as Perfil }
export const CONTA_ADMIN = { id: 'c-admin', email: 'admin@ex.com', username: 'admin', perfil: 'Administrador' as Perfil }

/** Resposta simulada: corpo JSON e status (padrão 200). */
export type Resposta = { status?: number; corpo?: unknown }
/** Chave "MÉTODO /caminho" sem a query (ex.: "GET /objetos", "POST /emprestimos/e1/renovacoes"). */
export type Rotas = Record<string, Resposta | ((pedido: Pedido) => Resposta)>
export type Pedido = { metodo: string; caminho: string; query: URLSearchParams; corpo: unknown }

/**
 * Troca o fetch global por uma API falsa. Devolve a lista de pedidos feitos, na ordem.
 * Rota não cadastrada responde 404 {"detail": "rota falsa não cadastrada: ..."}.
 * Chame `vi.unstubAllGlobals()` no afterEach.
 */
export function apiFalsa(rotas: Rotas): Pedido[] {
  const pedidos: Pedido[] = []
  vi.stubGlobal('fetch', vi.fn(async (entrada: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(String(entrada))
    const metodo = init?.method ?? 'GET'
    const corpo = typeof init?.body === 'string' ? JSON.parse(init.body) : undefined
    const pedido = { metodo, caminho: url.pathname, query: url.searchParams, corpo }
    pedidos.push(pedido)
    const chave = `${metodo} ${url.pathname}`
    const regra = rotas[chave]
    const r: Resposta = typeof regra === 'function' ? regra(pedido) : regra ?? { status: 404, corpo: { detail: `rota falsa não cadastrada: ${chave}` } }
    const status = r.status ?? 200
    return new Response(status === 204 || r.corpo === undefined ? null : JSON.stringify(r.corpo), {
      status,
      headers: { 'Content-Type': 'application/json' },
    })
  }))
  return pedidos
}

/** Abre o sistema já logado (Dono, por padrão) no caminho dado, com todas as rotas reais. */
export function montarLogado(caminho: string, conta = CONTA_DONO) {
  guardarSessao('token-teste', new Date(Date.now() + 3_600_000).toISOString())
  guardarConta(conta)
  return render(
    <SessaoProvider>
      <MemoryRouter initialEntries={[caminho]}>
        <Rotas />
      </MemoryRouter>
    </SessaoProvider>,
  )
}
