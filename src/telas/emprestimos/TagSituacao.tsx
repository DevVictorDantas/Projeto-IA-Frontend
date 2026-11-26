import type { ItemEmprestimo } from './tipos'

/** Etiqueta da situação, sempre com texto (seção 10, Acessibilidade). Como no protótipo (tagSituacao). */
export function TagSituacao({ emprestimo }: { emprestimo: Pick<ItemEmprestimo, 'situacao' | 'texto_prazo'> }) {
  const { situacao, texto_prazo } = emprestimo
  if (situacao === 'Ativo') {
    // RN28: prazo vencido, mas ainda sem atraso (fim de semana ou feriado) — a API diz "Prazo venceu em …".
    return texto_prazo?.startsWith('Prazo venceu')
      ? <span className="tag tolerancia">Vigente (tolerância)</span>
      : <span className="tag vigente">Vigente</span>
  }
  if (situacao === 'Atrasado') return <span className="tag atrasado">Atrasado</span>
  return <span className="tag encerrado">{situacao}</span>
}
