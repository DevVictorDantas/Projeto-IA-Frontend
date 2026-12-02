import { useId, useState } from 'react'
import { ErroApi, api } from '../../api/cliente'
import { Icone } from '../../componentes/Icone'
import { ListaErros, ModalConfirmar, ModalFormulario } from '../../componentes/Modal'
import { Esqueleto, EstadoVazio } from '../../componentes/Visual'
import { useAviso } from '../../contexto/aviso'
import { useContaTrabalho } from '../../contexto/contaTrabalho'
import { formatarData } from '../../util/datas'
import { useDados } from '../../util/useDados'

/** `data_fim` preenchida = período (vários dias de feriado); null = um dia só. */
type DataNaoUtil = { id: string; conta_id: string; data: string; data_fim?: string | null; nome: string; justificativa: string | null }

/** "08/12/2026" ou, para período, "28/12/2026 a 31/12/2026". */
const textoDaData = (d: Pick<DataNaoUtil, 'data' | 'data_fim'>) =>
  d.data_fim ? `${formatarData(d.data)} a ${formatarData(d.data_fim)}` : formatarData(d.data)
const avisoSalvo = (d: DataNaoUtil, editar: boolean) =>
  d.data_fim
    ? `Período ${textoDaData(d)} ${editar ? 'alterado' : 'cadastrado'}.`
    : `Data ${textoDaData(d)} ${editar ? 'alterada' : 'cadastrada'}.`
type ListaDatas = { itens: DataNaoUtil[]; mensagem: string | null }
type ChavePonto = 'carnaval' | 'cinzas' | 'corpus_christi'
type Ponto = {
  chave: ChavePonto
  /** Nome padrão do sistema (RN57). */
  rotulo: string
  /** Nome escolhido pelo dono (ou o padrão). */
  nome: string
  justificativa: string | null
  nao_util: boolean
  /** Datas do ano: as editadas pelo dono para este ano ou as calculadas (DD/MM/AAAA). */
  datas: string[]
  datas_calculadas: string[]
  datas_editadas: boolean
}
type PontosFacultativos = { ano: number; pontos: Ponto[] }

/** Linha da lista: ponto facultativo (calculado todo ano, RN57) ou data cadastrada (RN78). */
type Linha =
  | { tipo: 'ponto'; ordem: string; ponto: Ponto }
  | { tipo: 'data'; ordem: string; item: DataNaoUtil }

type Janela =
  | { tipo: 'nova' }
  | { tipo: 'editar'; item: DataNaoUtil }
  | { tipo: 'excluir-data'; item: DataNaoUtil }
  | { tipo: 'excluir-ponto'; ponto: Ponto }
  | { tipo: 'editar-ponto'; ponto: Ponto }
  | null

const CAMINHO_DATAS = '/configuracoes/datas-nao-uteis'
const CAMINHO_PONTOS = '/configuracoes/pontos-facultativos'
/** Sugestões ao digitar o nome (RN78); os três primeiros são os pontos facultativos (RN57). */
const SUGESTOES_EXTRAS = ['Aniversário da cidade', 'Feriado estadual', 'Feriado municipal']
// LACUNA (RN57, RN78): a espec não define os avisos depois de salvar; seguem o "Configuração salva" do protótipo.
const RECALCULADOS = 'Os empréstimos em aberto foram recalculados.'

/** "16/02/2026" → "2026-02-16", para ordenar junto com as datas cadastradas. */
const iso = (br: string) => br.split('/').reverse().join('-')
/** "16/02/2026", "17/02/2026" → "16/02/2026 e 17/02/2026". */
const datasDoPonto = (p: Ponto) => p.datas.join(' e ')
const minusculo = (t: string) => t.trim().toLocaleLowerCase('pt-BR')
/**
 * Nome digitado → ponto facultativo com esse nome: o padrão ("Carnaval" também vale para
 * "Carnaval (segunda e terça)") ou o nome que o dono deu a ele.
 */
function pontoDoNome(nome: string, pontos: Ponto[]): Ponto | undefined {
  const n = minusculo(nome)
  if (!n) return undefined
  return pontos.find(p => {
    const r = minusculo(p.rotulo)
    return n === r || n === r.replace(/\s*\(.*\)$/, '') || n === minusculo(p.nome)
  })
}

/**
 * HU16 — datas não úteis da conta, numa lista só: os pontos facultativos marcados (RN57, com a
 * data calculada todo ano) e as outras datas cadastradas pelo dono (RN78). Feriados nacionais
 * não aparecem: sempre contam como dias não úteis.
 */
export function DatasNaoUteis() {
  const { comConta } = useContaTrabalho()
  const avisar = useAviso()
  const datas = useDados<ListaDatas>(comConta(CAMINHO_DATAS))
  const pontos = useDados<PontosFacultativos>(comConta(CAMINHO_PONTOS))
  const [janela, setJanela] = useState<Janela>(null)
  const idTitulo = useId()

  const todosPontos = pontos.dados?.pontos ?? []
  const linhas: Linha[] = [
    ...todosPontos.filter(p => p.nao_util).map(p => ({ tipo: 'ponto' as const, ordem: iso(p.datas[0]), ponto: p })),
    ...(datas.dados?.itens ?? []).map(d => ({ tipo: 'data' as const, ordem: d.data, item: d })),
  ].sort((a, b) => a.ordem.localeCompare(b.ordem))
  const carregado = datas.dados && pontos.dados

  /** RN57: inclui ou exclui um ponto facultativo, mantendo a escolha dos outros dois. */
  async function marcarPonto(chave: ChavePonto, naoUtil: boolean) {
    const escolha = Object.fromEntries(todosPontos.map(p => [p.chave, p.chave === chave ? naoUtil : p.nao_util]))
    await api(comConta(CAMINHO_PONTOS), { metodo: 'PUT', corpo: escolha })
    pontos.recarregar()
  }

  return (
    <section className="cartao tabela cartao-config" aria-labelledby={idTitulo}>
      <div className="cabeca-cartao">
        <div>
          <h2 id={idTitulo}>Datas não úteis</h2>
          <p className="suave">
            Pontos facultativos e outras datas (feriados estaduais, municipais ou folgas) que contam como dias não úteis
            para a tolerância do vencimento. Feriados nacionais sempre contam e não aparecem aqui.
          </p>
        </div>
        <button type="button" className="prim" onClick={() => setJanela({ tipo: 'nova' })}>
          <Icone nome="mais" />Cadastrar data
        </button>
      </div>
      {(datas.erro || pontos.erro) && <ListaErros erros={[...(pontos.erro ?? []), ...(datas.erro ?? [])]} />}
      {!carregado && !datas.erro && !pontos.erro && <div className="esqueleto-cartao"><Esqueleto linhas={3} /></div>}
      {carregado && (linhas.length ? (
        <table>
          <thead>
            <tr>
              <th scope="col">Data</th>
              <th scope="col">Nome</th>
              <th scope="col">Justificativa</th>
              <th scope="col" className="col-acoes">Ações</th>
            </tr>
          </thead>
          <tbody>
            {linhas.map(l => l.tipo === 'ponto' ? (
              <tr key={l.ponto.chave}>
                <td className="num titulo-linha"><span className="data-chip"><Icone nome="calendario" />{datasDoPonto(l.ponto)}</span></td>
                <td data-rotulo="Nome"><strong>{l.ponto.nome}</strong></td>
                <td data-rotulo="Justificativa">
                  {l.ponto.justificativa && <div>{l.ponto.justificativa}</div>}
                  <div className="suave pequeno">
                    {l.ponto.datas_editadas
                      ? `Ponto facultativo; data editada só em ${pontos.dados!.ano}`
                      : 'Ponto facultativo, calculado todo ano'}
                  </div>
                </td>
                <td className="acoes">
                  <button type="button" className="sec" onClick={() => setJanela({ tipo: 'editar-ponto', ponto: l.ponto })} aria-label={`Editar ${l.ponto.nome}`}>Editar</button>
                  <button type="button" className="perigo" onClick={() => setJanela({ tipo: 'excluir-ponto', ponto: l.ponto })} aria-label={`Excluir ${l.ponto.nome}`}>Excluir</button>
                </td>
              </tr>
            ) : (
              <tr key={l.item.id}>
                <td className="num titulo-linha"><span className="data-chip"><Icone nome="calendario" />{textoDaData(l.item)}</span></td>
                <td data-rotulo="Nome"><strong>{l.item.nome}</strong></td>
                <td data-rotulo="Justificativa">{l.item.justificativa || '—'}</td>
                <td className="acoes">
                  <button type="button" className="sec" onClick={() => setJanela({ tipo: 'editar', item: l.item })} aria-label={`Editar ${textoDaData(l.item)}`}>Editar</button>
                  <button type="button" className="perigo" onClick={() => setJanela({ tipo: 'excluir-data', item: l.item })} aria-label={`Excluir ${textoDaData(l.item)}`}>Excluir</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <EstadoVazio icone="calendario" mensagem={datas.dados?.mensagem ?? ''} />
      ))}
      <p className="suave pequeno nota-cartao">
        A alteração vale na hora para os empréstimos em aberto; devoluções já registradas mantêm os dias de atraso gravados.
      </p>

      {(janela?.tipo === 'nova' || janela?.tipo === 'editar') && (
        <ModalDataNaoUtil
          item={janela.tipo === 'editar' ? janela.item : undefined}
          pontos={todosPontos}
          aoFechar={() => setJanela(null)}
          aoIncluirPonto={async p => {
            await marcarPonto(p.chave, true)
            avisar(`${p.nome} incluído. ${RECALCULADOS}`, 'ok')
          }}
          aoSalvar={salva => {
            datas.recarregar()
            avisar(`${avisoSalvo(salva, janela.tipo === 'editar')} ${RECALCULADOS}`, 'ok')
          }}
        />
      )}
      {janela?.tipo === 'excluir-data' && (
        <ModalConfirmar
          titulo="Excluir data"
          mensagem={janela.item.data_fim
            ? `Excluir o período ${textoDaData(janela.item)} (${janela.item.nome})? Os dias dele voltam a contar como dias úteis, se caírem de segunda a sexta.`
            : `Excluir a data ${textoDaData(janela.item)} (${janela.item.nome})? Ela volta a contar como dia útil, se cair de segunda a sexta.`}
          aoFechar={() => setJanela(null)}
          aoConfirmar={async () => {
            await api(comConta(`${CAMINHO_DATAS}/${janela.item.id}`), { metodo: 'DELETE' })
            datas.recarregar()
            avisar(`${janela.item.data_fim ? `Período ${textoDaData(janela.item)} excluído` : `Data ${textoDaData(janela.item)} excluída`}. ${RECALCULADOS}`, 'ok')
          }}
        />
      )}
      {janela?.tipo === 'excluir-ponto' && (
        <ModalConfirmar
          titulo="Excluir ponto facultativo"
          mensagem={`Excluir "${janela.ponto.nome}"? Ele volta a contar como dia útil. Para incluir de novo, use "Cadastrar data" e escolha o nome.`}
          aoFechar={() => setJanela(null)}
          aoConfirmar={async () => {
            await marcarPonto(janela.ponto.chave, false)
            avisar(`${janela.ponto.nome} excluído. ${RECALCULADOS}`, 'ok')
          }}
        />
      )}
      {janela?.tipo === 'editar-ponto' && (
        <ModalPonto
          ponto={janela.ponto}
          ano={pontos.dados!.ano}
          aoFechar={() => setJanela(null)}
          aoSalvar={nome => {
            pontos.recarregar()
            avisar(`${nome} alterado. ${RECALCULADOS}`, 'ok')
          }}
        />
      )}
    </section>
  )
}

/**
 * Janela "Cadastrar data" / "Editar data" (RN78). No cadastro, se o nome for de um ponto facultativo
 * (RN57), a data é a calculada pelo sistema e salvar inclui o ponto na lista.
 */
function ModalDataNaoUtil({ item, pontos, aoFechar, aoSalvar, aoIncluirPonto }: {
  item?: DataNaoUtil
  pontos: Ponto[]
  aoFechar(): void
  aoSalvar(salva: DataNaoUtil): void
  aoIncluirPonto(ponto: Ponto): Promise<void>
}) {
  const { comConta } = useContaTrabalho()
  const idSugestoes = useId()
  const [nome, setNome] = useState(item?.nome ?? '')
  const ponto = item ? undefined : pontoDoNome(nome, pontos)

  async function enviar(dados: FormData) {
    if (ponto) {
      // LACUNA (RN57): mensagem não definida para incluir um ponto que já está na lista.
      if (ponto.nao_util) throw new ErroApi(422, [`${ponto.nome} já está na lista`])
      await aoIncluirPonto(ponto)
      return
    }
    const campo = (n: string) => String(dados.get(n) ?? '').trim()
    const corpo = { data: campo('data'), data_fim: campo('data_fim'), nome: nome.trim(), justificativa: campo('justificativa') }
    const salva = item
      ? await api<DataNaoUtil>(comConta(`${CAMINHO_DATAS}/${item.id}`), { metodo: 'PUT', corpo })
      : await api<DataNaoUtil>(comConta(CAMINHO_DATAS), { metodo: 'POST', corpo })
    aoSalvar(salva)
  }

  return (
    <ModalFormulario titulo={item ? 'Editar data' : 'Cadastrar data'} aoEnviar={enviar} aoFechar={aoFechar}>
      <label>
        Nome do feriado
        <input
          type="text" name="nome" maxLength={60} list={idSugestoes} autoComplete="off"
          value={nome} onChange={e => setNome(e.target.value)}
        />
      </label>
      <datalist id={idSugestoes}>
        {[...(item ? [] : pontos.map(p => p.nome)), ...SUGESTOES_EXTRAS].map(s => <option key={s} value={s} />)}
      </datalist>
      <div className="periodo">
        <label>
          Data inicial
          <input type="date" name="data" defaultValue={item?.data ?? ''} disabled={!!ponto} />
        </label>
        {!ponto && (
          <label>
            Data final (opcional)
            <input type="date" name="data_fim" defaultValue={item?.data_fim ?? ''} />
          </label>
        )}
      </div>
      {!ponto && <p className="dica-campo">Para vários dias seguidos (ex.: recesso), informe também a data final.</p>}
      {ponto ? (
        <p className="dica-campo">
          Ponto facultativo: o sistema calcula a data todo ano (em {datasDoPonto(ponto)}).
        </p>
      ) : (
        <label>
          Justificativa (opcional)
          <textarea name="justificativa" maxLength={200} defaultValue={item?.justificativa ?? ''} />
        </label>
      )}
    </ModalFormulario>
  )
}

/**
 * Janela "Editar ponto facultativo" (RN57): o dono ajusta o ponto à realidade dele. Nome e
 * justificativa valem todo ano; as datas valem só no ano mostrado (nos próximos, o sistema volta
 * a calcular). Vale só para a conta em que se está trabalhando.
 */
function ModalPonto({ ponto, ano, aoFechar, aoSalvar }: {
  ponto: Ponto
  ano: number
  aoFechar(): void
  aoSalvar(nome: string): void
}) {
  const { comConta } = useContaTrabalho()
  const idSugestoes = useId()
  const varias = ponto.datas_calculadas.length > 1

  async function enviar(dados: FormData) {
    const campo = (n: string) => String(dados.get(n) ?? '').trim()
    const corpo = {
      nome: campo('nome'),
      justificativa: campo('justificativa'),
      datas: ponto.datas_calculadas.map((_, i) => campo(`data${i}`)).filter(Boolean),
    }
    await api(comConta(`${CAMINHO_PONTOS}/${ponto.chave}`), { metodo: 'PUT', corpo })
    aoSalvar(corpo.nome)
  }

  return (
    <ModalFormulario titulo="Editar ponto facultativo" aoEnviar={enviar} aoFechar={aoFechar}>
      <label>
        Nome do feriado
        <input type="text" name="nome" maxLength={60} list={idSugestoes} autoComplete="off" defaultValue={ponto.nome} />
      </label>
      <datalist id={idSugestoes}><option value={ponto.rotulo} /></datalist>
      {ponto.datas_calculadas.map((_, i) => (
        <label key={i}>
          {varias ? `${i + 1}º dia${i > 0 ? ' (opcional)' : ''}` : 'Data'}
          <input type="date" name={`data${i}`} defaultValue={ponto.datas[i] ? iso(ponto.datas[i]) : ''} />
        </label>
      ))}
      <p className="dica-campo">
        Calculado pelo sistema em {ano}: {datasDoPonto({ ...ponto, datas: ponto.datas_calculadas })}.
        A data editada vale só em {ano}; nos próximos anos o sistema volta a calcular.
      </p>
      <label>
        Justificativa (opcional)
        <textarea name="justificativa" maxLength={200} defaultValue={ponto.justificativa ?? ''} />
      </label>
    </ModalFormulario>
  )
}
