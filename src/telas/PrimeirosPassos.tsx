// "Primeiros passos" no Início (D71, revisão de intuitividade de 02/12/2026): guia de etapas para quem está começando.
// Em comunidade (não uso pessoal), a 1ª etapa é "Veja o que a comunidade empresta" (avaliação de usabilidade de 22/12).
import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Icone } from '../componentes/Icone'
import { useComunidade } from '../contexto/comunidade'
import { useContaTrabalho } from '../contexto/contaTrabalho'
import { podeConsultar, useSessao } from '../sessao/contexto'
import { chaveOculto, guardarOculto, lerOculto } from '../util/ocultar'
import type { Dados } from '../util/useDados'
import { useDados } from '../util/useDados'
import type { ListaContatos } from './contatos/tipos'
import type { ListaEmprestimos } from './emprestimos/tipos'

type Lista = { itens?: unknown[] }


type Etapa = { numero: number; titulo: string; feita: boolean; acao: ReactNode }

/**
 * Aparece quando a conta (na comunidade atual) ainda não tem objetos ou nunca teve empréstimo.
 * Pedidos, só quando precisa: com algum empréstimo em aberto (lista que o Início já carregou) as etapas 1 e 2
 * já estão feitas e nada é pedido; senão, pede objetos e empréstimos encerrados/cancelados e, se ainda faltar
 * algo, os contatos (para a etapa 3, contato com conta ligada = `usa_o_sistema`).
 */
export function PrimeirosPassos({ abertos, aoNovoEmprestimo }: {
  abertos: Dados<ListaEmprestimos>
  aoNovoEmprestimo(): void
}) {
  const { conta } = useSessao()
  const { atual } = useComunidade()
  const { comConta } = useContaTrabalho()
  const [, setVersao] = useState(0)

  const chave = conta && atual ? chaveOculto('primeiros-passos-ocultos', conta.id, atual.id) : null
  // Convidado não vê; e só quem consulta empréstimos e objetos.
  const permitido = !!atual && !atual.convidado && podeConsultar(atual, 'emprestimos') && podeConsultar(atual, 'objetos')
  const oculto = chave === null || lerOculto(chave)
  const semAbertos = permitido && !oculto && abertos.dados?.itens?.length === 0

  const objetos = useDados<Lista>(semAbertos ? comConta('/objetos') : null)
  const encerrados = useDados<Lista>(semAbertos ? comConta('/emprestimos?situacao=Encerrado&situacao=Cancelado') : null)
  const temObjeto = (objetos.dados?.itens?.length ?? 0) > 0
  const temEmprestimo = (encerrados.dados?.itens?.length ?? 0) > 0
  const basicoCarregado = Array.isArray(objetos.dados?.itens) && Array.isArray(encerrados.dados?.itens)
  const mostrar = semAbertos && basicoCarregado && !(temObjeto && temEmprestimo)

  const comContatos = podeConsultar(atual, 'contatos')
  const contatos = useDados<ListaContatos>(mostrar && comContatos ? comConta('/contatos') : null)
  // Vitrine: mesma regra do menu "Explorar comunidade" (comunidade de verdade, não uso pessoal nem convidado).
  // Os pedidos são sempre da conta da sessão (como na tela da vitrine), sem `?conta=`.
  const comVitrine = !!atual && !atual.pessoal && !atual.convidado
  const meusPedidos = useDados<Lista>(mostrar && comVitrine ? '/pedidos/meus' : null)

  if (!mostrar || chave === null) return null
  if (comContatos && !contatos.dados && !contatos.erro) return null  // espera os contatos para não piscar
  if (comVitrine && !meusPedidos.dados && !meusPedidos.erro) return null  // idem para os pedidos

  const passos: Omit<Etapa, 'numero'>[] = []
  if (comVitrine) {
    passos.push({
      titulo: 'Veja o que a comunidade empresta',
      feita: (meusPedidos.dados?.itens?.length ?? 0) > 0,
      acao: <Link className="link" to="/comunidade">Ir para Explorar comunidade</Link>,
    })
  }
  passos.push(
    { titulo: 'Cadastre um objeto', feita: temObjeto, acao: <Link className="link" to="/objetos">Ir para Meus objetos</Link> },
    {
      titulo: 'Registre um empréstimo', feita: temEmprestimo,
      acao: <button type="button" className="link" onClick={aoNovoEmprestimo}>Novo empréstimo</button>,
    },
  )
  if (comContatos) {
    passos.push({
      titulo: 'Convide quem pegou emprestado',
      feita: (contatos.dados?.itens ?? []).some(k => k.usa_o_sistema),
      acao: <Link className="link" to="/contatos">Ir para Contatos</Link>,
    })
  }
  const etapas: Etapa[] = passos.map((p, i) => ({ ...p, numero: i + 1 }))
  const feitas = etapas.filter(e => e.feita).length

  return (
    <section className="cartao primeiros-passos" aria-labelledby="t-passos">
      <div className="cab-passos">
        <div>
          <h2 id="t-passos">Primeiros passos</h2>
          <p className="suave">{feitas} de {etapas.length} concluídas</p>
        </div>
        <button type="button" className="sec" onClick={() => { guardarOculto(chave); setVersao(v => v + 1) }}>Ocultar</button>
      </div>
      <ol className="etapas-passos">
        {etapas.map(e => (
          <li key={e.numero} className={e.feita ? 'feita' : undefined}>
            <span className="numero-passo" aria-hidden="true">{e.feita ? <Icone nome="check" /> : e.numero}</span>
            <span className="texto-passo">
              <span className="titulo-passo">{e.titulo}</span>
              {e.feita ? <span className="feito-passo">Feito</span> : e.acao}
            </span>
          </li>
        ))}
      </ol>
    </section>
  )
}
