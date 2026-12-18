import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ErroApi, MSG_SEM_SERVIDOR, api } from '../../api/cliente'
import { Icone, Marca } from '../../componentes/Icone'
import { ListaErros } from '../../componentes/Modal'
import { Avatar, EstadoVazio, Esqueleto } from '../../componentes/Visual'
import '../../estilos/simulador.css'
import { formatarTelefone } from '../../util/telefone'

// Simulador local das mensagens do WhatsApp (só com WHATSAPP_MODO=simulador no backend; sem login).
// Visual do Empresta Aí: não imita a marca nem as cores do WhatsApp.

export const MSG_DESLIGADO = 'Simulador desligado. Use WHATSAPP_MODO=simulador no backend.'
const ATUALIZAR_CONVERSA_MS = 2_000
const ATUALIZAR_TELEFONES_MS = 5_000
/** Palavras-chave que o sistema responde (as demais mensagens são ignoradas). */
const ATALHOS = ['MENU', '1', '2', '3', '4', 'SAIR', 'VOLTAR']

type Telefone = { telefone: string; nome: string; tipo: 'conta' | 'contato' }
type Mensagem = { id: string | number; direcao: 'saida' | 'entrada'; texto: string; criada_em: string }
type Conversa = { telefone: string; nome: string; mensagens: Mensagem[] }

const desligado = (erro: unknown) => erro instanceof ErroApi && erro.status === 404
const mensagensDe = (erro: unknown) => (erro instanceof ErroApi ? erro.mensagens : [MSG_SEM_SERVIDOR])

function hora(iso: string): string {
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
}

/** Texto da mensagem com os endereços viram links (abrem o sistema em outra aba). */
function comLinks(texto: string): ReactNode[] {
  return texto.split(/(https?:\/\/\S+)/g).map((parte, i) =>
    i % 2 === 1 ? <a key={i} href={parte} target="_blank" rel="noreferrer">{parte}</a> : parte,
  )
}

function rotuloTelefone(t: Telefone): string {
  return `${t.nome} — ${formatarTelefone(t.telefone)} (${t.tipo === 'conta' ? 'conta' : 'contato'})`
}

/** Conversa de um telefone, recarregada a cada ~2s. `versao` muda para recarregar na hora (depois de enviar). */
function useConversa(telefone: string | null, versao: number, aoDesligar: () => void) {
  const [estado, setEstado] = useState<{ telefone: string; conversa: Conversa | null; erro: string[] | null } | null>(null)
  const aoDesligarRef = useRef(aoDesligar)
  useEffect(() => { aoDesligarRef.current = aoDesligar })

  useEffect(() => {
    if (!telefone) return
    let ativo = true
    const carregar = () => {
      api<Conversa>(`/simulador-whatsapp/conversas/${encodeURIComponent(telefone)}`)
        .then(conversa => { if (ativo) setEstado({ telefone, conversa, erro: null }) })
        .catch((erro: unknown) => {
          if (!ativo) return
          if (desligado(erro)) aoDesligarRef.current()
          else setEstado(atual => ({ telefone, conversa: atual?.telefone === telefone ? atual.conversa : null, erro: mensagensDe(erro) }))
        })
    }
    carregar()
    const relogio = setInterval(carregar, ATUALIZAR_CONVERSA_MS)
    return () => { ativo = false; clearInterval(relogio) }
  }, [telefone, versao])

  // Só vale o que é do telefone escolhido agora (ao trocar, não mostra a conversa do anterior).
  return estado && estado.telefone === telefone ? estado : null
}

function Aparelho({ numero, telefones, telefone, ativo, aoEscolher, aoDesligar }: {
  numero: number
  telefones: Telefone[]
  telefone: string | null
  ativo: boolean
  aoEscolher(telefone: string): void
  aoDesligar(): void
}) {
  const [versao, setVersao] = useState(0)
  const estado = useConversa(telefone, versao, aoDesligar)
  const [texto, setTexto] = useState('')
  const [erros, setErros] = useState<string[]>([])
  const [enviando, setEnviando] = useState(false)
  const lista = useRef<HTMLOListElement>(null)
  const mensagens = estado?.conversa?.mensagens ?? []
  const escolhido = telefones.find(t => t.telefone === telefone)

  // Mensagem nova: rola a conversa até o fim.
  const ultima = mensagens.at(-1)?.id
  useEffect(() => {
    const el = lista.current
    if (el) el.scrollTop = el.scrollHeight
  }, [ultima, telefone])

  async function enviar(mensagem: string) {
    const limpo = mensagem.trim()
    if (!telefone || !limpo) return
    setEnviando(true)
    setErros([])
    try {
      await api<{ respostas: number }>('/simulador-whatsapp/mensagens', { metodo: 'POST', corpo: { telefone, texto: limpo } })
      setTexto('')
      setVersao(v => v + 1)
    } catch (erro) {
      if (desligado(erro)) aoDesligar()
      else setErros(mensagensDe(erro))
    } finally {
      setEnviando(false)
    }
  }

  function aoEnviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    void enviar(texto)
  }

  const idSeletor = `sim-telefone-${numero}`
  return (
    <section className={`sim-aparelho${ativo ? ' ativo' : ''}`} aria-label={`Aparelho ${numero}`}>
      <div className="sim-topo">
        <label htmlFor={idSeletor}>Telefone</label>
        <select id={idSeletor} value={telefone ?? ''} onChange={e => aoEscolher(e.target.value)}>
          {telefones.map(t => <option key={t.telefone} value={t.telefone}>{rotuloTelefone(t)}</option>)}
        </select>
      </div>

      <div className="sim-pessoa">
        <Avatar nome={escolhido?.nome || '?'} tamanho="m" />
        <span className="sim-pessoa-texto">
          <span className="sim-pessoa-nome">{escolhido?.nome}</span>
          <span className="sim-pessoa-detalhe">
            {escolhido && formatarTelefone(escolhido.telefone)} · conversa com o Empresta Aí
          </span>
        </span>
      </div>

      <div className="sim-conversa">
        {!estado && <Esqueleto linhas={3} />}
        {estado?.erro && <ListaErros erros={estado.erro} />}
        {estado && !estado.erro && !mensagens.length && (
          <p className="sim-vazia">Nenhuma mensagem ainda. Envie MENU para começar.</p>
        )}
        {mensagens.length > 0 && (
          <ol className="sim-mensagens" ref={lista} aria-label="Mensagens" aria-live="polite">
            {mensagens.map(m => (
              <li key={m.id} className={`sim-balao ${m.direcao === 'entrada' ? 'enviada' : 'recebida'}`}>
                <span className="sr-only">{m.direcao === 'entrada' ? 'Enviada por este telefone: ' : 'Recebida do Empresta Aí: '}</span>
                <span className="sim-texto">{comLinks(m.texto)}</span>
                <span className="sim-hora">{hora(m.criada_em)}</span>
              </li>
            ))}
          </ol>
        )}
      </div>

      <div className="sim-rodape">
        <div className="sim-atalhos" role="group" aria-label="Palavras-chave">
          {ATALHOS.map(a => (
            <button key={a} type="button" className="sec" disabled={enviando || !telefone} onClick={() => void enviar(a)}>{a}</button>
          ))}
        </div>
        <ListaErros erros={erros} />
        <form className="sim-escrever" onSubmit={aoEnviar} noValidate>
          <label className="sr-only" htmlFor={`sim-texto-${numero}`}>Mensagem</label>
          <input
            id={`sim-texto-${numero}`}
            type="text"
            value={texto}
            onChange={e => setTexto(e.target.value)}
            placeholder="Escreva uma mensagem"
            autoComplete="off"
          />
          <button type="submit" className="prim" disabled={enviando || !telefone || !texto.trim()}>Enviar</button>
        </form>
      </div>
    </section>
  )
}

/** Tela /simulador: dois aparelhos lado a lado (um por vez, com abas, até 760px), fora do login. */
export function Simulador() {
  const [telefones, setTelefones] = useState<Telefone[] | null>(null)
  const [erro, setErro] = useState<string[] | null>(null)
  const [desligou, setDesligou] = useState(false)
  const [escolhas, setEscolhas] = useState<[string | null, string | null]>([null, null])
  const [aba, setAba] = useState(0)

  useEffect(() => {
    let ativo = true
    const carregar = () => {
      api<{ itens: Telefone[] }>('/simulador-whatsapp/telefones')
        .then(r => { if (ativo) { setTelefones(r.itens); setErro(null); setDesligou(false) } })
        .catch((e: unknown) => {
          if (!ativo) return
          if (desligado(e)) setDesligou(true)
          else setErro(mensagensDe(e))
        })
    }
    carregar()
    const relogio = setInterval(carregar, ATUALIZAR_TELEFONES_MS)
    return () => { ativo = false; clearInterval(relogio) }
  }, [])

  const itens = telefones ?? []
  // Padrão: o 1º telefone no aparelho 1 e o 2º no aparelho 2. Escolha que sumiu da lista volta ao padrão.
  const valido = (t: string | null) => (t && itens.some(i => i.telefone === t) ? t : null)
  const escolhidos = [
    valido(escolhas[0]) ?? itens[0]?.telefone ?? null,
    valido(escolhas[1]) ?? itens[1]?.telefone ?? itens[0]?.telefone ?? null,
  ]
  const nomeDe = (t: string | null) => itens.find(i => i.telefone === t)?.nome

  function escolher(indice: 0 | 1, telefone: string) {
    setEscolhas(atual => (indice === 0 ? [telefone, atual[1]] : [atual[0], telefone]))
  }

  let conteudo: ReactNode
  if (desligou) {
    conteudo = <div className="cartao"><EstadoVazio icone="alerta" mensagem={MSG_DESLIGADO} /></div>
  } else if (erro && !telefones) {
    conteudo = <ListaErros erros={erro} />
  } else if (!telefones) {
    conteudo = <div className="cartao"><Esqueleto linhas={4} /></div>
  } else if (!itens.length) {
    conteudo = (
      <div className="cartao">
        <EstadoVazio
          icone="contatos"
          mensagem="Nenhum telefone cadastrado"
          dica="Informe um telefone em Minha conta ou no cadastro de um contato para ele aparecer aqui."
        />
      </div>
    )
  } else {
    conteudo = (
      <>
        <div className="sim-abas" role="group" aria-label="Aparelho exibido">
          {[0, 1].map(i => (
            <button key={i} type="button" className="sec" aria-pressed={aba === i} onClick={() => setAba(i)}>
              Aparelho {i + 1}{nomeDe(escolhidos[i]) ? ` · ${nomeDe(escolhidos[i])}` : ''}
            </button>
          ))}
        </div>
        <div className="sim-aparelhos">
          {([0, 1] as const).map(i => (
            <Aparelho
              key={i}
              numero={i + 1}
              telefones={itens}
              telefone={escolhidos[i]}
              ativo={aba === i}
              aoEscolher={t => escolher(i, t)}
              aoDesligar={() => setDesligou(true)}
            />
          ))}
        </div>
      </>
    )
  }

  return (
    <div className="sim-tela">
      <header className="sim-cabeca">
        <Marca />
        <Link to="/" className="sim-sistema"><Icone nome="inicio" />Abrir o sistema</Link>
      </header>
      <main className="sim-principal">
        <div className="sim-titulo">
          <h1>Simulador de mensagens</h1>
          <p>Veja os avisos que o sistema enviaria e responda pelo telefone escolhido, como numa conversa.</p>
        </div>
        <p className="sim-faixa" role="note"><Icone nome="alerta" />Simulador — nenhuma mensagem real é enviada</p>
        {conteudo}
      </main>
    </div>
  )
}
