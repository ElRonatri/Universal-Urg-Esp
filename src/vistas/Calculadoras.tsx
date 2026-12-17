import { useState } from 'react'
import { CATALOGO } from '../calculadoras/catalogo'
import { ETIQUETA_CATEGORIA, type Categoria } from '../calculadoras/tipos'

const CATEGORIAS = Object.keys(ETIQUETA_CATEGORIA) as Categoria[]

export function Calculadoras() {
  const [filtro, setFiltro] = useState<Categoria | null>(null)
  const visibles = CATEGORIAS.filter((c) => !filtro || c === filtro)
  return (
    <section>
      <h1>Calculadoras y scores</h1>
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
        const calcs = CATALOGO.filter((c) => c.categoria === cat)
        if (!calcs.length) return null
        return (
          <div key={cat}>
            <h2>{ETIQUETA_CATEGORIA[cat]}</h2>
            <ul className="lista">
              {calcs.map((c) => (
                <li key={c.id}>
                  <a href={`#/calc/${c.id}`}>
                    <span>{c.nombre}</span>
                    <small>{c.poblacion}</small>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )
      })}
    </section>
  )
}
