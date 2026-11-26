import type { ObjetoResumo } from './comum'

/** Etiqueta do status do objeto (RN10), sempre com texto (seção 10). */
export function TagStatus({ objeto }: { objeto: Pick<ObjetoResumo, 'status' | 'status_texto' | 'atrasado'> }) {
  const classe = objeto.status === 'Disponível' ? 'disponivel' : objeto.status === 'Extraviado' ? 'extraviado' : objeto.atrasado ? 'atrasado' : 'emprestado'
  return <span className={`tag ${classe}`}>{objeto.status_texto}</span>
}

