import type { ItemEmprestimo } from './tipos'

/** O que quer dizer "Vigente (tolerância)" (RN28). */
export const AJUDA_TOLERANCIA = 'Passou da data limite, mas ainda dentro dos dias de tolerância'

type ComSituacao = Pick<ItemEmprestimo, 'situacao' | 'texto_prazo'> & { aviso_devolucao?: unknown }

/** Etiqueta da situação, sempre com texto (seção 10, Acessibilidade). Como no protótipo (tagSituacao). */
function Situacao({ situacao, texto_prazo }: ComSituacao) {
  if (situacao === 'Ativo') {
    // RN28: prazo vencido, mas ainda sem atraso (fim de semana ou feriado) — a API diz "Prazo venceu em …".
    return texto_prazo?.startsWith('Prazo venceu')
      ? (
        // Ajuda (avaliação de usabilidade de 22/12): `title` para o mouse e o mesmo texto para leitor de tela.
        <span className="tag tolerancia" title={AJUDA_TOLERANCIA}>
          Vigente (tolerância)<span className="sr"> — {AJUDA_TOLERANCIA}</span>
        </span>
      )
      : <span className="tag vigente">Vigente</span>
  }
  if (situacao === 'Atrasado') return <span className="tag atrasado">Atrasado</span>
  // Cancelado: cinza e riscado, para não depender só da cor.
  if (situacao === 'Cancelado') return <span className="tag cancelado">Cancelado</span>
  return <span className="tag encerrado">{situacao}</span>
}

/**
 * Situação + "Devolução informada" quando quem pegou emprestado informou a devolução e o dono ainda
 * não confirmou (o aviso não muda a situação).
 */
export function TagSituacao({ emprestimo }: { emprestimo: ComSituacao }) {
  if (!emprestimo.aviso_devolucao) return <Situacao {...emprestimo} />
  return (
    <span className="tags">
      <Situacao {...emprestimo} />
      <span className="tag informada">Devolução informada</span>
    </span>
  )
}
