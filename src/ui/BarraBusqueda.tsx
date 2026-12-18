import { useMemo, useState } from 'react'
import { buscar, construirIndice } from '../busqueda/indice'
import { usePlantillas } from '../plantillas/repositorio'

export function BarraBusqueda() {
  const plantillas = usePlantillas()
  const indice = useMemo(() => construirIndice(plantillas), [plantillas])
  const [q, setQ] = useState('')
  const resultados = buscar(indice, q)
  return (
    <div className="busqueda">
      <input
        type="search"
        aria-label="Buscar calculadora, fármaco o motivo"
        placeholder="🔍 Buscar calculadora, fármaco, motivo…"
        value={q}
        onChange={(e) => setQ(e.target.value)}
      />
      {q.trim() && (
        <ul className="lista resultados">
          {resultados.map((r) => (
            <li key={`${r.tipo}-${r.id}`}>
              <a href={r.ruta}>
                <span>{r.titulo}</span>
                <small>{r.subtitulo}</small>
              </a>
            </li>
          ))}
          {!resultados.length && <li className="pendiente">Sin resultados.</li>}
        </ul>
      )}
    </div>
  )
}
