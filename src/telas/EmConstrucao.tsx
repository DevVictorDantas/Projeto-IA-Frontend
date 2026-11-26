/** Lugar provisório das telas que entram nas próximas etapas do frontend. */
export function EmConstrucao({ titulo, historias }: { titulo: string; historias: string }) {
  return (
    <>
      <div className="cabeca">
        <h1>{titulo}</h1>
      </div>
      <section className="cartao em-construcao">
        <p>Esta tela entra nas próximas etapas.</p>
        <p className="suave pequeno">{historias}</p>
      </section>
    </>
  )
}
