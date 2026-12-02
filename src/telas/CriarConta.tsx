import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { ErroApi, MSG_SEM_SERVIDOR, api } from '../api/cliente'
import { BuscaComunidade, type Comunidade } from '../componentes/BuscaComunidade'
import { useSessao } from '../sessao/contexto'
import { LadoMarca } from './LadoMarca'

/**
 * HU01 "Criar conta": e-mail, nome de usuário, senha, confirmação e a Comunidade (busca).
 * A conta nasce com participação Pendente; as regras são conferidas pela API, que devolve todos os erros juntos.
 */
export function CriarConta() {
  const { conta } = useSessao()
  const navegar = useNavigate()
  const [erros, setErros] = useState<string[]>([])
  const [enviando, setEnviando] = useState(false)
  const [comunidade, setComunidade] = useState<Comunidade | null>(null)

  if (conta) return <Navigate to="/" replace />

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    const dados = new FormData(evento.currentTarget)
    const campo = (nome: string) => String(dados.get(nome) ?? '')
    const corpo = {
      email: campo('email').trim(),
      username: campo('username').trim(),
      senha: campo('senha'),
      confirmacao_senha: campo('confirmacao_senha'),
      comunidade_id: comunidade?.id ?? '',
    }
    setEnviando(true)
    try {
      await api('/auth/criar-conta', { metodo: 'POST', corpo })
      const nome = comunidade?.nome ?? ''
      navegar('/entrar', { replace: true, state: { mensagem: `Cadastro enviado. Aguarde a aprovação do administrador da comunidade ${nome}.` } })
    } catch (erro) {
      setErros(erro instanceof ErroApi ? erro.mensagens : [MSG_SEM_SERVIDOR])
      setEnviando(false)
    }
  }

  return (
    <div className="auth-tela">
      <LadoMarca />
      <section className="auth-form">
        <div className="caixa">
          <h1>Criar conta</h1>
          <p className="sub">Crie a sua conta e peça para participar de uma comunidade.</p>
          <form onSubmit={enviar} noValidate>
            <ul className="erros" role="alert">
              {erros.map(m => <li key={m}>{m}</li>)}
            </ul>
            <label>
              E-mail
              <input type="email" name="email" autoComplete="email" required />
            </label>
            <label>
              Nome de usuário
              <span className="dica-campo">De 3 a 30 caracteres: letras sem acento, números, ponto, hífen ou sublinhado</span>
              <input type="text" name="username" autoComplete="username" autoCapitalize="none" spellCheck={false} maxLength={30} required />
            </label>
            <label>
              Senha (mínimo de 8 caracteres)
              <input type="password" name="senha" autoComplete="new-password" required />
            </label>
            <label>
              Confirme a senha
              <input type="password" name="confirmacao_senha" autoComplete="new-password" required />
            </label>
            <BuscaComunidade escolhida={comunidade} aoEscolher={setComunidade} />
            <button type="submit" className="prim" disabled={enviando}>
              {enviando ? 'Criando…' : 'Criar conta'}
            </button>
            <p className="troca">Já tem conta? <Link to="/entrar">Entrar</Link></p>
          </form>
        </div>
      </section>
    </div>
  )
}
