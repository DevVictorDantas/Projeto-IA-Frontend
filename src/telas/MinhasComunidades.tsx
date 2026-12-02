import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ErroApi, MSG_SEM_SERVIDOR, api } from '../api/cliente'
import { BuscaComunidade, type Comunidade } from '../componentes/BuscaComunidade'
import { Icone, type NomeIcone } from '../componentes/Icone'
import { ListaErros } from '../componentes/Modal'
import { CabecalhoPagina } from '../componentes/Visual'
import { useAviso } from '../contexto/aviso'
import { useSessao } from '../sessao/contexto'
import { useAtualizarConta } from '../sessao/useAtualizarConta'
import { useIrParaComunidade } from '../sessao/useIrParaComunidade'
import { ModalCodigo } from './pegueiEmprestado/ModalCodigo'
import '../estilos/comunidade.css'

type Resposta = { comunidade: Comunidade; situacao: 'Pendente' | 'Aprovada' }

/** Ícone do cartão de cada entrada: uso pessoal, convidado, comunidade ou pedido pendente. */
function iconeDaEntrada(e: { pessoal?: boolean; convidado?: boolean } | 'pendente'): NomeIcone {
  if (e === 'pendente') return 'relogio'
  return e.convidado ? 'pegueiEmprestado' : e.pessoal ? 'objetos' : 'comunidade'
}

/** HU30: situação de cada comunidade da conta e "Participar de outra comunidade". Sem comunidades, é a única tela. */
export function MinhasComunidades() {
  const { conta } = useSessao()
  const avisar = useAviso()
  const atualizar = useAtualizarConta()
  const irParaComunidade = useIrParaComunidade()
  const navegar = useNavigate()
  const [codigoAberto, setCodigoAberto] = useState(false)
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

  const temPessoal = conta.comunidades.some(c => c.pessoal)

  async function criarUsoPessoal() {
    setErros([])
    setEnviando(true)
    try {
      const r = await api<{ comunidade: Comunidade }>('/uso-pessoal', { metodo: 'POST', semComunidade: true })
      await irParaComunidade(r.comunidade.id)
      navegar('/')
    } catch (erro) {
      setErros(erro instanceof ErroApi ? erro.mensagens : [MSG_SEM_SERVIDOR])
    } finally {
      setEnviando(false)
    }
  }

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
      <CabecalhoPagina icone="comunidade" titulo="Minhas comunidades" subtitulo="Onde você usa o Empresta Aí e como participar de outras" />
      {semNenhuma && conta.administrador_plataforma && (
        <p className="nota">Nenhuma comunidade cadastrada. Crie a primeira em Comunidades.</p>
      )}
      {semNenhuma && !conta.administrador_plataforma && (
        <p className="nota">Você ainda não tem acesso a nada. Use só para os seus empréstimos, informe um código de convite ou peça para participar de uma comunidade e aguarde a aprovação do administrador.</p>
      )}
      {(!semNenhuma || temPendentes) && (
        <section className="secao-comunidades" aria-label="Situação das comunidades">
          <ul className="cartoes-comunidade">
            {conta.comunidades.map(c => (
              <li key={c.id} aria-label={c.nome}>
                <span className="selo-linha" aria-hidden="true"><Icone nome={iconeDaEntrada(c)} /></span>
                <span className="texto-comunidade">
                  <span className="titulo-linha">{c.nome}</span>
                  <span className="tag vigente">{c.convidado ? 'Convidado — só Peguei emprestado' : c.pessoal ? 'Só para os seus empréstimos' : c.papel}</span>
                </span>
              </li>
            ))}
            {conta.pendentes.map(c => (
              <li key={c.id} aria-label={c.nome} className="pendente">
                <span className="selo-linha" aria-hidden="true"><Icone nome={iconeDaEntrada('pendente')} /></span>
                <span className="texto-comunidade">
                  <span className="titulo-linha">{c.nome}</span>
                  <span className="tag tolerancia">Aguardando aprovação</span>
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
      <ListaErros erros={erros} />
      <h2 id="t-outras" className="titulo-com-icone"><Icone nome="mao" />Outras formas de usar</h2>
      <section className="cartao participar" aria-labelledby="t-outras">
        <div className="linha">
          {!temPessoal && (
            <button type="button" className="prim" onClick={() => void criarUsoPessoal()} disabled={enviando}>
              {semNenhuma ? 'Usar só para os meus empréstimos' : 'Criar meu uso pessoal'}
            </button>
          )}
          <button type="button" className="sec" onClick={() => setCodigoAberto(true)}>Tenho um código</button>
        </div>
        <p className="dica-campo">
          {temPessoal ? '' : 'O uso pessoal é para controlar os empréstimos que você faz, sem entrar em nenhuma comunidade. '}
          Com um código de convite, você acompanha o que pegou emprestado e informa a devolução.
        </p>
      </section>
      {codigoAberto && (
        <ModalCodigo
          aoFechar={() => setCodigoAberto(false)}
          aoLigar={async ({ comunidade, dono }) => {
            await irParaComunidade(comunidade.id)
            avisar(`Agora você vê o que pegou emprestado de ${dono.username}.`, 'ok', '/peguei-emprestado')
            navegar('/peguei-emprestado')
          }}
        />
      )}
      <h2 id="t-participar" className="titulo-com-icone"><Icone nome="busca" />{semNenhuma ? 'Participar de uma comunidade' : 'Participar de outra comunidade'}</h2>
      <section className="cartao participar" aria-labelledby="t-participar">
        <BuscaComunidade key={busca} escolhida={escolhida} aoEscolher={setEscolhida} />
        <button type="button" className="prim" onClick={() => void pedir()} disabled={enviando}>
          {enviando ? 'Enviando…' : 'Pedir participação'}
        </button>
      </section>
    </>
  )
}
