import { Fragment, useId, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api } from '../../api/cliente'
import { FotoObjeto } from '../../componentes/FotoObjeto'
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
  /** A devolução tem foto (GET /emprestimos/{id}/foto-devolucao). */
  tem_foto_devolucao?: boolean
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

/** Resumo do item compactado: do empréstimo ao encerramento (ou à data limite, se em aberto). */
function periodo(item: ItemHistorico): string {
  return `${formatarData(item.data_emprestimo)} a ${formatarData(item.data_encerramento ?? item.data_limite)}`
}

/**
 * RN51 — um empréstimo do histórico, do mais recente para o mais antigo (RN50, ordem da API).
 * Começa compactado (contato, período e situação); clicar no contato amplia e mostra tudo.
 */
function ItemDoHistorico({ item, objeto }: { item: ItemHistorico; objeto: ObjetoResumo }) {
  const { comConta } = useContaTrabalho()
  const [aberto, setAberto] = useState(false)
  const idDetalhes = useId()
  const extras: [string, string][] = []
  if (item.observacao) extras.push(['Observações', item.observacao])
  if (item.solicitada_pelo_dono || item.justificativa_devolucao) extras.push(['Justificativa (solicitada pelo dono)', item.justificativa_devolucao ?? ''])
  if (item.situacao === 'Não devolvido') extras.push(['Motivo da não devolução', item.motivo_nao_devolucao ?? ''])
  return (
    <li className={aberto ? 'ampliado' : 'compactado'}>
      <div className="linha entre cab-item">
        <div>
          <h3>
            <button
              type="button" className="alternar-item" aria-expanded={aberto} aria-controls={idDetalhes}
              onClick={() => setAberto(a => !a)}
            >
              <Icone nome="seta" />{item.contato}
            </button>
          </h3>
          <span className="periodo-item">{periodo(item)}</span>
        </div>
        <div className="linha">
          <TagSituacao situacao={item.situacao} />
          <Link className="link" to={`/emprestimos/${item.id}`}>Abrir empréstimo</Link>
        </div>
      </div>
      <div id={idDetalhes} hidden={!aberto}>
      {aberto && (<>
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
      {item.tem_foto_devolucao && (
        // Foto da devolução ao lado da foto do objeto (RN79), para comparar o estado.
        <div className="fotos-emprestimo fotos-historico">
          <figure>
            <FotoObjeto objeto={objeto} />
            <figcaption>Foto do objeto</figcaption>
          </figure>
          <figure>
            <FotoObjeto
              objeto={{ id: `dev:${item.id}`, nome: objeto.nome, categoria: objeto.categoria, foto_atualizada_em: item.data_encerramento ?? 'devolucao' }}
              caminho={comConta(`/emprestimos/${item.id}/foto-devolucao`)}
              alt={`Foto da devolução de ${objeto.nome}`}
            />
            <figcaption>Foto da devolução</figcaption>
          </figure>
        </div>
      )}
      </>)}
      </div>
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
        <div className={o.foto_atualizada_em ? 'detalhe-objeto com-foto' : 'detalhe-objeto'}>
          {o.foto_atualizada_em && <FotoObjeto objeto={o} classe="foto-detalhe" />}
          <dl className="dados">
            <dt>Categoria</dt><dd>{o.categoria}</dd>
            <dt>Estado de conservação</dt><dd>{o.estado_conservacao}</dd>
            <dt>Status</dt><dd><TagStatus objeto={o} /></dd>
            <dt>Observação</dt><dd className="texto-livre">{o.observacao || '—'}</dd>
          </dl>
        </div>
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
          {historico.dados.itens.map(item => <ItemDoHistorico key={item.id} item={item} objeto={o} />)}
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
