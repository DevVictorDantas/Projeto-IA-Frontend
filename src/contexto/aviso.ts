import { createContext, useContext } from 'react'

export type TipoAviso = 'ok' | 'erro'

/**
 * Mostra uma faixa no topo da tela (ex.: "Configuração salva."). A faixa fica presa à tela
 * em que foi dada: se a pessoa mudar de tela, ela some.
 * `em` = caminho da tela onde mostrar (padrão: a tela atual). Use quando navegar logo antes.
 * `link` = link opcional depois da mensagem (ex.: "Ver empréstimo").
 */
export type LinkAviso = { para: string; rotulo: string }
export type Avisar = (mensagem: string, tipo?: TipoAviso, em?: string, link?: LinkAviso) => void

export const ContextoAviso = createContext<Avisar>(() => {})

export function useAviso(): Avisar {
  return useContext(ContextoAviso)
}
