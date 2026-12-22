// Avisos pelo WhatsApp já gerados (RN150): lista usada em "Minha conta" (os do seu número) e no detalhe do
// empréstimo (os daquele empréstimo). Nunca mostra telefone; a situação vem sempre por texto, não só pela cor.
import { formatarDataHora } from '../util/datas'
import '../estilos/avisos-whatsapp.css'

export type SituacaoAviso = 'Pendente' | 'Enviada' | 'Falhou'

export type AvisoWhatsapp = {
  id: number | string
  evento: string
  /** Só no detalhe do empréstimo: para quem foi ("dono" | "quem_pegou" | "quem_pediu" | null). */
  papel?: string | null
  texto: string
  situacao: SituacaoAviso | string
  criada_em: string
  enviada_em: string | null
  erro: string | null
}

export type ListaAvisosWhatsapp = { itens: AvisoWhatsapp[] }

/** Primeira linha do texto da mensagem (o resto costuma ser o link e o rodapé "Responda MENU..."). */
function primeiraLinha(texto: string): string {
  return texto.split('\n').find(l => l.trim())?.trim() ?? ''
}

/** Para quem foi o aviso, no detalhe do empréstimo. */
function paraQuem(papel: string | null | undefined): string | null {
  if (papel === 'dono') return 'Você'
  if (papel === 'quem_pegou') return 'Quem pegou'
  if (papel === 'quem_pediu') return 'Quem pediu'
  return null
}

/** Etiqueta da situação: Enviada / Aguardando / Não entregue (com o erro em `title` e para leitor de tela). */
export function EtiquetaAviso({ aviso }: { aviso: AvisoWhatsapp }) {
  if (aviso.situacao === 'Enviada') return <span className="tag aviso-enviada">Enviada</span>
  if (aviso.situacao === 'Falhou') {
    const erro = aviso.erro || 'Motivo não informado'
    return (
      <span className="tag aviso-falhou" title={erro}>
        Não entregue<span className="sr"> — {erro}</span>
      </span>
    )
  }
  return <span className="tag aviso-pendente">Aguardando</span>
}

/** Lista dos avisos: data e hora, (para quem), primeira linha do texto e a etiqueta da situação. */
export function ListaAvisos({ itens, comPara = false }: { itens: AvisoWhatsapp[]; comPara?: boolean }) {
  return (
    <ul className="lista-avisos-whatsapp">
      {itens.map(a => {
        const para = comPara ? paraQuem(a.papel) : null
        return (
          <li key={a.id}>
            <div className="aviso-whatsapp-topo">
              <span className="aviso-whatsapp-quando">
                {formatarDataHora(a.criada_em)}
                {para && <> · Para: {para}</>}
              </span>
              <EtiquetaAviso aviso={a} />
            </div>
            <p className="aviso-whatsapp-texto">{primeiraLinha(a.texto)}</p>
          </li>
        )
      })}
    </ul>
  )
}
