// Linha do tempo do empréstimo (repaginação de 02/12/2026): Emprestado → renovações → Data limite →
// Devolvido / Não devolvido / Cancelado, com a barra dos dias do prazo enquanto o empréstimo está em aberto.
// Só usa datas que a API já entrega; "hoje" é o dia em Brasília (RN22), como a API calcula.
import { useState, type ReactNode } from 'react'
import { Icone, type NomeIcone } from '../../componentes/Icone'
import { hojeBrasilia } from './datas'
import { dataCurta, diaDoInstante, dias, progressoPrazo, type ProgressoPrazo } from './prazo'
import type { DetalheEmprestimo } from './tipos'

/** Barra de progresso dos dias do prazo (acessível: role="progressbar" com texto equivalente). */
export function BarraPrazo({ progresso, inicio, limite }: { progresso: ProgressoPrazo; inicio: string; limite: string }) {
  const { tom, texto, decorridos, total } = progresso
  return (
    <div className={`barra-prazo tom-${tom}`}>
      <div className="barra-prazo-topo">
        <strong className="barra-prazo-texto">{texto}</strong>
        <span className="barra-prazo-conta num">{decorridos} de {dias(total)}</span>
      </div>
      {/* <progress> já tem o papel "progressbar" (sem style= no JSX: a largura vem do próprio elemento) */}
      <progress
        className="barra-prazo-trilho"
        aria-label="Dias do prazo"
        max={total}
        value={decorridos}
        aria-valuetext={`${texto} (${decorridos} de ${dias(total)} do prazo)`}
      />
      <div className="barra-prazo-escala" aria-hidden="true">
        <span>{dataCurta(inicio)}</span>
        <span>{dataCurta(limite)}</span>
      </div>
    </div>
  )
}

type Etapa = {
  chave: string
  titulo: string
  data: string | null
  detalhe?: ReactNode
  /** feito: etapa cumprida; atual: em andamento; alerta: atraso/perda; futuro: ainda não aconteceu; inativo: não vale mais. */
  estado: 'feito' | 'atual' | 'alerta' | 'futuro' | 'inativo'
  icone: NomeIcone
}

function etapas(e: DetalheEmprestimo, progresso: ProgressoPrazo | null): Etapa[] {
  const lista: Etapa[] = [{
    chave: 'emprestado',
    titulo: 'Emprestado',
    data: e.data_emprestimo,
    detalhe: `Para ${e.contato.nome} · estado na saída: ${e.estado_saida}`,
    estado: 'feito',
    icone: 'emprestimos',
  }]
  const renovacoes = [...e.renovacoes].sort((a, b) => a.data_renovacao.localeCompare(b.data_renovacao))
  renovacoes.forEach((r, i) => lista.push({
    chave: `renovacao-${i}`,
    titulo: `Renovado (+${dias(r.dias_adicionais)})`,
    data: r.data_renovacao,
    detalhe: `Data limite: de ${dataCurta(r.data_limite_anterior)} para ${dataCurta(r.data_limite_nova)}`,
    estado: 'feito',
    icone: 'relogio',
  }))

  const cancelado = e.situacao === 'Cancelado'
  const efetivo = e.vencimento_efetivo && e.vencimento_efetivo !== e.data_limite
    ? `Devolução sem atraso até ${dataCurta(e.vencimento_efetivo)}`
    : null
  lista.push({
    chave: 'limite',
    titulo: 'Data limite',
    data: e.data_limite,
    detalhe: efetivo ?? (renovacoes.length ? `Prazo original de ${dias(e.prazo_dias)}, renovado` : `Prazo de ${dias(e.prazo_dias)}`),
    estado: cancelado ? 'inativo' : progresso ? (progresso.tom === 'vermelho' ? 'alerta' : 'atual') : 'feito',
    icone: 'calendario',
  })

  if (e.situacao === 'Devolvido') {
    const atraso = e.dias_atraso_devolucao
    lista.push({
      chave: 'fim',
      titulo: 'Devolvido',
      data: e.data_devolucao,
      detalhe: (
        <>
          Por {e.contato.nome}{e.estado_retorno ? ` · estado no retorno: ${e.estado_retorno}` : ''}
          <br />
          {atraso ? `Entregue com ${dias(atraso)} de atraso` : 'Entregue no prazo'}
        </>
      ),
      estado: 'feito',
      icone: 'check',
    })
  } else if (e.situacao === 'Não devolvido') {
    lista.push({
      chave: 'fim',
      titulo: 'Não devolvido',
      data: e.data_prevista_devolucao,
      detalhe: e.motivo_nao_devolucao ? `Motivo: ${e.motivo_nao_devolucao}` : undefined,
      estado: 'alerta',
      icone: 'alerta',
    })
  } else if (cancelado) {
    lista.push({
      chave: 'fim',
      titulo: 'Cancelado',
      data: diaDoInstante(e.cancelado_em),
      detalhe: 'Não conta mais para prazos e status',
      estado: 'inativo',
      icone: 'fechar',
    })
  } else {
    const aviso = e.aviso_devolucao
    lista.push({
      chave: 'fim',
      titulo: 'Devolução',
      data: null,
      detalhe: aviso
        ? `Informada por ${aviso.username} para ${dataCurta(aviso.data_devolucao)}, aguardando confirmação`
        : `Aguardando ${e.contato.nome} devolver`,
      estado: 'futuro',
      icone: 'check',
    })
  }
  return lista
}

/** Cartão lateral do detalhe: barra dos dias (em aberto) e as etapas do empréstimo. `hoje` só para testes. */
export function LinhaDoTempo({ emprestimo: e, hoje: hojeFixo }: { emprestimo: DetalheEmprestimo; hoje?: string }) {
  const [hojeNavegador] = useState(hojeBrasilia)
  const hoje = hojeFixo ?? hojeNavegador
  const progresso = progressoPrazo(e, hoje)
  return (
    <section className="cartao linha-tempo-cartao" aria-labelledby="titulo-linha-tempo">
      <h2 id="titulo-linha-tempo">Linha do tempo</h2>
      {progresso && <BarraPrazo progresso={progresso} inicio={e.data_emprestimo} limite={e.data_limite} />}
      <ol className="linha-tempo">
        {etapas(e, progresso).map(etapa => (
          <li key={etapa.chave} className={`etapa etapa-${etapa.estado}`}>
            <span className="etapa-marca" aria-hidden="true"><Icone nome={etapa.icone} /></span>
            <div className="etapa-corpo">
              <p className="etapa-titulo">
                <strong>{etapa.titulo}</strong>
                {etapa.data && <time dateTime={etapa.data}>{dataCurta(etapa.data)}</time>}
              </p>
              {etapa.detalhe && <p className="etapa-detalhe">{etapa.detalhe}</p>}
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}
