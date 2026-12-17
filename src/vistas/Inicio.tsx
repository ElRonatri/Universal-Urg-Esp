import { BarraBusqueda } from '../ui/BarraBusqueda'
import { calculadoraPorId } from '../calculadoras/catalogo'
import { useFavoritos, useRecientes } from '../db/db'

function FilaAccesos({ titulo, ids, vacio }: { titulo: string; ids: string[]; vacio: string }) {
  const calcs = ids.map(calculadoraPorId).filter((c) => c !== undefined)
  return (
    <section aria-label={titulo} className="accesos">
      <h2>
        {titulo === 'Favoritos' ? '★' : '⏱'} {titulo}
      </h2>
      {calcs.length ? (
        <div className="chips">
          {calcs.map((c) => (
            <a key={c.id} href={`#/calc/${c.id}`} className="chip">
              {c.nombre}
            </a>
          ))}
        </div>
      ) : (
        <p className="pendiente">{vacio}</p>
      )}
    </section>
  )
}

export function Inicio() {
  const favoritos = useFavoritos()
  const recientes = useRecientes()
  return (
    <section>
      <BarraBusqueda />
      <FilaAccesos titulo="Favoritos" ids={favoritos} vacio="Marque calculadoras con ☆ para tenerlas aquí." />
      <FilaAccesos titulo="Recientes" ids={recientes} vacio="Aún no ha abierto calculadoras." />
      <h2>Secciones</h2>
      <ul className="lista">
        <li>
          <a href="#/calc">Calculadoras y scores</a>
        </li>
        <li>
          <a href="#/patologias">Fármacos por patología</a>
        </li>
        <li>
          <a href="#/farmacos">Fármacos pediátricos (PedMed)</a>
        </li>
        <li>
          <a href="#/dx">
            Apoyo diagnóstico <small>(Fase 5)</small>
          </a>
        </li>
        <li>
          <a href="#/interacciones">
            Interacciones <small>(Fase 4)</small>
          </a>
        </li>
        <li>
          <a href="#/alta">Alta e indicaciones</a>
        </li>
      </ul>
    </section>
  )
}
