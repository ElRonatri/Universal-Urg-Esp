export function Placeholder({ titulo, fase }: { titulo: string; fase: number }) {
  return (
    <section>
      <h1>{titulo}</h1>
      <p className="pendiente">Próximamente: Fase {fase}.</p>
    </section>
  )
}
