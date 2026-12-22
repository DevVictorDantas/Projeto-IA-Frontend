import { useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ErroApi, MSG_SEM_SERVIDOR, api } from '../../api/cliente'
import { ListaAvisos, type ListaAvisosWhatsapp } from '../../componentes/AvisosWhatsapp'
import { FotoObjeto } from '../../componentes/FotoObjeto'
import { Icone } from '../../componentes/Icone'
import { ListaErros, ModalConfirmar } from '../../componentes/Modal'
import { CabecalhoPagina, Esqueleto, NomeDaConta, Pessoa } from '../../componentes/Visual'
import { useAviso } from '../../contexto/aviso'
import { useContaTrabalho } from '../../contexto/contaTrabalho'
import { formatarData, formatarInstante } from '../../util/datas'
import { useDados } from '../../util/useDados'
import { LinhaDoTempo } from './LinhaDoTempo'
import { AvisoConvite } from './AvisoConvite'
import { ModalCancelar, ModalDevolucao, ModalNaoDevolucao, ModalRenovar } from './ModaisAcoes'
import { TagSituacao } from './TagSituacao'
import type { DetalheEmprestimo, ItemEmprestimo } from './tipos'
import '../../estilos/emprestimos.css'

type Janela = 'renovar' | 'devolucao' | 'confirmar' | 'recusar' | 'nao-devolucao' | 'cancelar' | null

function dias(n: number): string {
  return n === 1 ? '1 dia' : `${n} dias`
}

/** Detalhe do empréstimo: HU09 (renovar), HU10 (devolução), HU11 (não devolução), cancelar, RN21 (observação). */
export function Emprestimo() {
  const { id = '' } = useParams()
  const { comConta } = useContaTrabalho()
  const avisar = useAviso()
  const navegar = useNavigate()
  const caminho = `/emprestimos/${id}`
  const { dados: e, erro, recarregar } = useDados<DetalheEmprestimo>(comConta(caminho))
  // RN150: avisos pelo WhatsApp deste empréstimo (sem telefone); o cartão só aparece com algum aviso.
  const avisosWhatsapp = useDados<ListaAvisosWhatsapp>(comConta(`${caminho}/avisos-whatsapp`))
  const [janela, setJanela] = useState<Janela>(null)
  const [errosObs, setErrosObs] = useState<string[]>([])

  const voltar = (
    <p className="voltar">
      <button type="button" className="link linha" onClick={() => navegar('/emprestimos')}>
        <Icone nome="voltar" />Emprestei
      </button>
    </p>
  )

  if (erro) return <>{voltar}<div className="cartao"><ListaErros erros={erro} /></div></>
  if (!e) return <>{voltar}<Esqueleto linhas={4} /></>

  const aberto = e.acoes.registrar_devolucao
  const aviso = e.aviso_devolucao ?? null
  const tituloAviso = aviso ? `Devolução informada por ${aviso.username} em ${formatarInstante(aviso.informado_em)}` : ''

  function depoisDe(mensagem: (atualizado: ItemEmprestimo) => string) {
    return (atualizado: ItemEmprestimo) => {
      avisar(mensagem(atualizado), 'ok', caminho)
      recarregar()
      avisosWhatsapp.recarregar()  // a ação pode ter gerado aviso novo
    }
  }

  async function salvarObservacao(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    const observacao = String(new FormData(evento.currentTarget).get('observacao') ?? '')
    try {
      await api(comConta(caminho), { metodo: 'PATCH', corpo: { observacao } })
      setErrosObs([])
      avisar('Observação salva.', 'ok', caminho)
      recarregar()
    } catch (falha) {
      setErrosObs(falha instanceof ErroApi ? falha.mensagens : [MSG_SEM_SERVIDOR])
    }
  }

  async function cancelar() {
    await api(comConta(`${caminho}/cancelamento`), { metodo: 'POST' })
    avisar('Empréstimo cancelado.', 'ok', caminho)
    recarregar()
    avisosWhatsapp.recarregar()
  }

  // Devolvido: o cancelamento só serve para corrigir um registro feito por engano (RN60), então sai das
  // ações principais e fica num link discreto no fim da página (D71). Não devolvido mantém o botão.
  const cancelarDiscreto = e.acoes.cancelar && e.situacao === 'Devolvido'
  const cancelarNoTopo = e.acoes.cancelar && !cancelarDiscreto

  return (
    <>
      {voltar}
      <CabecalhoPagina
        icone="emprestimos"
        titulo={`${e.objeto.nome} com ${e.contato.nome}`}
        subtitulo={(
          <span className="subtitulo-emprestimo">
            <TagSituacao emprestimo={e} />
            <span>Emprestado em {formatarData(e.data_emprestimo)}</span>
          </span>
        )}
      />
      {(e.acoes.renovar || e.acoes.registrar_devolucao || e.acoes.registrar_nao_devolucao || cancelarNoTopo) && (
        <div className="linha acoes-emprestimo">
          {e.acoes.renovar && (
            <button type="button" className="prim" onClick={() => setJanela('renovar')}><Icone nome="relogio" />Renovar</button>
          )}
          {e.acoes.registrar_devolucao && (
            <button type="button" className="sec" onClick={() => setJanela('devolucao')}><Icone nome="check" />Registrar devolução</button>
          )}
          {e.acoes.registrar_nao_devolucao && (
            <button type="button" className="sec" onClick={() => setJanela('nao-devolucao')}><Icone nome="alerta" />Registrar perda/não devolução</button>
          )}
          {cancelarNoTopo && (
            <button type="button" className="perigo" onClick={() => setJanela('cancelar')}><Icone nome="fechar" />Cancelar empréstimo</button>
          )}
        </div>
      )}
      {e.aviso_renovacao && <p className="aviso erro">{e.aviso_renovacao}</p>}
      {aviso && (
        // Devolução informada por quem pegou emprestado: o dono confirma (vira a devolução) ou recusa.
        <section className="aviso informada aviso-devolucao" aria-label={tituloAviso}>
          <div className="corpo-aviso">
            <p>{tituloAviso}</p>
            <p>Data da devolução: {formatarData(aviso.data_devolucao)}</p>
            {aviso.comentario && <p className="texto-livre">{aviso.comentario}</p>}
            <div className="linha">
              {e.acoes.confirmar_devolucao && (
                <button type="button" className="prim" onClick={() => setJanela('confirmar')}>Confirmar devolução</button>
              )}
              {e.acoes.recusar_aviso && (
                <button type="button" className="sec" onClick={() => setJanela('recusar')}>Recusar aviso</button>
              )}
            </div>
          </div>
          <FotoObjeto
            objeto={{ id: `aviso:${e.id}`, nome: e.objeto.nome, categoria: e.objeto.categoria, foto_atualizada_em: aviso.informado_em }}
            caminho={comConta(`/emprestimos/${e.id}/foto-aviso`)}
            alt={`Foto enviada por ${aviso.username}`}
            classe="foto-aviso"
          />
        </section>
      )}

      <AvisoConvite key={e.contato.id ?? ''} contato={e.contato} />

      {/* Duas colunas no computador: objeto, contato e dados | linha do tempo. Uma coluna até 760px. */}
      <div className="detalhe-emprestimo">
        <div className="coluna-dados">
          <section className="cartao ficha-emprestimo" aria-label="Dados do empréstimo">
            {e.tem_foto_devolucao ? (
              <div className="fotos-emprestimo">
                <figure>
                  <FotoObjeto objeto={e.objeto} />
                  <figcaption>Foto do objeto</figcaption>
                </figure>
                <figure>
                  <FotoObjeto
                    objeto={{ id: `dev:${e.id}`, nome: e.objeto.nome, categoria: e.objeto.categoria, foto_atualizada_em: e.data_devolucao ?? 'devolucao' }}
                    caminho={comConta(`/emprestimos/${e.id}/foto-devolucao`)}
                    alt={`Foto da devolução de ${e.objeto.nome}`}
                  />
                  <figcaption>Foto da devolução</figcaption>
                </figure>
              </div>
            ) : (
              <FotoObjeto objeto={e.objeto} classe="foto-ficha" />
            )}
            <dl className="dados">
              <dt>Objeto</dt>
              <dd><button type="button" className="link" onClick={() => navegar(`/objetos/${e.objeto.id}`)}>{e.objeto.nome}</button></dd>
              <dt>Contato</dt><dd><Pessoa nome={e.contato.nome} detalhe={e.contato.nome_completo && <NomeDaConta contato={e.contato} />} /></dd>
              <dt>Data do empréstimo</dt><dd>{formatarData(e.data_emprestimo)}</dd>
              <dt>Prazo original</dt><dd>{dias(e.prazo_dias)}</dd>
              <dt>Data limite</dt><dd>{aberto && e.texto_prazo ? `${formatarData(e.data_limite)} — ${e.texto_prazo}` : formatarData(e.data_limite)}</dd>
              <dt>Estado na saída</dt><dd>{e.estado_saida}</dd>
              <dt>Situação</dt><dd>{aberto ? e.situacao_filtro : e.situacao}</dd>
              {e.situacao === 'Cancelado' && <><dt>Cancelado em</dt><dd>{formatarInstante(e.cancelado_em)}</dd></>}
              {e.situacao === 'Devolvido' && (
                <>
                  <dt>Data de devolução</dt><dd>{formatarData(e.data_devolucao)}</dd>
                  <dt>Estado no retorno</dt><dd>{e.estado_retorno}</dd>
                  <dt>Atraso</dt>
                  <dd>{e.dias_atraso_devolucao ? `Devolvido com atraso de ${dias(e.dias_atraso_devolucao)}` : 'Sem atraso'}</dd>
                  {(e.solicitada_pelo_dono || e.justificativa_devolucao) && (
                    <><dt>Solicitada pelo dono</dt><dd>{e.justificativa_devolucao}</dd></>
                  )}
                </>
              )}
              {e.situacao === 'Não devolvido' && (
                <>
                  <dt>Deveria ter sido devolvido em</dt><dd>{formatarData(e.data_prevista_devolucao)}</dd>
                  <dt>Motivo</dt><dd>{e.motivo_nao_devolucao}</dd>
                </>
              )}
            </dl>
          </section>

          <div className="cartao">
            {e.acoes.editar_observacao ? (
              // RN21: observação editável enquanto o empréstimo estiver em aberto
              <form noValidate onSubmit={salvarObservacao}>
                <ListaErros erros={errosObs} />
                <label>
                  Observação
                  <textarea name="observacao" maxLength={500} defaultValue={e.observacao ?? ''} key={e.observacao ?? ''} />
                </label>
                <button type="submit" className="sec">Salvar observação</button>
              </form>
            ) : (
              <dl className="dados"><dt>Observação</dt><dd>{e.observacao || '—'}</dd></dl>
            )}
          </div>

          <div className="cartao">
            <h2>Renovações</h2>
            {e.renovacoes.length ? (
              <table>
                <thead>
                  <tr>
                    <th scope="col">Data da renovação</th>
                    <th scope="col">Dias adicionados</th>
                    <th scope="col">Data limite anterior</th>
                    <th scope="col">Nova data limite</th>
                  </tr>
                </thead>
                <tbody>
                  {e.renovacoes.map((r, i) => (
                    <tr key={i}>
                      <td data-rotulo="Data da renovação">{formatarData(r.data_renovacao)}</td>
                      <td data-rotulo="Dias adicionados">{r.dias_adicionais}</td>
                      <td data-rotulo="Data limite anterior">{formatarData(r.data_limite_anterior)}</td>
                      <td data-rotulo="Nova data limite">{formatarData(r.data_limite_nova)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="vazio">Nenhuma renovação</p>
            )}
          </div>

          {!!avisosWhatsapp.dados?.itens.length && (
            <section className="cartao avisos-emprestimo" aria-labelledby="titulo-avisos-emprestimo">
              <h2 id="titulo-avisos-emprestimo">Avisos pelo WhatsApp</h2>
              <ListaAvisos itens={avisosWhatsapp.dados.itens} comPara />
            </section>
          )}
        </div>
        <aside className="coluna-tempo">
          <LinhaDoTempo emprestimo={e} />
        </aside>
      </div>

      {cancelarDiscreto && (
        <p className="cancelar-discreto">
          Registrou por engano?{' '}
          <button type="button" className="link" onClick={() => setJanela('cancelar')}>Cancelar empréstimo</button>
        </p>
      )}

      {janela === 'renovar' && (
        <ModalRenovar
          emprestimo={e}
          aoFechar={() => setJanela(null)}
          aoSalvar={depoisDe(a => `Empréstimo renovado até ${formatarData(a.data_limite)}.`)}
        />
      )}
      {janela === 'devolucao' && (
        <ModalDevolucao
          emprestimo={e}
          aoFechar={() => setJanela(null)}
          aoSalvar={depoisDe(a => `Devolução de ${a.objeto.nome} registrada.`)}
        />
      )}
      {janela === 'confirmar' && (
        <ModalDevolucao
          emprestimo={e}
          confirmar
          aoFechar={() => setJanela(null)}
          aoSalvar={depoisDe(a => `Devolução de ${a.objeto.nome} registrada.`)}
        />
      )}
      {janela === 'recusar' && aviso && (
        <ModalConfirmar
          titulo="Recusar aviso"
          mensagem={`Recusar a devolução informada por ${aviso.username}? O empréstimo continua em aberto, e ${aviso.username} verá que você não confirmou e poderá informar de novo.`}
          botao="Recusar aviso"
          aoFechar={() => setJanela(null)}
          aoConfirmar={async () => {
            await api(comConta(`/emprestimos/${e.id}/aviso-devolucao`), { metodo: 'DELETE' })
            recarregar()
          }}
        />
      )}
      {janela === 'nao-devolucao' && (
        <ModalNaoDevolucao
          emprestimo={e}
          aoFechar={() => setJanela(null)}
          aoSalvar={depoisDe(a => `${a.objeto.nome} registrado como não devolvido.`)}
        />
      )}
      {janela === 'cancelar' && (
        <ModalCancelar emprestimo={e} aoConfirmar={cancelar} aoFechar={() => setJanela(null)} />
      )}
    </>
  )
}
