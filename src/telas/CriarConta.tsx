import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { ErroApi, MSG_SEM_SERVIDOR, api, guardarComunidade } from '../api/cliente'
import { BuscaComunidade, type Comunidade } from '../componentes/BuscaComunidade'
import { Icone, type NomeIcone } from '../componentes/Icone'
import { guardarUltimaComunidade, useSessao } from '../sessao/contexto'
import '../estilos/comunidade.css'
import { LadoMarca } from './LadoMarca'

type Modo = 'pessoal' | 'convite' | 'comunidade'
type RespostaCriar = { id?: string; comunidade?: { id: string; nome: string } }

const MODOS: { modo: Modo; titulo: string; explicacao: string; icone: NomeIcone }[] = [
  { modo: 'pessoal', titulo: 'Quero controlar meus empréstimos', explicacao: 'Só você usa. Não precisa entrar em nenhuma comunidade.', icone: 'objetos' },
  { modo: 'convite', titulo: 'Recebi um código de convite', explicacao: 'Alguém me emprestou algo e quero acompanhar e informar a devolução.', icone: 'pegueiEmprestado' },
  { modo: 'comunidade', titulo: 'Quero entrar numa comunidade', explicacao: 'Faço parte de um grupo (condomínio, clube, escola) e peço para participar.', icone: 'comunidade' },
]

/**
 * HU01 "Criar conta": o modo de uso (uso pessoal, código de convite ou comunidade), e-mail, nome de usuário,
 * nome completo, apelido e CPF (RN141, RN143), senha e confirmação. Na comunidade, a conta nasce com participação Pendente; nos outros modos já entra.
 * As regras são conferidas pela API, que devolve todos os erros juntos.
 */
export function CriarConta() {
  const { conta, entrar } = useSessao()
  // Uso pessoal é o caminho mais comum: já vem marcado (D71).
  const [modo, setModo] = useState<Modo>('pessoal')
  const navegar = useNavigate()
  const [erros, setErros] = useState<string[]>([])
  const [enviando, setEnviando] = useState(false)
  const [comunidade, setComunidade] = useState<Comunidade | null>(null)

  if (conta) return <Navigate to="/" replace />

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    const dados = new FormData(evento.currentTarget)
    const campo = (nome: string) => String(dados.get(nome) ?? '')
    const comuns = {
      email: campo('email').trim(),
      username: campo('username').trim(),
      nome_completo: campo('nome_completo').trim(),
      apelido: campo('apelido').trim(),
      cpf: campo('cpf').trim(),
      senha: campo('senha'),
      confirmacao_senha: campo('confirmacao_senha'),
    }
    const corpo =
      modo === 'comunidade' ? { ...comuns, modo, comunidade_id: comunidade?.id ?? '' }
      : modo === 'convite' ? { ...comuns, modo, codigo_convite: campo('codigo_convite').trim() }
      : { ...comuns, modo }
    setEnviando(true)
    try {
      const r = await api<RespostaCriar>('/auth/criar-conta', { metodo: 'POST', corpo })
      if (modo === 'comunidade') {
        const nome = comunidade?.nome ?? ''
        navegar('/entrar', { replace: true, state: { mensagem: `Cadastro enviado. Aguarde a aprovação do administrador da comunidade ${nome}.` } })
        return
      }
      // Uso pessoal e convite: a conta já tem acesso, então entra direto.
      try {
        await entrar(comuns.username, comuns.senha)
      } catch {
        navegar('/entrar', { replace: true, state: { mensagem: 'Conta criada. Entre com o seu nome de usuário e a senha.' } })
        return
      }
      if (modo === 'convite' && r.comunidade) {
        guardarComunidade(r.comunidade.id)
        if (r.id) guardarUltimaComunidade(r.id, r.comunidade.id)
        navegar('/peguei-emprestado', { replace: true })
      } else {
        navegar('/', { replace: true })
      }
    } catch (erro) {
      setErros(erro instanceof ErroApi ? erro.mensagens : [MSG_SEM_SERVIDOR])
      setEnviando(false)
    }
  }

  const opcao = (m: (typeof MODOS)[number]) => (
    <label key={m.modo} className={`opcao-modo ${m.modo === 'pessoal' ? 'principal' : 'secundaria'}`}>
      <input type="radio" name="modo" value={m.modo} checked={modo === m.modo} onChange={() => { setModo(m.modo); setErros([]) }} />
      <span className="icone-modo" aria-hidden="true"><Icone nome={m.icone} /></span>
      <span className="texto"><strong>{m.titulo}</strong><small>{m.explicacao}</small></span>
    </label>
  )

  return (
    <div className="auth-tela">
      <LadoMarca />
      <section className="auth-form">
        <div className="caixa caixa-auth">
          <h1>Criar conta</h1>
          <p className="sub">Escolha como você quer usar o Empresta Aí e crie a sua conta.</p>
          <form onSubmit={enviar} noValidate>
            <ul className="erros" role="alert">
              {erros.map(m => <li key={m}>{m}</li>)}
            </ul>
            <fieldset className="modos">
              <legend>Como você quer usar?</legend>
              {/* O modo pessoal vem primeiro e em destaque; convite e comunidade ficam como opções secundárias. */}
              {MODOS.slice(0, 1).map(opcao)}
              <p className="modos-outros">Ou, se for o seu caso:</p>
              {MODOS.slice(1).map(opcao)}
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
            {/* RN141 e RN143: dados pessoais, nos 3 modos, logo depois do nome de usuário */}
            <label>
              Nome completo
              <input type="text" name="nome_completo" autoComplete="name" maxLength={100} required />
            </label>
            <label>
              Apelido (opcional)
              <span className="dica-campo">Como você quer ser chamado. Sem apelido, usamos o primeiro nome.</span>
              <input type="text" name="apelido" autoComplete="nickname" maxLength={30} />
            </label>
            <label>
              CPF
              <span className="dica-campo">Opcional. Só você vê.</span>
              <input type="text" name="cpf" inputMode="numeric" autoComplete="off" maxLength={14} placeholder="000.000.000-00" />
            </label>
            <label>
              Senha (mínimo de 8 caracteres)
              <input type="password" name="senha" autoComplete="new-password" required />
            </label>
            <label>
              Confirme a senha
              <input type="password" name="confirmacao_senha" autoComplete="new-password" required />
            </label>
            {modo === 'convite' && (
              <label>
                Código do convite
                <span className="dica-campo">O dono do empréstimo gera o código no cadastro de contatos dele e manda para você.</span>
                <input type="text" name="codigo_convite" autoComplete="off" autoCapitalize="characters" spellCheck={false} maxLength={20} placeholder="XXXX-XXXX" />
              </label>
            )}
            {modo === 'comunidade' && <BuscaComunidade escolhida={comunidade} aoEscolher={setComunidade} />}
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
