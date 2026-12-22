import { useRef, useState, type FormEvent } from 'react'
import { ErroApi, MSG_SEM_SERVIDOR, api } from '../api/cliente'
import { ListaAvisos, type ListaAvisosWhatsapp } from '../componentes/AvisosWhatsapp'
import { ListaErros } from '../componentes/Modal'
import { Avatar, CabecalhoPagina, Esqueleto } from '../componentes/Visual'
import { useAviso } from '../contexto/aviso'
import { useSessao, type Conta } from '../sessao/contexto'
import '../estilos/minha-conta.css'
import { formatarCpf, mascararCpf } from '../util/cpf'
import { formatarTelefone, telefoneParaCampo } from '../util/telefone'
import { useDados } from '../util/useDados'

const MSG_SALVO = 'Dados salvos'
const MSG_SENHA_ALTERADA = 'Senha alterada. As outras sessões abertas da sua conta foram encerradas.'

/** GET /whatsapp/situacao (RN149): situação do canal de avisos neste servidor. */
type SituacaoCanal = { modo: 'desligado' | 'simulador' | 'waha'; canal: 'desligado' | 'ok' | 'fora' | 'pausado'; desde: string | null }

/** Nota sobre o canal (RN149); com o canal funcionando, nada. */
const NOTA_CANAL: Record<SituacaoCanal['canal'], string | null> = {
  ok: null,
  fora: 'Os avisos pelo WhatsApp estão fora do ar no momento. As mensagens ficam guardadas e saem quando o canal voltar.',
  pausado: 'Os envios pelo WhatsApp estão pausados por alguns minutos para evitar bloqueio.',
  desligado: 'Os avisos pelo WhatsApp não estão ligados neste servidor.',
}

/** "Últimos avisos para o seu número" (RN150): GET /auth/eu/avisos-whatsapp, os 20 mais recentes. */
function UltimosAvisos() {
  const avisos = useDados<ListaAvisosWhatsapp>('/auth/eu/avisos-whatsapp')
  return (
    <div className="ultimos-avisos">
      <h3 id="titulo-ultimos-avisos">Últimos avisos para o seu número</h3>
      {avisos.erro && <ListaErros erros={avisos.erro} />}
      {avisos.dados && (avisos.dados.itens.length
        ? <ListaAvisos itens={avisos.dados.itens} />
        : <p className="vazio">Nenhum aviso ainda.</p>)}
    </div>
  )
}

/** Cartão "Alterar senha" (HU40, RN140): POST /auth/senha com a senha atual. A sessão desta tela
 * continua (o token novo chega em X-Token, como em qualquer resposta); as outras acabam. */
function AlterarSenha() {
  const avisar = useAviso()
  const formulario = useRef<HTMLFormElement>(null)
  const [erros, setErros] = useState<string[]>([])
  const [enviando, setEnviando] = useState(false)

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    const dados = new FormData(evento.currentTarget)
    const corpo = {
      senha_atual: String(dados.get('senha_atual') ?? ''),
      nova_senha: String(dados.get('nova_senha') ?? ''),
      confirmacao_senha: String(dados.get('confirmacao_senha') ?? ''),
    }
    setEnviando(true)
    setErros([])
    try {
      await api('/auth/senha', { metodo: 'POST', corpo, semComunidade: true })
      formulario.current?.reset()
      avisar(MSG_SENHA_ALTERADA)
    } catch (erro) {
      setErros(erro instanceof ErroApi ? erro.mensagens : [MSG_SEM_SERVIDOR])
    } finally {
      setEnviando(false)
    }
  }

  return (
    <section className="cartao" aria-labelledby="titulo-senha">
      <h2 id="titulo-senha">Alterar senha</h2>
      <p className="dica">
        Informe a senha atual e a nova, com 8 a 72 caracteres. Depois da troca, você continua conectado aqui e as outras
        sessões abertas da sua conta são encerradas.
      </p>
      <form ref={formulario} onSubmit={enviar} noValidate>
        <ListaErros erros={erros} />
        <label>
          Senha atual
          <input type="password" name="senha_atual" autoComplete="current-password" />
        </label>
        <label>
          Nova senha
          <input type="password" name="nova_senha" autoComplete="new-password" />
        </label>
        <label>
          Confirme a nova senha
          <input type="password" name="confirmacao_senha" autoComplete="new-password" />
        </label>
        <div className="minha-conta-botoes">
          <button type="submit" className="prim" disabled={enviando}>{enviando ? 'Alterando…' : 'Alterar senha'}</button>
        </div>
      </form>
    </section>
  )
}

/** Cartão "Dados pessoais" (HU41, RN141, RN143): nome completo, apelido e CPF, com PATCH /auth/eu próprio. */
function DadosPessoais({ conta, aoSalvar }: { conta: Conta; aoSalvar(nova: Conta): void }) {
  const avisar = useAviso()
  const [erros, setErros] = useState<string[]>([])
  const [enviando, setEnviando] = useState(false)

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    const dados = new FormData(evento.currentTarget)
    const campo = (nome: string) => String(dados.get(nome) ?? '').trim()
    const corpo = { nome_completo: campo('nome_completo'), apelido: campo('apelido'), cpf: campo('cpf') }
    setEnviando(true)
    setErros([])
    try {
      const nova = await api<Conta>('/auth/eu', { metodo: 'PATCH', corpo, semComunidade: true })
      aoSalvar(nova)
      avisar(MSG_SALVO)
    } catch (erro) {
      setErros(erro instanceof ErroApi ? erro.mensagens : [MSG_SEM_SERVIDOR])
    } finally {
      setEnviando(false)
    }
  }

  return (
    <section className="cartao" aria-labelledby="titulo-pessoais">
      <h2 id="titulo-pessoais">Dados pessoais</h2>
      {conta.nome_completo ? (
        <p className="dica">
          Quem empresta para você e tem o seu contato ligado à sua conta passa a ver o seu apelido (ou o primeiro nome) e o
          nome completo. O CPF só você vê.
        </p>
      ) : (
        <p className="minha-conta-pendente" role="note">Preencha o seu nome completo.</p>
      )}
      {/* key: depois de salvar, o formulário mostra o que a API guardou */}
      <form key={`${conta.nome_completo ?? ''}|${conta.apelido ?? ''}|${conta.cpf ?? ''}`} onSubmit={enviar} noValidate>
        <ListaErros erros={erros} />
        <label>
          Nome completo
          <input type="text" name="nome_completo" autoComplete="name" maxLength={100} defaultValue={conta.nome_completo ?? ''} />
        </label>
        <label>
          Apelido (opcional)
          <span className="dica-campo">Como você quer ser chamado. Sem apelido, usamos o primeiro nome.</span>
          <input type="text" name="apelido" autoComplete="nickname" maxLength={30} defaultValue={conta.apelido ?? ''} />
        </label>
        <label>
          CPF
          <span className="dica-campo">Opcional. Só você vê.</span>
          <input
            type="text"
            name="cpf"
            className="campo-cpf"
            inputMode="numeric"
            autoComplete="off"
            maxLength={14}
            placeholder="000.000.000-00"
            defaultValue={formatarCpf(conta.cpf)}
          />
        </label>
        <div className="minha-conta-botoes">
          <button type="submit" className="prim" disabled={enviando}>{enviando ? 'Salvando…' : 'Salvar dados pessoais'}</button>
        </div>
      </form>
    </section>
  )
}

/** "Minha conta": dados pessoais, telefone e consentimento dos avisos pelo WhatsApp (PATCH /auth/eu) e troca da senha. */
export function MinhaConta() {
  const { atualizarConta } = useSessao()
  const avisar = useAviso()
  const eu = useDados<Conta>('/auth/eu')
  const situacao = useDados<SituacaoCanal>('/whatsapp/situacao')
  const notaCanal = situacao.dados ? NOTA_CANAL[situacao.dados.canal] ?? null : null
  const [erros, setErros] = useState<string[]>([])
  const [enviando, setEnviando] = useState(false)
  // Conta devolvida pelo último salvamento; vale mais que a carregada.
  const [salva, setSalva] = useState<Conta | null>(null)
  const conta = salva ?? eu.dados

  function guardar(nova: Conta) {
    setSalva(nova)
    atualizarConta(nova)
  }

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    const dados = new FormData(evento.currentTarget)
    const corpo = {
      telefone: String(dados.get('telefone') ?? '').trim(),
      avisos_whatsapp: dados.get('avisos_whatsapp') === 'on',
    }
    setEnviando(true)
    setErros([])
    try {
      const nova = await api<Conta>('/auth/eu', { metodo: 'PATCH', corpo, semComunidade: true })
      guardar(nova)
      avisar(MSG_SALVO)
    } catch (erro) {
      setErros(erro instanceof ErroApi ? erro.mensagens : [MSG_SEM_SERVIDOR])
    } finally {
      setEnviando(false)
    }
  }

  return (
    <>
      <CabecalhoPagina icone="contas" titulo="Minha conta" subtitulo="Seus dados pessoais e de acesso, a senha e os avisos pelo WhatsApp" />
      {eu.erro && <ListaErros erros={eu.erro} />}
      {!conta && !eu.erro && <div className="cartao"><Esqueleto linhas={3} /></div>}
      {conta && (
        <div className="minha-conta">
          <section className="cartao minha-conta-dados" aria-label="Dados de acesso">
            <Avatar nome={conta.nome_completo || conta.username || conta.email} tamanho="g" />
            <div className="minha-conta-texto">
              {conta.nome_completo && <p className="minha-conta-nome">{conta.nome_completo}</p>}
              <p className="minha-conta-usuario">{conta.username}</p>
              <p className="minha-conta-email">{conta.email}</p>
              {conta.telefone && <p className="minha-conta-telefone">{formatarTelefone(conta.telefone)}</p>}
              {conta.cpf && <p className="minha-conta-cpf">CPF {mascararCpf(conta.cpf)}</p>}
            </div>
          </section>

          <div className="minha-conta-cartoes">
            <DadosPessoais conta={conta} aoSalvar={guardar} />
            <section className="cartao" aria-labelledby="titulo-avisos">
              <h2 id="titulo-avisos">Avisos pelo WhatsApp</h2>
              {notaCanal && <p className="nota-canal" role="note">{notaCanal}</p>}
              <p className="dica">
                Com os avisos ligados, você recebe uma mensagem quando um empréstimo seu é registrado, renovado, devolvido ou
                cancelado, quando alguém pede um objeto seu, e um lembrete 2 dias antes do prazo e se atrasar (das 9h às 20h).
                Responda MENU para ver as opções e SAIR para parar de receber.
              </p>
              {/* key: depois de salvar, o formulário mostra o que a API guardou */}
              <form key={`${conta.telefone ?? ''}|${conta.avisos_whatsapp ?? false}`} onSubmit={enviar} noValidate>
                <ListaErros erros={erros} />
                <label>
                  Telefone (WhatsApp)
                  <span className="dica-campo">Com DDD. Deixe em branco para não informar.</span>
                  <input
                    type="tel"
                    name="telefone"
                    autoComplete="tel"
                    defaultValue={telefoneParaCampo(conta.telefone)}
                    placeholder="(11) 98765-4321"
                  />
                </label>
                <label className="check">
                  <input type="checkbox" name="avisos_whatsapp" defaultChecked={conta.avisos_whatsapp ?? false} />
                  Quero receber avisos pelo WhatsApp
                </label>
                <div className="minha-conta-botoes">
                  <button type="submit" className="prim" disabled={enviando}>{enviando ? 'Salvando…' : 'Salvar'}</button>
                </div>
              </form>
              <UltimosAvisos />
            </section>
            <AlterarSenha />
          </div>
        </div>
      )}
    </>
  )
}
