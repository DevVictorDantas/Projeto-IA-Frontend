// Tela "Sobre" (D91, HU43): o que é o Empresta Aí, o que dá para fazer, guia rápido, situações e avisos pelo WhatsApp.
// Conteúdo estático; os nomes das telas são os do menu (Casca.tsx). Cada tela vira link só quando a conta tem acesso a
// ela na comunidade escolhida (a mesma regra do menu); sem acesso, fica só o texto.
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Icone, type NomeIcone } from '../componentes/Icone'
import { CabecalhoPagina } from '../componentes/Visual'
import { useComunidade } from '../contexto/comunidade'
import { podeConsultar, useSessao } from '../sessao/contexto'
import { LegendaSituacoes } from './emprestimos/LegendaSituacoes'
import { AJUDA_TOLERANCIA } from './emprestimos/TagSituacao'
import '../estilos/sobre.css'

type Recurso = { tela: string; para?: string; pode: boolean; texto: ReactNode }
type Perfil = { titulo: string; icone: NomeIcone; recursos: Recurso[] }

/** Nome da tela: link quando a conta tem acesso, senão só o texto. */
function NomeTela({ recurso }: { recurso: Recurso }) {
  if (recurso.para && recurso.pode) return <Link className="link" to={recurso.para}>{recurso.tela}</Link>
  return <>{recurso.tela}</>
}

function CartaoPerfil({ perfil }: { perfil: Perfil }) {
  const id = `perfil-${perfil.icone}`
  return (
    <section className="sobre-perfil" aria-labelledby={id}>
      <h3 id={id}><span className="sobre-selo" aria-hidden="true"><Icone nome={perfil.icone} /></span>{perfil.titulo}</h3>
      <ul>
        {perfil.recursos.map(r => (
          <li key={r.tela}><strong><NomeTela recurso={r} /></strong>: {r.texto}</li>
        ))}
      </ul>
    </section>
  )
}

function Passos({ itens }: { itens: ReactNode[] }) {
  return (
    <ol className="sobre-passos">
      {itens.map((texto, i) => (
        <li key={i}>
          <span className="sobre-numero" aria-hidden="true">{i + 1}</span>
          <span>{texto}</span>
        </li>
      ))}
    </ol>
  )
}

export function Sobre() {
  const { conta } = useSessao()
  const { atual, admin } = useComunidade()
  const plataforma = conta?.administrador_plataforma ?? false
  const pessoal = atual?.pessoal ?? false
  const vitrine = !!atual && !pessoal && !atual.convidado
  const adminComunidade = admin && !!atual && !pessoal
  const pode = (modulo: Parameters<typeof podeConsultar>[1]) => podeConsultar(atual, modulo)

  const perfis: Perfil[] = [
    {
      titulo: 'Para quem empresta', icone: 'objetos', recursos: [
        {
          tela: 'Início', para: '/', pode: pode('emprestimos'),
          texto: 'o resumo do dia: o que vence em breve, o que está atrasado e os empréstimos em aberto.',
        },
        {
          tela: 'Meus objetos', para: '/objetos', pode: pode('objetos'),
          texto: 'cadastre o que você tem para emprestar, com foto, estado de conservação e observação.',
        },
        {
          tela: 'Contatos', para: '/contatos', pode: pode('contatos'),
          texto: 'as pessoas para quem você empresta. Gere um código de convite para a pessoa acompanhar pelo sistema.',
        },
        {
          tela: 'Emprestei', para: '/emprestimos', pode: pode('emprestimos'),
          texto: 'registre um empréstimo com o prazo em dias e acompanhe cada um. Abrindo o empréstimo, dá para renovar, ' +
            'registrar a devolução ou a perda/não devolução e cancelar um registro feito por engano.',
        },
        {
          tela: 'Configurações', para: '/configuracoes', pode: pode('pontos_facultativos'),
          texto: 'as datas não úteis (pontos facultativos e outras datas suas). Se o prazo cai numa delas, ' +
            'o atraso só começa a contar depois do próximo dia útil.',
        },
      ],
    },
    {
      titulo: 'Para quem pega emprestado', icone: 'pegueiEmprestado', recursos: [
        {
          tela: 'Peguei emprestado', para: '/peguei-emprestado', pode: pode('peguei_emprestado'),
          texto: 'o que você pegou, de quem e até quando. Ao devolver, use "Informar devolução" e mande uma foto; o dono confirma.',
        },
        {
          tela: 'Explorar comunidade', para: '/comunidade', pode: vitrine,
          texto: 'a vitrine com os objetos dos membros da comunidade. Use "Quero pegar" para pedir um objeto; ' +
            'seus pedidos ficam em "Meus pedidos", na mesma tela.',
        },
        {
          tela: 'Minhas comunidades', para: '/minhas-comunidades', pode: true,
          texto: 'recebeu um código de convite de quem te emprestou? Use "Tenho um código" para ligar a sua conta a ele.',
        },
      ],
    },
    {
      titulo: 'Para o administrador da comunidade', icone: 'permissoes', recursos: [
        {
          tela: 'Membros', para: '/membros', pode: adminComunidade,
          texto: 'aprove ou recuse quem pediu para entrar, suspenda membros e indique outros administradores.',
        },
        {
          tela: 'Permissões', para: '/permissoes', pode: adminComunidade,
          texto: 'escolha o que o Administrador e o Membro podem ver e fazer nesta comunidade.',
        },
        {
          tela: 'Trabalhando na conta', pode: false,
          texto: 'no rodapé do menu, escolha um membro para ver e cuidar dos dados dele.',
        },
      ],
    },
    {
      titulo: 'Para o administrador da plataforma', icone: 'grade', recursos: [
        {
          tela: 'Comunidades', para: '/comunidades', pode: plataforma,
          texto: 'crie comunidades, desative as que não são mais usadas e indique os administradores.',
        },
        {
          tela: 'Contas', para: '/contas', pode: plataforma,
          texto: 'cadastre contas, desative o acesso e troque senhas.',
        },
      ],
    },
  ]

  const minhaConta = <Link className="link" to="/minha-conta">Minha conta</Link>

  return (
    <div className="sobre">
      <CabecalhoPagina icone="info" titulo="Sobre o Empresta Aí" subtitulo="O que o sistema faz e como começar" />

      <section className="cartao" aria-labelledby="sobre-o-que-e">
        <h2 id="sobre-o-que-e">O que é o Empresta Aí</h2>
        <p>
          O Empresta Aí ajuda você a controlar o que empresta e o que pega emprestado: o que está com quem, até quando e o
          que já voltou.
        </p>
        <p>
          Tudo acontece dentro de uma comunidade: pode ser só o seu uso pessoal, a família, os amigos ou o condomínio. Cada
          comunidade só vê os próprios dados.
        </p>
      </section>

      <section className="cartao" aria-labelledby="sobre-o-que-fazer">
        <h2 id="sobre-o-que-fazer">O que dá para fazer</h2>
        <p className="suave">Os nomes abaixo são os do menu. Os que você pode abrir agora viram link.</p>
        <div className="sobre-perfis">
          {perfis.map(p => <CartaoPerfil key={p.titulo} perfil={p} />)}
        </div>
        <p className="sobre-todos">
          <strong>Para todos:</strong> em {minhaConta}, seus dados, a senha e os avisos pelo WhatsApp.
        </p>
      </section>

      <section className="cartao" aria-labelledby="sobre-guia">
        <h2 id="sobre-guia">Guia rápido</h2>
        <div className="sobre-guias">
          <div>
            <h3>Para emprestar um objeto</h3>
            <Passos itens={[
              <>Entre numa comunidade ou crie o seu uso pessoal, em <strong>Minhas comunidades</strong>.</>,
              <>Cadastre o objeto em <strong>Meus objetos</strong>.</>,
              <>Cadastre a pessoa em <strong>Contatos</strong>. Se quiser que ela acompanhe pelo sistema, gere um código de convite.</>,
              <>Registre o empréstimo em <strong>Emprestei</strong>, no botão "Novo empréstimo". A data limite aparece enquanto você digita o prazo.</>,
              <>Acompanhe no <strong>Início</strong> o que vence em breve e o que atrasou.</>,
              <>Quando o objeto voltar, abra o empréstimo e use "Registrar devolução".</>,
            ]} />
          </div>
          <div>
            <h3>Para pedir um objeto emprestado</h3>
            <Passos itens={[
              <>Abra <strong>Explorar comunidade</strong> e procure o objeto.</>,
              <>Use "Quero pegar", diga por quantos dias quer usar e, se quiser, deixe um recado para o dono.</>,
              <>Quando o dono aprova, o empréstimo já começa e aparece em <strong>Peguei emprestado</strong>.</>,
            ]} />
          </div>
        </div>
      </section>

      <section className="cartao" aria-labelledby="sobre-situacoes">
        <h2 id="sobre-situacoes">Situações do empréstimo</h2>
        <ul className="sobre-lista">
          <li><strong>Vigente</strong>: dentro do prazo.</li>
          <li><strong>Vigente (tolerância)</strong>: {AJUDA_TOLERANCIA.toLowerCase()}.</li>
          <li><strong>Atrasado</strong>: passou do prazo e o objeto ainda não voltou.</li>
          <li><strong>Devolvido</strong>, <strong>Não devolvido</strong> ou <strong>Cancelado</strong>: o empréstimo terminou.</li>
          <li><strong>Devolução informada</strong>: quem pegou avisou que devolveu; falta o dono confirmar.</li>
        </ul>
        <LegendaSituacoes />
      </section>

      <section className="cartao" aria-labelledby="sobre-whatsapp">
        <h2 id="sobre-whatsapp">Avisos pelo WhatsApp</h2>
        <p>
          Com os avisos ligados, você recebe uma mensagem quando um empréstimo é registrado, renovado, devolvido ou cancelado
          e quando alguém pede um objeto seu ou responde ao seu pedido.
        </p>
        <p>
          Também chega um <strong>lembrete 2 dias antes do prazo</strong> e, se atrasar, um <strong>aviso de atraso</strong> no
          1º, no 4º e no 7º dia (no máximo 3). Os lembretes só saem entre 9h e 20h.
        </p>
        <h3>Como ligar</h3>
        <p>Em {minhaConta}, informe o seu telefone com DDD e marque "Quero receber avisos pelo WhatsApp".</p>
        <h3>Palavras que você pode responder</h3>
        <dl className="sobre-palavras">
          <dt>MENU</dt><dd>mostra as opções: emprestar, pegar emprestado, reservar e devolver. Responda com o número da opção.</dd>
          <dt>SAIR</dt><dd>para de receber os avisos.</dd>
          <dt>VOLTAR</dt><dd>volta a receber, depois de ter respondido SAIR.</dd>
        </dl>
        <p className="suave">
          Quem não usa o sistema só recebe avisos se concordou: o dono pergunta antes e marca isso no cadastro do contato.
        </p>
      </section>

      <section className="cartao" aria-labelledby="sobre-projeto">
        <h2 id="sobre-projeto">Sobre o projeto</h2>
        <p>Projeto acadêmico de Victor de Sá Dantas.</p>
        <p className="suave">Especificação do MVP v1.0, revisão de 22/12/2026.</p>
      </section>
    </div>
  )
}
