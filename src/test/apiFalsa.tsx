// Ajudantes de teste das telas: sessão logada + API simulada por rota.
import { render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { vi } from 'vitest'
import { guardarComunidade, guardarSessao } from '../api/cliente'
import { Rotas } from '../Rotas'
import { guardarConta, type ComunidadeDaConta, type Conta } from '../sessao/contexto'
import { SessaoProvider } from '../sessao/SessaoProvider'

const TODOS_OS_MODULOS = ['objetos', 'contatos', 'emprestimos', 'pontos_facultativos', 'peguei_emprestado']

export const COMUNIDADE_A: ComunidadeDaConta = { id: 'cm-a', nome: 'Residencial Aurora', papel: 'Membro', modulos: TODOS_OS_MODULOS }
export const COMUNIDADE_B: ComunidadeDaConta = { id: 'cm-b', nome: 'Vila Brisa', papel: 'Membro', modulos: ['objetos', 'contatos'] }
/** Uso pessoal: a conta é administradora da própria comunidade, que aparece como "Uso pessoal". */
export const COMUNIDADE_PESSOAL: ComunidadeDaConta = {
  id: 'cm-p', nome: 'Uso pessoal', papel: 'Administrador', modulos: TODOS_OS_MODULOS, pessoal: true, convidado: false,
}
/** Convidado: só "Peguei emprestado", sem participação; `nome` já vem como a API manda. */
export const COMUNIDADE_CONVIDADO: ComunidadeDaConta = {
  id: 'cm-v', nome: 'Empréstimos de victor', papel: 'Convidado', modulos: ['peguei_emprestado'], pessoal: true, convidado: true,
}
const SEM_PENDENTES: Conta['pendentes'] = []
/** Contas de teste começam sem telefone e sem avisos pelo WhatsApp. */
const SEM_WHATSAPP = { telefone: null, avisos_whatsapp: false }

/** Membro da comunidade A. */
export const CONTA_DONO: Conta = {
  id: 'c-dono', email: 'dono@ex.com', username: 'dono', administrador_plataforma: false,
  comunidades: [COMUNIDADE_A], pendentes: SEM_PENDENTES, ...SEM_WHATSAPP,
}
/** Administrador da plataforma e da comunidade A. */
export const CONTA_ADMIN: Conta = {
  id: 'c-admin', email: 'admin@ex.com', username: 'admin', administrador_plataforma: true,
  comunidades: [{ ...COMUNIDADE_A, papel: 'Administrador' }], pendentes: SEM_PENDENTES, ...SEM_WHATSAPP,
}
/** Membro de duas comunidades (A e B). */
export const CONTA_MEMBRO_2C: Conta = {
  id: 'c-dois', email: 'dois@ex.com', username: 'dois', administrador_plataforma: false,
  comunidades: [COMUNIDADE_A, COMUNIDADE_B], pendentes: SEM_PENDENTES, ...SEM_WHATSAPP,
}
/** Conta sem nenhuma comunidade aprovada (só pode ir para "Minhas comunidades"). */
export const CONTA_SEM_COMUNIDADE: Conta = {
  id: 'c-sem', email: 'sem@ex.com', username: 'sem', administrador_plataforma: false,
  comunidades: [], pendentes: [{ id: 'cm-b', nome: 'Vila Brisa' }], ...SEM_WHATSAPP,
}

/** Só uso pessoal (dono sem comunidade). */
export const CONTA_PESSOAL: Conta = {
  id: 'c-pessoal', email: 'pessoal@ex.com', username: 'pessoal', administrador_plataforma: false,
  comunidades: [COMUNIDADE_PESSOAL], pendentes: SEM_PENDENTES, ...SEM_WHATSAPP,
}
/** Só convidado: não participa de nenhuma comunidade, mas foi ligada a um contato de "victor". */
export const CONTA_CONVIDADO: Conta = {
  id: 'c-conv', email: 'conv@ex.com', username: 'conv', administrador_plataforma: false,
  comunidades: [COMUNIDADE_CONVIDADO], pendentes: SEM_PENDENTES, ...SEM_WHATSAPP,
}

/** Resposta de GET /participacoes com só o administrador da comunidade A (seletor "Trabalhando na conta"). */
export const PARTICIPACOES_ADMIN = {
  pendentes: [],
  membros: [{
    id: 'p-admin', conta_id: 'c-admin', username: 'admin', email: 'admin@ex.com',
    papel: 'Administrador', situacao: 'Aprovada', pedido_em: '2026-11-01T10:00:00Z',
  }],
}

/** Resposta simulada: corpo JSON e status (padrão 200); `imagem` = corpo de imagem (ex.: foto do objeto). */
export type Resposta = { status?: number; corpo?: unknown; imagem?: string }
/** Chave "MÉTODO /caminho" sem a query (ex.: "GET /objetos", "POST /emprestimos/e1/renovacoes"). */
export type Rotas = Record<string, Resposta | ((pedido: Pedido) => Resposta)>
export type Pedido = { metodo: string; caminho: string; query: URLSearchParams; corpo: unknown; cabecalhos: Headers }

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
    // JSON vira objeto; FormData (envio de arquivo) chega como está
    const corpo = typeof init?.body === 'string' ? JSON.parse(init.body) : init?.body instanceof FormData ? init.body : undefined
    const pedido = { metodo, caminho: url.pathname, query: url.searchParams, corpo, cabecalhos: new Headers(init?.headers) }
    pedidos.push(pedido)
    const chave = `${metodo} ${url.pathname}`
    const regra = rotas[chave]
    const r: Resposta = typeof regra === 'function' ? regra(pedido) : regra ?? { status: 404, corpo: { detail: `rota falsa não cadastrada: ${chave}` } }
    const status = r.status ?? 200
    if (r.imagem !== undefined) return new Response(r.imagem, { status, headers: { 'Content-Type': 'image/webp' } })
    return new Response(status === 204 || r.corpo === undefined ? null : JSON.stringify(r.corpo), {
      status,
      headers: { 'Content-Type': 'application/json' },
    })
  }))
  return pedidos
}

/**
 * Abre o sistema já logado (Dono, por padrão) no caminho dado, com todas as rotas reais.
 * A conta pode ter entradas `pessoal`/`convidado`; `comunidadeId` escolhe a comunidade (padrão: a primeira).
 */
export function montarLogado(caminho: string, conta: Conta = CONTA_DONO, comunidadeId?: string) {
  guardarSessao('token-teste', new Date(Date.now() + 3_600_000).toISOString())
  guardarConta(conta)
  guardarComunidade(comunidadeId ?? conta.comunidades[0]?.id ?? null)
  return render(
    <SessaoProvider>
      <MemoryRouter initialEntries={[caminho]}>
        <Rotas />
      </MemoryRouter>
    </SessaoProvider>,
  )
}

/** Abre o sistema sem ninguém logado no caminho dado (ex.: /simulador, ou uma tela que pede login). */
export function montarSemSessao(caminho: string) {
  return render(
    <SessaoProvider>
      <MemoryRouter initialEntries={[caminho]}>
        <Rotas />
      </MemoryRouter>
    </SessaoProvider>,
  )
}
