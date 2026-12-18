import { useState, type FormEvent } from 'react'
import { ErroApi, MSG_SEM_SERVIDOR, api } from '../api/cliente'
import { ListaErros } from '../componentes/Modal'
import { Avatar, CabecalhoPagina, Esqueleto } from '../componentes/Visual'
import { useAviso } from '../contexto/aviso'
import { useSessao, type Conta } from '../sessao/contexto'
import '../estilos/minha-conta.css'
import { formatarTelefone, telefoneParaCampo } from '../util/telefone'
import { useDados } from '../util/useDados'

const MSG_SALVO = 'Dados salvos'

/** "Minha conta": telefone e consentimento dos avisos pelo WhatsApp (PATCH /auth/eu). */
export function MinhaConta() {
  const { atualizarConta } = useSessao()
  const avisar = useAviso()
  const eu = useDados<Conta>('/auth/eu')
  const [erros, setErros] = useState<string[]>([])
  const [enviando, setEnviando] = useState(false)
  // Conta devolvida pelo último salvamento; vale mais que a carregada.
  const [salva, setSalva] = useState<Conta | null>(null)
  const conta = salva ?? eu.dados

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
      setSalva(nova)
      atualizarConta(nova)
      avisar(MSG_SALVO)
    } catch (erro) {
      setErros(erro instanceof ErroApi ? erro.mensagens : [MSG_SEM_SERVIDOR])
    } finally {
      setEnviando(false)
    }
  }

  return (
    <>
      <CabecalhoPagina icone="contas" titulo="Minha conta" subtitulo="Seus dados de acesso e os avisos pelo WhatsApp" />
      {eu.erro && <ListaErros erros={eu.erro} />}
      {!conta && !eu.erro && <div className="cartao"><Esqueleto linhas={3} /></div>}
      {conta && (
        <div className="minha-conta">
          <section className="cartao minha-conta-dados" aria-label="Dados de acesso">
            <Avatar nome={conta.username || conta.email} tamanho="g" />
            <div className="minha-conta-texto">
              <p className="minha-conta-usuario">{conta.username}</p>
              <p className="minha-conta-email">{conta.email}</p>
              {conta.telefone && <p className="minha-conta-telefone">{formatarTelefone(conta.telefone)}</p>}
            </div>
          </section>

          <section className="cartao" aria-labelledby="titulo-avisos">
            <h2 id="titulo-avisos">Avisos pelo WhatsApp</h2>
            <p className="dica">
              Com os avisos ligados, você recebe uma mensagem quando um empréstimo seu é registrado, renovado, devolvido ou
              cancelado, e quando alguém pede um objeto seu. Responda MENU para ver as opções e SAIR para parar de receber.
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
          </section>
        </div>
      )}
    </>
  )
}
