import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { FotoObjeto } from '../../componentes/FotoObjeto'
import { Icone } from '../../componentes/Icone'
import { ListaErros } from '../../componentes/Modal'
import { useContaTrabalho } from '../../contexto/contaTrabalho'
import '../../estilos/objetos.css'
import '../../estilos/peguei-emprestado.css'
import { formatarData, formatarInstante } from '../../util/datas'
import { useDados } from '../../util/useDados'
import { TagSituacao } from '../emprestimos/TagSituacao'
import { ModalInformarDevolucao } from './ModalInformarDevolucao'
import { FotoDoPegado } from './PegueiEmprestado'
import type { ItemPegueiEmprestado } from './tipos'

const dias = (n: number) => (n === 1 ? '1 dia' : `${n} dias`)
const emAberto = (situacao: string) => situacao === 'Ativo' || situacao === 'Atrasado'

/** Detalhe de um empréstimo que a conta pegou: só leitura, exceto "Informar devolução". */
export function DetalhePegueiEmprestado() {
  const { id = '' } = useParams()
  const { comConta } = useContaTrabalho()
  const { dados: e, erro, recarregar } = useDados<ItemPegueiEmprestado>(comConta(`/peguei-emprestado/${id}`))
  const [informar, setInformar] = useState(false)

  const voltar = (
    <p className="voltar"><Link className="link" to="/peguei-emprestado"><Icone nome="voltar" />Peguei emprestado</Link></p>
  )
  if (erro) return <>{voltar}<div className="cartao"><ListaErros erros={erro} /></div></>
  if (!e) return <>{voltar}<p className="carregando">Carregando…</p></>

  const aberto = emAberto(e.situacao)
  const aviso = e.aviso_devolucao

  return (
    <>
      {voltar}
      <div className="cartao">
        <div className="linha entre">
          <h1>{e.objeto.nome}</h1>
          <TagSituacao emprestimo={e} />
        </div>
        <p className="suave sub-pegado">de {e.dono.username}</p>
        {aviso && (
          <div className="aviso informada" role="status">
            <p>Devolução informada em {formatarInstante(aviso.informado_em)} — aguardando o dono</p>
            <p className="pequeno">Data da devolução: {formatarData(aviso.data_devolucao)}</p>
            {aviso.comentario && <p className="pequeno texto-livre">{aviso.comentario}</p>}
          </div>
        )}
        {!aviso && e.aviso_recusado_em && (
          <p className="aviso erro">O dono não confirmou a devolução informada em {formatarInstante(e.aviso_recusado_informado_em ?? e.aviso_recusado_em)}</p>
        )}
        {e.pode_informar_devolucao && (
          <div className="linha acoes-emprestimo">
            <button type="button" className="prim" onClick={() => setInformar(true)}>Informar devolução</button>
          </div>
        )}

        <div className="fotos-emprestimo">
          <figure>
            <FotoDoPegado item={e} />
            <figcaption>Foto do objeto</figcaption>
          </figure>
          {aviso && (
            <figure>
              <FotoObjeto
                objeto={{ id: `aviso:pe:${e.id}`, nome: e.objeto.nome, categoria: e.objeto.categoria, foto_atualizada_em: aviso.informado_em }}
                caminho={comConta(`/peguei-emprestado/${e.id}/foto-aviso`)}
                alt={`Foto enviada ao informar a devolução de ${e.objeto.nome}`}
              />
              <figcaption>Foto enviada ao informar a devolução</figcaption>
            </figure>
          )}
          {e.tem_foto_devolucao && (
            <figure>
              <FotoObjeto
                objeto={{ id: `dev:pe:${e.id}`, nome: e.objeto.nome, categoria: e.objeto.categoria, foto_atualizada_em: e.data_devolucao ?? 'devolucao' }}
                caminho={comConta(`/peguei-emprestado/${e.id}/foto-devolucao`)}
                alt={`Foto da devolução de ${e.objeto.nome}`}
              />
              <figcaption>Foto da devolução</figcaption>
            </figure>
          )}
        </div>

        <dl className="dados">
          <dt>Dono</dt>
          <dd>{e.dono.username} (<a href={`mailto:${e.dono.email}`}>{e.dono.email}</a>)</dd>
          <dt>Data do empréstimo</dt><dd>{formatarData(e.data_emprestimo)}</dd>
          <dt>Data limite</dt><dd>{aberto && e.texto_prazo ? `${formatarData(e.data_limite)} — ${e.texto_prazo}` : formatarData(e.data_limite)}</dd>
          <dt>Estado na saída</dt><dd>{e.estado_saida}</dd>
          {e.situacao === 'Devolvido' && (
            <>
              <dt>Data de devolução</dt><dd>{formatarData(e.data_devolucao)}</dd>
              <dt>Estado no retorno</dt><dd>{e.estado_retorno}</dd>
              <dt>Atraso</dt>
              <dd>{e.dias_atraso_devolucao ? `Devolvido com atraso de ${dias(e.dias_atraso_devolucao)}` : 'Sem atraso'}</dd>
              {e.justificativa_devolucao && <><dt>Justificativa (solicitada pelo dono)</dt><dd className="texto-livre">{e.justificativa_devolucao}</dd></>}
            </>
          )}
          {e.situacao === 'Não devolvido' && (
            <><dt>Motivo da não devolução</dt><dd className="texto-livre">{e.motivo_nao_devolucao}</dd></>
          )}
          <dt>Observação</dt><dd className="texto-livre">{e.observacao || '—'}</dd>
          <dt>Observação do objeto</dt><dd className="texto-livre">{e.objeto.observacao || '—'}</dd>
          <dt>Renovações</dt>
          <dd>{e.renovacoes.length ? e.renovacoes.map(r => <div key={r.texto}>{r.texto}</div>) : 'Nenhuma'}</dd>
        </dl>
      </div>

      {informar && <ModalInformarDevolucao item={e} aoFechar={() => setInformar(false)} aoSalvar={recarregar} />}
    </>
  )
}
