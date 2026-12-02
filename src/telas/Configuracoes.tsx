import { CabecalhoPagina } from '../componentes/Visual'
import { DatasNaoUteis } from './configuracoes/DatasNaoUteis'
import '../estilos/contatos.css'

/**
 * HU16 — Configurações: datas não úteis da conta, numa lista só (pontos facultativos, RN57, e
 * outras datas, RN78). Cada conta tem a própria configuração (RN03); o administrador vê e muda
 * a da conta em que está trabalhando (RN72). Feriados nacionais não aparecem (RN57).
 */
export function Configuracoes() {
  return (
    <>
      <CabecalhoPagina icone="config" titulo="Configurações" subtitulo="Dias que não contam no prazo dos empréstimos" />
      <DatasNaoUteis />
    </>
  )
}
