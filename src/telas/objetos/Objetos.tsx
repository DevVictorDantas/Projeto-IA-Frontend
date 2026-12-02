import { useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../../api/cliente'
import { FotoObjeto } from '../../componentes/FotoObjeto'
import { Icone } from '../../componentes/Icone'
import { ListaErros, ModalConfirmar } from '../../componentes/Modal'
import { CabecalhoPagina, EstadoVazio, Esqueleto } from '../../componentes/Visual'
import { useContaTrabalho } from '../../contexto/contaTrabalho'
import '../../estilos/objetos.css'
import { useDados } from '../../util/useDados'
import { SITUACOES_OBJETO, type SituacaoObjeto } from '../comunidade/tipos'
import { CATEGORIAS, confirmacaoExclusao, type ObjetoResumo } from './comum'
import { FiltrosObjetos } from './FiltrosObjetos'
import { ModalObjeto } from './ModalObjeto'
import { TagStatus } from './TagStatus'

type Lista = { itens: ObjetoResumo[]; mensagem: string | null; categorias: string[] }

type Janela = { tipo: 'novo' } | { tipo: 'editar'; objeto: ObjetoResumo } | { tipo: 'excluir'; objeto: ObjetoResumo } | null

type Visao = 'grade' | 'lista'

/** Chave do localStorage com a última visualização escolhida (grade ou lista). */
const CHAVE_VISAO = 'emprestaAi.visaoObjetos'

/** Lê a visualização guardada; sem localStorage (ou com erro), começa em grade. */
function visaoGuardada(): Visao {
  try {
    return localStorage.getItem(CHAVE_VISAO) === 'lista' ? 'lista' : 'grade'
  } catch {
    return 'grade'
  }
}

function guardarVisao(v: Visao) {
  try {
    localStorage.setItem(CHAVE_VISAO, v)
  } catch {
    // Sem localStorage (modo privado, bloqueado): a escolha vale só enquanto a tela estiver aberta.
  }
}

const plural = (n: number, um: string, varios: string) => `${n} ${n === 1 ? um : varios}`

/** Contagem do cabeçalho, com os dados já carregados (ex.: "12 objetos · 3 emprestados"). */
function resumo(itens: ObjetoResumo[]): string {
  const emprestados = itens.filter(o => o.status === 'Emprestado').length
  const partes = [plural(itens.length, 'objeto', 'objetos')]
  if (emprestados) partes.push(plural(emprestados, 'emprestado', 'emprestados'))
  return partes.join(' · ')
}

/** Alternar grade/lista: dois botões com aria-pressed. */
function AlternarVisao({ visao, aoMudar }: { visao: Visao; aoMudar: (v: Visao) => void }) {
  return (
    <div className="alternar-visao" role="group" aria-label="Visualização">
      <button type="button" aria-pressed={visao === 'grade'} aria-label="Ver em grade" title="Ver em grade" onClick={() => aoMudar('grade')}>
        <Icone nome="grade" /><span className="rotulo-visao" aria-hidden="true">Grade</span>
      </button>
      <button type="button" aria-pressed={visao === 'lista'} aria-label="Ver em lista" title="Ver em lista" onClick={() => aoMudar('lista')}>
        <Icone nome="lista" /><span className="rotulo-visao" aria-hidden="true">Lista</span>
      </button>
    </div>
  )
}

/** HU02–HU05 — lista de objetos com status (RN10), filtro por categoria (HU03) e busca por nome (FORA DA ESPEC). */
export function Objetos() {
  const { comConta } = useContaTrabalho()
  const [categoria, setCategoria] = useState('')
  const [busca, setBusca] = useState('')
  const [situacoes, setSituacoes] = useState<SituacaoObjeto[]>([...SITUACOES_OBJETO])
  const [janela, setJanela] = useState<Janela>(null)
  const [visao, setVisao] = useState<Visao>(visaoGuardada)

  const filtros = new URLSearchParams()
  situacoes.forEach(s => filtros.append('situacao', s))
  if (categoria) filtros.set('categoria', categoria)
  if (busca.trim()) filtros.set('busca', busca.trim())
  const query = filtros.toString()
  const lista = useDados<Lista>(comConta(`/objetos${query ? `?${query}` : ''}`))
  const categorias = lista.dados?.categorias ?? CATEGORIAS

  function alternar(s: SituacaoObjeto, marcado: boolean) {
    setSituacoes(SITUACOES_OBJETO.filter(x => (x === s ? marcado : situacoes.includes(x))))
  }

  function mudarVisao(v: Visao) {
    setVisao(v)
    guardarVisao(v)
  }

  async function excluir(objeto: ObjetoResumo) {
    await api(comConta(`/objetos/${objeto.id}`), { metodo: 'DELETE' })
    lista.recarregar()
  }

  const botoesDoObjeto = (o: ObjetoResumo) => (
    <>
      <button type="button" className="sec" onClick={() => setJanela({ tipo: 'editar', objeto: o })} aria-label={`Editar ${o.nome}`}>Editar</button>
      <button type="button" className="perigo" onClick={() => setJanela({ tipo: 'excluir', objeto: o })} aria-label={`Excluir ${o.nome}`}>Excluir</button>
    </>
  )

  return (
    <>
      <CabecalhoPagina icone="objetos" titulo="Meus objetos" subtitulo={lista.dados ? resumo(lista.dados.itens) : undefined}>
        <button type="button" className="prim" onClick={() => setJanela({ tipo: 'novo' })}>
          <Icone nome="mais" />Novo objeto
        </button>
      </CabecalhoPagina>

      <FiltrosObjetos
        prefixo="f" busca={busca} aoBuscar={setBusca} categoria={categoria} aoEscolherCategoria={setCategoria}
        categorias={categorias} situacoes={situacoes} aoAlternar={alternar}
      >
        <AlternarVisao visao={visao} aoMudar={mudarVisao} />
      </FiltrosObjetos>

      {lista.erro ? (
        <div className="cartao"><ListaErros erros={lista.erro} /></div>
      ) : !lista.dados ? (
        <Esqueleto tipo="cartoes" linhas={6} />
      ) : lista.dados.itens.length === 0 ? (
        <div className="cartao">
          <EstadoVazio icone="objetos" mensagem={lista.dados.mensagem ?? ''} />
        </div>
      ) : visao === 'grade' ? (
        <ul className="grade-objetos">
          {lista.dados.itens.map(o => (
            <li key={o.id} className="cartao-objeto">
              <FotoObjeto objeto={o} />
              <div className="corpo">
                {/* O link "estica" sobre o cartão inteiro (::after); os botões ficam por cima. */}
                <Link className="nome-objeto" to={`/objetos/${o.id}`}>{o.nome}</Link>
                <span className="detalhe-objeto-cartao">{o.categoria} · {o.estado_conservacao}</span>
                <TagStatus objeto={o} />
                <div className="acoes-cartao">{botoesDoObjeto(o)}</div>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className="cartao tabela">
          <table>
            <thead>
              <tr>
                <th scope="col">Nome</th>
                <th scope="col">Categoria</th>
                <th scope="col">Estado de conservação</th>
                <th scope="col">Status</th>
                <th scope="col" className="acoes">Ações</th>
              </tr>
            </thead>
            <tbody>
              {lista.dados.itens.map(o => (
                <tr key={o.id}>
                  <td className="titulo-linha">
                    <span className="nome-com-foto">
                      <FotoObjeto objeto={o} classe="mini-tabela" />
                      <Link className="link" to={`/objetos/${o.id}`}>{o.nome}</Link>
                    </span>
                  </td>
                  <td data-rotulo="Categoria">{o.categoria}</td>
                  <td data-rotulo="Estado de conservação">{o.estado_conservacao}</td>
                  <td data-rotulo="Status"><TagStatus objeto={o} /></td>
                  <td className="acoes">{botoesDoObjeto(o)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {(janela?.tipo === 'novo' || janela?.tipo === 'editar') && (
        <ModalObjeto
          objeto={janela.tipo === 'editar' ? janela.objeto : undefined}
          categorias={categorias}
          aoFechar={() => setJanela(null)}
          aoSalvar={lista.recarregar}
        />
      )}
      {janela?.tipo === 'excluir' && (
        <ModalConfirmar
          titulo="Excluir objeto"
          mensagem={confirmacaoExclusao(janela.objeto.nome)}
          aoConfirmar={() => excluir(janela.objeto)}
          aoFechar={() => setJanela(null)}
        />
      )}
    </>
  )
}
