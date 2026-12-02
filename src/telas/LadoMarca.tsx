import { Icone, Marca } from '../componentes/Icone'

/** Metade azul das telas de entrar e criar conta (visual do protótipo, com gradiente e enfeites sutis). */
export function LadoMarca() {
  return (
    <section className="auth-marca">
      {/* Enfeites de fundo: círculos translúcidos e uma grade de pontos (só decoração) */}
      <span className="enfeite enfeite-1" aria-hidden="true" />
      <span className="enfeite enfeite-2" aria-hidden="true" />
      <span className="enfeite-pontos" aria-hidden="true" />
      <Marca />
      <div className="auth-marca-texto">
        <h2>Saiba onde está cada objeto que você emprestou.</h2>
        <p>Registre o seu acervo, os seus contatos e cada empréstimo, da saída até a devolução.</p>
        <ul>
          <li><span className="selo-item" aria-hidden="true"><Icone nome="calendario" /></span>Data limite e dias faltantes em cada empréstimo</li>
          <li><span className="selo-item" aria-hidden="true"><Icone nome="relogio" /></span>Atraso só depois de fins de semana e feriados</li>
          <li><span className="selo-item" aria-hidden="true"><Icone nome="local" /></span>Com quem está cada objeto, numa só lista</li>
        </ul>
      </div>
      <p className="pequeno">Empresta Aí</p>
    </section>
  )
}
