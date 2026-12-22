/**
 * Legenda das situações (avaliação de usabilidade de 22/12): diz o que "em aberto" e "encerrado" juntam.
 * Em "Peguei emprestado" sai a parte de Cancelado (quem pegou não vê cancelados).
 */
export function LegendaSituacoes({ comCancelado = true }: { comCancelado?: boolean }) {
  return (
    <p className="nota legenda-situacoes">
      <strong>Em aberto</strong> = Vigente ou Atrasado. <strong>Encerrado</strong> = Devolvido ou Não devolvido.
      {comCancelado && <> <strong>Cancelado</strong> = registrado por engano.</>}
    </p>
  )
}
