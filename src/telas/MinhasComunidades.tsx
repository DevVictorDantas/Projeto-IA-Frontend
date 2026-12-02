import { useEffect, useState } from 'react'
import { ErroApi, MSG_SEM_SERVIDOR, api } from '../api/cliente'
import { BuscaComunidade, type Comunidade } from '../componentes/BuscaComunidade'
import { ListaErros } from '../componentes/Modal'
import { useAviso } from '../contexto/aviso'
import { useSessao } from '../sessao/contexto'
import { useAtualizarConta } from '../sessao/useAtualizarConta'
import '../estilos/comunidade.css'

type Resposta = { comunidade: Comunidade; situacao: 'Pendente' | 'Aprovada' }

/** HU30: situação de cada comunidade da conta e "Participar de outra comunidade". Sem comunidades, é a única tela. */
export function MinhasComunidades() {
  const { conta } = useSessao()
  const avisar = useAviso()
  const atualizar = useAtualizarConta()
  const [escolhida, setEscolhida] = useState<Comunidade | null>(null)
  const [busca, setBusca] = useState(0)
  const [erros, setErros] = useState<string[]>([])
  const [enviando, setEnviando] = useState(false)
  const temPendentes = (conta?.pendentes.length ?? 0) > 0

  // Cadastro aprovado desde o último acesso: a comunidade passa a aparecer.
  useEffect(() => {
    if (temPendentes) void atualizar()
  }, [temPendentes, atualizar])

  if (!conta) return null
  const semNenhuma = conta.comunidades.length === 0

  async function pedir() {
    setErros([])
    setEnviando(true)
    try {
      const r = await api<Resposta>('/participacoes', { metodo: 'POST', corpo: { comunidade_id: escolhida?.id ?? '' } })
      const nome = r.comunidade?.nome ?? escolhida?.nome ?? ''
      avisar(
        r.situacao === 'Aprovada'
          ? `Você já participa da comunidade ${nome}.`
          : `Pedido enviado. Aguarde a aprovação do administrador da comunidade ${nome}.`,
      )
      setEscolhida(null)
      setBusca(n => n + 1)
      await atualizar()
    } catch (erro) {
      setErros(erro instanceof ErroApi ? erro.mensagens : [MSG_SEM_SERVIDOR])
    } finally {
      setEnviando(false)
    }
  }

  return (
    <>
      <div className="cabeca"><h1>Minhas comunidades</h1></div>
      {semNenhuma && conta.administrador_plataforma && (
        <p className="nota">Nenhuma comunidade cadastrada. Crie a primeira em Comunidades.</p>
      )}
      {semNenhuma && !conta.administrador_plataforma && (
        <p className="nota">Você ainda não participa de nenhuma comunidade. Peça para participar de uma abaixo e aguarde a aprovação do administrador.</p>
      )}
      {(!semNenhuma || temPendentes) && (
        <section className="cartao" aria-label="Situação das comunidades">
          <ul className="lista-comunidades">
            {conta.comunidades.map(c => (
              <li key={c.id} aria-label={c.nome}>
                <span className="titulo-linha">{c.nome}</span>
                <span className="tag vigente">{c.papel}</span>
              </li>
            ))}
            {conta.pendentes.map(c => (
              <li key={c.id} aria-label={c.nome}>
                <span className="titulo-linha">{c.nome}</span>
                <span className="tag tolerancia">Aguardando aprovação</span>
              </li>
            ))}
          </ul>
        </section>
      )}
      <h2 id="t-participar">{semNenhuma ? 'Participar de uma comunidade' : 'Participar de outra comunidade'}</h2>
      <section className="cartao participar" aria-labelledby="t-participar">
        <ListaErros erros={erros} />
        <BuscaComunidade key={busca} escolhida={escolhida} aoEscolher={setEscolhida} />
        <button type="button" className="prim" onClick={() => void pedir()} disabled={enviando}>
          {enviando ? 'Enviando…' : 'Pedir participação'}
        </button>
      </section>
    </>
  )
}
