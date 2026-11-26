import { Fragment, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api } from '../../api/cliente'
import { Icone } from '../../componentes/Icone'
import { ListaErros, ModalConfirmar } from '../../componentes/Modal'
import { useContaTrabalho } from '../../contexto/contaTrabalho'
import '../../estilos/objetos.css'
import { formatarData } from '../../util/datas'
import { useDados } from '../../util/useDados'
import { ModalNovoEmprestimo } from '../emprestimos/ModalNovoEmprestimo'
import { confirmacaoExclusao, type ObjetoResumo } from './comum'
import { ModalObjeto } from './ModalObjeto'
import { TagStatus } from './TagStatus'

type Renovacao = { texto: string }
type ItemHistorico = {
  id: string
  contato: string
  data_emprestimo: string
  data_limite: string
  data_encerramento: string | null
  situacao: string
  tempo_emprestado: number
  houve_atraso: string
  estado_saida: string
  estado_retorno: string | null
  solicitada_pelo_dono: boolean | null
  renovacoes: Renovacao[]
  observacao: string | null
  justificativa_devolucao: string | null
  motivo_nao_devolucao: string | null
  aberto: boolean
}
type Historico = { objeto: { id: string; nome: string }; itens: ItemHistorico[]; mensagem: string | null }

const dias = (n: number) => (n === 1 ? '1 dia' : `${n} dias`)

/** Situação sempre com texto (seção 10): Ativo aparece como "Vigente", como no filtro (RN42). */
function TagSituacao({ situacao }: { situacao: string }) {
  if (situacao === 'Ativo') return <span className="tag vigente">Vigente</span>
  if (situacao === 'Atrasado') return <span className="tag atrasado">Atrasado</span>
  return <span className="tag encerrado">{situacao}</span>
}

function textoSituacao(item: ItemHistorico): string {
  if (!item.aberto) return item.situacao
  return `Em aberto (${item.situacao === 'Atrasado' ? 'Atrasado' : 'Vigente'})`
}

function textoEncerramento(item: ItemHistorico): string {
  if (!item.data_encerramento) return '—'
  // LACUNA (RN51): de não devolvido, mostra a data em que deveria ter sido devolvido (RN52), como no protótipo.
  if (item.situacao === 'Não devolvido') return `${formatarData(item.data_encerramento)} (data em que deveria ter sido devolvido)`
  return formatarData(item.data_encerramento)
}

/** RN51 — um empréstimo do histórico, do mais recente para o mais antigo (RN50, ordem da API). */
function ItemDoHistorico({ item }: { item: ItemHistorico }) {
  const extras: [string, string][] = []
  if (item.observacao) extras.push(['Observações', item.observacao])
  if (item.solicitada_pelo_dono || item.justificativa_devolucao) extras.push(['Justificativa (solicitada pelo dono)', item.justificativa_devolucao ?? ''])
  if (item.situacao === 'Não devolvido') extras.push(['Motivo da não devolução', item.motivo_nao_devolucao ?? ''])
  return (
    <li>
      <div className="linha entre cab-item">
        <h3>{item.contato}</h3>
        <div className="linha">
          <TagSituacao situacao={item.situacao} />
          <Link className="link" to={`/emprestimos/${item.id}`}>Abrir empréstimo</Link>
        </div>
      </div>
      <dl className="dados">
        <dt>Data do empréstimo</dt><dd>{formatarData(item.data_emprestimo)}</dd>
        <dt>Data limite final</dt><dd>{formatarData(item.data_limite)}</dd>
        <dt>Data de encerramento</dt><dd>{textoEncerramento(item)}</dd>
        <dt>Situação</dt><dd>{textoSituacao(item)}</dd>
        <dt>Tempo emprestado</dt><dd>{dias(item.tempo_emprestado)}</dd>
        <dt>Houve atraso</dt><dd>{item.houve_atraso}</dd>
        <dt>Estado na saída / no retorno</dt><dd>{item.estado_saida} / {item.estado_retorno || '—'}</dd>
        <dt>Renovações</dt>
        <dd>{item.renovacoes.length ? item.renovacoes.map(r => <div key={r.texto}>{r.texto}</div>) : 'Nenhuma'}</dd>
        {extras.map(([rotulo, valor]) => (
          <Fragment key={rotulo}>
            <dt>{rotulo}</dt><dd>{valor}</dd>
          </Fragment>
        ))}
      </dl>
    </li>
  )
}

type Janela = 'editar' | 'excluir' | 'emprestar' | null

/** HU14 — detalhe do objeto e histórico de empréstimos. */
export function Objeto() {
  const { id = '' } = useParams()
  const navegar = useNavigate()
  const { comConta } = useContaTrabalho()
  const objeto = useDados<ObjetoResumo>(comConta(`/objetos/${id}`))
  const historico = useDados<Historico>(comConta(`/objetos/${id}/historico`))
  const [janela, setJanela] = useState<Janela>(null)

  function recarregar() {
    objeto.recarregar()
    historico.recarregar()
  }

  async function excluir() {
    await api(comConta(`/objetos/${id}`), { metodo: 'DELETE' })
    navegar('/objetos')
  }

  const voltar = (
    <p className="voltar"><Link className="link" to="/objetos"><Icone nome="voltar" />Objetos</Link></p>
  )

  if (objeto.erro) return <>{voltar}<ListaErros erros={objeto.erro} /></>
  if (!objeto.dados) return <>{voltar}<p className="carregando">Carregando…</p></>
  const o = objeto.dados

  return (
    <>
      {voltar}
      <div className="cartao">
        <div className="linha entre">
          <h1>{o.nome}</h1>
          <div className="linha">
            {o.status === 'Disponível' && (
              <button type="button" className="prim" onClick={() => setJanela('emprestar')}>Emprestar</button>
            )}
            <button type="button" className="sec" onClick={() => setJanela('editar')}>Editar</button>
            <button type="button" className="perigo" onClick={() => setJanela('excluir')}>Excluir</button>
          </div>
        </div>
        <dl className="dados">
          <dt>Categoria</dt><dd>{o.categoria}</dd>
          <dt>Estado de conservação</dt><dd>{o.estado_conservacao}</dd>
          <dt>Status</dt><dd><TagStatus objeto={o} /></dd>
        </dl>
      </div>

      <h2>Histórico</h2>
      {historico.erro ? (
        <ListaErros erros={historico.erro} />
      ) : !historico.dados ? (
        <p className="carregando">Carregando…</p>
      ) : historico.dados.itens.length === 0 ? (
        <p className="vazio">{historico.dados.mensagem}</p>
      ) : (
        <ul className="historico">
          {historico.dados.itens.map(item => <ItemDoHistorico key={item.id} item={item} />)}
        </ul>
      )}

      {janela === 'editar' && <ModalObjeto objeto={o} aoFechar={() => setJanela(null)} aoSalvar={recarregar} />}
      {janela === 'excluir' && (
        <ModalConfirmar titulo="Excluir objeto" mensagem={confirmacaoExclusao(o.nome)} aoConfirmar={excluir} aoFechar={() => setJanela(null)} />
      )}
      {janela === 'emprestar' && (
        <ModalNovoEmprestimo objetoId={o.id} aoFechar={() => setJanela(null)} />
      )}
    </>
  )
}
