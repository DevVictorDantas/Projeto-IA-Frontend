import { useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { ErroApi, MSG_SEM_SERVIDOR } from '../api/cliente'
import { useSessao } from '../sessao/contexto'
import { LadoMarca } from './LadoMarca'

// LACUNA: a espec não define mensagem para login ou senha em branco; segue o padrão "Informe…".
const MSG_SEM_LOGIN = 'Informe o e-mail ou nome de usuário'
const MSG_SEM_SENHA = 'Informe a senha'

/** HU01 — Acessar o sistema, com o link para o visitante criar a própria conta (RN77). */
export function Entrar() {
  const { conta, aviso, entrar } = useSessao()
  const navegar = useNavigate()
  const estado = useLocation().state as { de?: string; mensagem?: string } | null
  const destino = estado?.de ?? '/'
  const [erros, setErros] = useState<string[]>([])
  const [enviando, setEnviando] = useState(false)

  if (conta) return <Navigate to={destino} replace />

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    const dados = new FormData(evento.currentTarget)
    const login = String(dados.get('login') ?? '').trim()
    const senha = String(dados.get('senha') ?? '')
    const faltando = [!login && MSG_SEM_LOGIN, !senha && MSG_SEM_SENHA].filter((m): m is string => !!m)
    if (faltando.length) {
      setErros(faltando)
      return
    }
    setEnviando(true)
    try {
      await entrar(login, senha)
      navegar(destino, { replace: true })
    } catch (erro) {
      setErros(erro instanceof ErroApi ? erro.mensagens : [MSG_SEM_SERVIDOR])
      setEnviando(false)
    }
  }

  // Erro desta tentativa tem prioridade; senão, o motivo de ter voltado para cá (ex.: sessão expirada).
  const mensagens = erros.length ? erros : aviso ? [aviso] : []

  return (
    <div className="auth-tela">
      <LadoMarca />
      <section className="auth-form">
        <div className="caixa caixa-auth">
          <h1>Entrar</h1>
          <p className="sub">Acesse o seu acervo com o e-mail ou o nome de usuário.</p>
          {estado?.mensagem && !mensagens.length && <p className="aviso ok" role="status">{estado.mensagem}</p>}
          <form onSubmit={enviar} noValidate>
            <ul className="erros" role="alert">
              {mensagens.map(m => <li key={m}>{m}</li>)}
            </ul>
            <label>
              E-mail ou nome de usuário
              <input type="text" name="login" autoComplete="username" autoCapitalize="none" spellCheck={false} required />
            </label>
            <label>
              Senha
              <input type="password" name="senha" autoComplete="current-password" required />
            </label>
            <button type="submit" className="prim" disabled={enviando}>
              {enviando ? 'Entrando…' : 'Entrar'}
            </button>
            <p className="troca">Ainda não tem conta? <Link to="/criar-conta">Criar conta</Link></p>
          </form>
        </div>
      </section>
    </div>
  )
}
