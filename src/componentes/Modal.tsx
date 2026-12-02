import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { ErroApi, MSG_SEM_SERVIDOR } from '../api/cliente'

type Base = {
  titulo: string
  aoFechar(): void
  children?: ReactNode
}

function mensagensDe(erro: unknown): string[] {
  return erro instanceof ErroApi ? erro.mensagens : [MSG_SEM_SERVIDOR]
}

/** Janela sobreposta do protótipo: fecha com Esc ou Cancelar e devolve o foco para onde estava. */
function Janela({ titulo, aoFechar, children }: Base) {
  const idTitulo = useId()
  const fundo = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const focoAnterior = document.activeElement as HTMLElement | null
    const primeiro = fundo.current?.querySelector<HTMLElement>('input:not([type=hidden]), select, textarea, button.prim, button.perigo')
    primeiro?.focus()
    return () => { if (focoAnterior && document.contains(focoAnterior)) focoAnterior.focus() }
  }, [])

  return (
    <div className="fundo" ref={fundo} onKeyDown={e => { if (e.key === 'Escape') aoFechar() }}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby={idTitulo}>
        {/* Cabeçalho com um traço de destaque; o corpo e o rodapé (.botoes) vêm de cada janela */}
        <div className="modal-cabeca">
          <h2 id={idTitulo}>{titulo}</h2>
        </div>
        {children}
      </div>
    </div>
  )
}

export function ListaErros({ erros }: { erros: string[] }) {
  return (
    <ul className="erros" role="alert">
      {erros.map(m => <li key={m}>{m}</li>)}
    </ul>
  )
}

/**
 * Formulário em janela. `aoEnviar` recebe os campos; se lançar ErroApi, as mensagens aparecem
 * no topo e nada é salvo. Se terminar sem erro, a janela fecha.
 * Para validar na tela, lance `new ErroApi(422, [mensagens])`.
 */
export function ModalFormulario({
  titulo,
  botao = 'Salvar',
  aoEnviar,
  aoFechar,
  desabilitado = false,
  classeBotao = 'prim',
  rotuloFechar = 'Cancelar',
  children,
}: Base & {
  botao?: string
  /** "prim" (padrão) ou "perigo" (ação que encerra algo, ex.: cancelar empréstimo). */
  classeBotao?: 'prim' | 'perigo'
  /** Rótulo do botão que fecha sem enviar (ex.: "Voltar" quando a ação já se chama "Cancelar…"). */
  rotuloFechar?: string
  aoEnviar(dados: FormData): Promise<void>
  /** Desativa o botão de salvar (ex.: contato bloqueado, RN20: "não deixa salvar"). */
  desabilitado?: boolean
}) {
  const [erros, setErros] = useState<string[]>([])
  const [enviando, setEnviando] = useState(false)

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    setEnviando(true)
    try {
      await aoEnviar(new FormData(evento.currentTarget))
      aoFechar()
    } catch (erro) {
      setErros(mensagensDe(erro))
      setEnviando(false)
    }
  }

  return (
    <Janela titulo={titulo} aoFechar={aoFechar}>
      <form onSubmit={enviar} noValidate>
        <ListaErros erros={erros} />
        {children}
        <div className="botoes">
          <button type="button" className="sec" onClick={aoFechar}>{rotuloFechar}</button>
          <button type="submit" className={classeBotao} disabled={enviando || desabilitado}>{botao}</button>
        </div>
      </form>
    </Janela>
  )
}

/** Janela só de leitura (ex.: o código do convite), com o botão "Fechar" e ações próprias em `children`. */
export function ModalInfo({ titulo, aoFechar, children }: Base) {
  return (
    <Janela titulo={titulo} aoFechar={aoFechar}>
      {children}
      <div className="botoes">
        <button type="button" className="sec" onClick={aoFechar}>Fechar</button>
      </div>
    </Janela>
  )
}

/** Confirmação antes de excluir (ex.: RN60). Erro da API (ex.: 409 da RN09) aparece na própria janela. */
export function ModalConfirmar({
  titulo,
  mensagem,
  botao = 'Excluir',
  classeBotao = 'perigo',
  aoConfirmar,
  aoFechar,
}: Base & {
  mensagem: string
  botao?: string
  /** "perigo" (padrão, para excluir) ou "prim" (confirmação que não apaga nada). */
  classeBotao?: 'perigo' | 'prim'
  aoConfirmar(): Promise<void>
}) {
  const [erros, setErros] = useState<string[]>([])
  const [enviando, setEnviando] = useState(false)

  async function confirmar() {
    setEnviando(true)
    try {
      await aoConfirmar()
      aoFechar()
    } catch (erro) {
      setErros(mensagensDe(erro))
      setEnviando(false)
    }
  }

  return (
    <Janela titulo={titulo} aoFechar={aoFechar}>
      <ListaErros erros={erros} />
      <p>{mensagem}</p>
      <div className="botoes">
        <button type="button" className="sec" onClick={aoFechar}>Cancelar</button>
        <button type="button" className={classeBotao} onClick={() => void confirmar()} disabled={enviando}>{botao}</button>
      </div>
    </Janela>
  )
}
