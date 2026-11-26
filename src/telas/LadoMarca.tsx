import { Icone, Marca } from '../componentes/Icone'

/** Metade azul das telas de entrar e criar conta (visual do protótipo). */
export function LadoMarca() {
  return (
    <section className="auth-marca">
      <Marca />
      <div>
        <h2>Saiba onde está cada objeto que você emprestou.</h2>
        <p>Registre o seu acervo, os seus contatos e cada empréstimo, da saída até a devolução.</p>
        <ul>
          <li><Icone nome="calendario" />Data limite e dias faltantes em cada empréstimo</li>
          <li><Icone nome="relogio" />Atraso só depois de fins de semana e feriados</li>
          <li><Icone nome="local" />Com quem está cada objeto, numa só lista</li>
        </ul>
      </div>
      <p className="pequeno">Empresta Aí</p>
    </section>
  )
}
