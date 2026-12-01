import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { ErroApi, MSG_SEM_SERVIDOR, api } from '../api/cliente'
import { useSessao } from '../sessao/contexto'
import { LadoMarca } from './LadoMarca'

const MSG_CONTA_CRIADA = 'Conta criada. Entre com o seu e-mail ou nome de usuário'

type Tipo = 'dono' | 'peguei_emprestado'

/** As duas escolhas da criação de conta: "Sou dono" → perfil Dono; "Peguei emprestado" → perfil Contato. */
const TIPOS: { valor: Tipo; titulo: string; descricao: string }[] = [
  { valor: 'dono', titulo: 'Sou dono', descricao: 'Quero controlar o que eu empresto' },
  { valor: 'peguei_emprestado', titulo: 'Peguei emprestado', descricao: 'Quero ver o que peguei emprestado e os prazos' },
]

/**
 * HU01 "Criar conta" (RN77): o visitante escolhe "Sou dono" ou "Peguei emprestado" (não há campo de perfil).
 * Em "Peguei emprestado", o código do convite (opcional) já liga a conta ao contato do dono.
 * As regras (RN02, RN74, confirmação, código) são conferidas pela API, que devolve todos os erros juntos.
 */
export function CriarConta() {
  const { conta } = useSessao()
  const navegar = useNavigate()
  const [erros, setErros] = useState<string[]>([])
  const [enviando, setEnviando] = useState(false)
  const [tipo, setTipo] = useState<Tipo>('dono')

  if (conta) return <Navigate to="/" replace />

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    const dados = new FormData(evento.currentTarget)
    const campo = (nome: string) => String(dados.get(nome) ?? '')
    const corpo: Record<string, string> = {
      email: campo('email').trim(),
      username: campo('username').trim(),
      senha: campo('senha'),
      confirmacao_senha: campo('confirmacao_senha'),
      tipo,
    }
    // O código só vai com "Peguei emprestado", e só se foi informado.
    const codigo = campo('codigo_convite').trim()
    if (tipo === 'peguei_emprestado' && codigo) corpo.codigo_convite = codigo
    setEnviando(true)
    try {
      await api('/auth/criar-conta', { metodo: 'POST', corpo })
      navegar('/entrar', { replace: true, state: { mensagem: MSG_CONTA_CRIADA } })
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
          <p className="sub">
            {tipo === 'dono'
              ? 'Crie a sua conta para registrar o seu acervo e os seus empréstimos.'
              : 'Crie a sua conta para ver o que pegou emprestado, de quem é e os prazos.'}
          </p>
          <form onSubmit={enviar} noValidate>
            <ul className="erros" role="alert">
              {erros.map(m => <li key={m}>{m}</li>)}
            </ul>
            <fieldset className="escolha-tipo">
              <legend>Como você vai usar o Empresta Aí?</legend>
              {TIPOS.map(t => (
                <label key={t.valor} className={tipo === t.valor ? 'opcao marcada' : 'opcao'}>
                  <input type="radio" name="tipo" value={t.valor} checked={tipo === t.valor} onChange={() => setTipo(t.valor)} />
                  <span className="texto-opcao">
                    <strong>{t.titulo}</strong>
                    <span className="dica-campo">{t.descricao}</span>
                  </span>
                </label>
              ))}
            </fieldset>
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
            {tipo === 'peguei_emprestado' && (
              <label>
                Código do convite (opcional)
                <input
                  type="text"
                  name="codigo_convite"
                  autoComplete="off"
                  autoCapitalize="characters"
                  spellCheck={false}
                  maxLength={20}
                  placeholder="XXXX-XXXX"
                  aria-describedby="dica-codigo"
                />
                <span className="dica-campo" id="dica-codigo">O dono gera o código no cadastro de contatos dele. Você também pode informá-lo depois.</span>
              </label>
            )}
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
