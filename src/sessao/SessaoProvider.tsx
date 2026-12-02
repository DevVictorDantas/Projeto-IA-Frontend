import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import {
  MSG_SESSAO_EXPIRADA,
  aoExpirar,
  api,
  guardarComunidade,
  lerComunidade,
  expirarSeVencida,
  guardarSessao,
  lerSessao,
  limparSessao,
  sessaoVencida,
} from '../api/cliente'
import { limparFotos } from '../util/fotos'
import { ContextoSessao, guardarConta, lerConta, lerUltimaComunidade, limparConta, type Conta, type Sessao } from './contexto'

type RespostaEntrar = { access_token: string; expira_em: string; conta: Conta }

/** De quanto em quanto tempo conferir se a sessão venceu sem uso (RN76). */
const CONFERIR_A_CADA_MS = 15_000

const CHAVE_CONTA_TRABALHO = 'emprestaAi.contaTrabalho'

/** A comunidade guardada precisa ser uma das da conta; senão, vale a primeira (ou nenhuma). */
function acertarComunidade(conta: Conta | null): void {
  const guardada = lerComunidade()
  if (!conta) return guardarComunidade(null)
  if (guardada && conta.comunidades.some(c => c.id === guardada)) return
  const ultima = lerUltimaComunidade(conta.id)
  if (ultima && conta.comunidades.some(c => c.id === ultima)) return guardarComunidade(ultima)
  guardarComunidade(conta.comunidades[0]?.id ?? null)
}

function esquecerComunidade(): void {
  guardarComunidade(null)
  try {
    sessionStorage.removeItem(CHAVE_CONTA_TRABALHO)
  } catch {
    // nada a limpar
  }
}

function estadoInicial(): { conta: Conta | null; aviso: string | null } {
  const sessao = lerSessao()
  const conta = lerConta()
  if (!sessao || !conta) return { conta: null, aviso: null }
  if (sessaoVencida(sessao)) {
    limparSessao()
    limparConta()
    esquecerComunidade()
    return { conta: null, aviso: MSG_SESSAO_EXPIRADA }
  }
  acertarComunidade(conta)
  return { conta, aviso: null }
}

export function SessaoProvider({ children }: { children: ReactNode }) {
  const [estado, setEstado] = useState(estadoInicial)

  // Fim da sessão vindo do cliente da API (401 ou prazo vencido): volta para a tela de entrar.
  useEffect(
    () =>
      aoExpirar(mensagem => {
        limparConta()
        limparFotos()
        esquecerComunidade()
        setEstado({ conta: null, aviso: mensagem })
      }),
    [],
  )

  // RN76: sem nenhum pedido por 60 minutos, a sessão acaba sozinha, mesmo com a tela parada.
  useEffect(() => {
    if (!estado.conta) return
    const relogio = setInterval(() => expirarSeVencida(), CONFERIR_A_CADA_MS)
    return () => clearInterval(relogio)
  }, [estado.conta])

  const entrar = useCallback(async (login: string, senha: string) => {
    limparSessao()
    guardarComunidade(null) // o login não leva X-Comunidade
    const r = await api<RespostaEntrar>('/auth/entrar', { metodo: 'POST', corpo: { login, senha } })
    guardarSessao(r.access_token, r.expira_em)
    guardarConta(r.conta)
    acertarComunidade(r.conta)
    setEstado({ conta: r.conta, aviso: null })
  }, [])

  const sair = useCallback(async () => {
    try {
      await api('/auth/sair', { metodo: 'POST' })
    } catch {
      // mesmo sem resposta do servidor, a sessão local acaba
    } finally {
      limparSessao()
      limparConta()
      esquecerComunidade()
      limparFotos()  // as fotos (RN79) não ficam na memória para a próxima conta
      setEstado({ conta: null, aviso: null })
    }
  }, [])

  const atualizarConta = useCallback((conta: Conta) => {
    guardarConta(conta)
    acertarComunidade(conta)
    setEstado(atual => ({ ...atual, conta }))
  }, [])

  const valor = useMemo<Sessao>(() => ({ ...estado, entrar, sair, atualizarConta }), [estado, entrar, sair, atualizarConta])
  return <ContextoSessao value={valor}>{children}</ContextoSessao>
}
