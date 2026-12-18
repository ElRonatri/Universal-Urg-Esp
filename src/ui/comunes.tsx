import type { Fuente } from '../lib/fuente'

export const TEXTO_AVISO =
  'Herramienta de apoyo: no reemplaza el criterio clínico. Verifique siempre las dosis.'

export function Aviso() {
  return (
    <p className="aviso" role="note">
      ⚠ {TEXTO_AVISO}
    </p>
  )
}

export function BadgeNoRevisado() {
  return (
    <span className="badge badge-amarillo" title="Dato pendiente de validación por el médico">
      No revisado
    </span>
  )
}

export function Fuentes({ fuentes, revisado }: { fuentes: Fuente[]; revisado: boolean }) {
  return (
    <div className="fuentes">
      <div className="fuentes-titulo">
        Fuente{fuentes.length > 1 ? 's' : ''} {!revisado && <BadgeNoRevisado />}
      </div>
      <ul>
        {fuentes.map((f, i) => (
          <li key={i}>
            {f.url ? (
              <a href={f.url} target="_blank" rel="noreferrer noopener">
                {f.cita}
              </a>
            ) : (
              f.cita
            )}
            {f.año ? `, ${f.año}` : ' (año: TODO)'}
          </li>
        ))}
      </ul>
    </div>
  )
}
