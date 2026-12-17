import { useState } from 'react'
import { CATALOGO } from '../calculadoras/catalogo'
import { ETIQUETA_CATEGORIA, type Categoria } from '../calculadoras/tipos'
import { normalizar } from '../lib/texto'
import { BadgeNoRevisado } from '../ui/comunes'

const CATEGORIAS = Object.keys(ETIQUETA_CATEGORIA) as Categoria[]

export function Calculadoras() {
  const [filtro, setFiltro] = useState<Categoria | null>(null)
  const [texto, setTexto] = useState('')
  const q = normalizar(texto.trim())
  const coincide = (c: (typeof CATALOGO)[number]) =>
    !q || normalizar([c.nombre, c.id, c.poblacion, ...c.tags].join(' ')).includes(q)
  const visibles = CATEGORIAS.filter((c) => !filtro || c === filtro)
  return (
    <section>
      <h1>Calculadoras y scores</h1>
      <input
        aria-label="Buscar calculadora"
        placeholder="Buscar: TEP, quemados, sodio…"
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
        className="filtro"
      />
      <div className="chips" role="group" aria-label="Filtrar por población">
        <button type="button" aria-pressed={filtro === null} onClick={() => setFiltro(null)}>
          Todas
        </button>
        {CATEGORIAS.map((c) => (
          <button key={c} type="button" aria-pressed={filtro === c} onClick={() => setFiltro(c)}>
            {ETIQUETA_CATEGORIA[c]}
          </button>
        ))}
      </div>
      {visibles.map((cat) => {
        const calcs = CATALOGO.filter((c) => c.categoria === cat && coincide(c)).sort((a, b) =>
          a.nombre.localeCompare(b.nombre, 'es'),
        )
        if (!calcs.length) return null
        return (
          <div key={cat}>
            <h2>{ETIQUETA_CATEGORIA[cat]}</h2>
            <ul className="lista">
              {calcs.map((c) => (
                <li key={c.id}>
                  <a href={`#/calc/${c.id}`}>
                    <span>
                      {c.nombre} {!c.revisado && <BadgeNoRevisado />}
                    </span>
                    <small>{c.poblacion}</small>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )
      })}
      {!CATALOGO.some((c) => coincide(c) && (!filtro || c.categoria === filtro)) && (
        <p className="pendiente">Sin resultados.</p>
      )}
    </section>
  )
}
