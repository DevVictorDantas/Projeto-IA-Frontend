import { useState } from 'react'
import { api } from '../../api/cliente'
import { ModalConfirmar } from '../../componentes/Modal'
import { useAviso } from '../../contexto/aviso'
import { useContaTrabalho } from '../../contexto/contaTrabalho'
import { useSessao } from '../../sessao/contexto'
import { useAtualizarConta } from '../../sessao/useAtualizarConta'
import { useDados } from '../../util/useDados'

type Participacao = {
  id: string; conta_id: string; username: string; email: string
  papel: 'Administrador' | 'Membro'; situacao: 'Pendente' | 'Aprovada' | 'Suspensa'; pedido_em: string
}
type Lista = { pendentes: Participacao[]; membros: Participacao[] }
type Mudanca = { situacao?: 'Aprovada' | 'Suspensa'; papel?: 'Administrador' | 'Membro' }

const data = (iso: string) => new Date(iso).toLocaleDateString('pt-BR')

/** Cadastros pendentes e membros da comunidade (administrador da comunidade ou da plataforma; a rota já barra os demais). */
export function Membros() {
  const avisar = useAviso()
  const { recarregarContas } = useContaTrabalho()
  const { conta } = useSessao()
  const atualizar = useAtualizarConta()
  const lista = useDados<Lista>('/participacoes')
  const [recusando, setRecusando] = useState<Participacao | null>(null)

  /** Depois de mudar uma participação: a lista da conta de trabalho; se for a minha, também minha conta. */
  async function aposMudar(p: Participacao) {
    lista.recarregar()
    recarregarContas()
    if (p.conta_id === conta?.id) await atualizar()
  }

  async function mudar(p: Participacao, mudanca: Mudanca, texto: string) {
    try {
      await api(`/participacoes/${p.id}`, { metodo: 'PATCH', corpo: mudanca })
      await aposMudar(p)
      avisar(texto)
    } catch (erro) {
      avisar(erro instanceof Error ? erro.message : String(erro), 'erro')
    }
  }

  return (
    <>
      <div className="cabeca"><h1>Membros</h1></div>
      {lista.erro ? (
        <p className="vazio" role="alert">{lista.erro[0]}</p>
      ) : !lista.dados ? (
        <p className="carregando">Carregando…</p>
      ) : (
        <>
          <h2 id="t-pendentes">Cadastros pendentes</h2>
          <section className="cartao tabela" aria-labelledby="t-pendentes">
            {lista.dados.pendentes.length === 0 ? (
              <p className="vazio">Nenhum cadastro aguardando aprovação</p>
            ) : (
              <table>
                <thead>
                  <tr><th>Nome de usuário</th><th>E-mail</th><th>Pedido em</th><th><span className="sr">Ações</span></th></tr>
                </thead>
                <tbody>
                  {lista.dados.pendentes.map(p => (
                    <tr key={p.id}>
                      <td className="titulo-linha">{p.username}</td>
                      <td data-rotulo="E-mail">{p.email}</td>
                      <td data-rotulo="Pedido em">{data(p.pedido_em)}</td>
                      <td className="acoes">
                        <button type="button" className="prim" onClick={() => void mudar(p, { situacao: 'Aprovada' }, `Cadastro de ${p.username} aprovado.`)}>Aprovar</button>
                        <button type="button" className="perigo" onClick={() => setRecusando(p)}>Recusar</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>

          <h2 id="t-membros">Membros</h2>
          <section className="cartao tabela" aria-labelledby="t-membros">
            <table>
              <thead>
                <tr><th>Nome de usuário</th><th>E-mail</th><th>Papel e situação</th><th><span className="sr">Ações</span></th></tr>
              </thead>
              <tbody>
                {lista.dados.membros.map(p => (
                  <tr key={p.id}>
                    <td className="titulo-linha">{p.username}</td>
                    <td data-rotulo="E-mail">{p.email}</td>
                    <td data-rotulo="Papel e situação">
                      <span className={`tag ${p.situacao === 'Aprovada' ? 'vigente' : 'encerrado'}`}>{p.papel} — {p.situacao}</span>
                    </td>
                    <td className="acoes">
                      {p.situacao === 'Suspensa' ? (
                        <button type="button" className="sec" onClick={() => void mudar(p, { situacao: 'Aprovada' }, `Participação de ${p.username} reativada.`)}>Reativar</button>
                      ) : (
                        <>
                          {p.papel === 'Membro'
                            ? <button type="button" className="sec" onClick={() => void mudar(p, { papel: 'Administrador' }, `${p.username} agora é administrador.`)}>Tornar administrador</button>
                            : <button type="button" className="sec" onClick={() => void mudar(p, { papel: 'Membro' }, `${p.username} agora é membro.`)}>Tornar membro</button>}
                          <button type="button" className="perigo" onClick={() => void mudar(p, { situacao: 'Suspensa' }, `Participação de ${p.username} suspensa.`)}>Suspender</button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </>
      )}

      {recusando && (
        <ModalConfirmar
          titulo="Recusar cadastro"
          botao="Recusar"
          mensagem={`Recusar o cadastro de ${recusando.username} (${recusando.email})? O pedido é removido e a pessoa pode pedir de novo.`}
          aoFechar={() => setRecusando(null)}
          aoConfirmar={async () => {
            await api(`/participacoes/${recusando.id}`, { metodo: 'DELETE' })
            await aposMudar(recusando)
            avisar(`Cadastro de ${recusando.username} recusado.`)
          }}
        />
      )}
    </>
  )
}
