import { useState } from 'react'
import { medicamentos, type MedPed } from '../pedmed'
import { usePaciente } from '../paciente/PacienteContext'
import { edadEnMeses } from '../paciente/modelo'
import { TarjetaDosis } from '../farmacos/TarjetaDosis'
import { setNeonatal, useNeonatal } from '../farmacos/neonatal'
import { normalizar } from '../lib/texto'
import { parseNumero } from '../lib/numero'

type Pestaña = 'ambulatorio' | 'hospital' | 'neonatal'
const PESTAÑAS: { id: Pestaña; etiqueta: string }[] = [
  { id: 'ambulatorio', etiqueta: 'Ambulatorio' },
  { id: 'hospital', etiqueta: 'Hospital' },
  { id: 'neonatal', etiqueta: 'Neonatal' },
]
const pestañaDe = (m: MedPed): Pestaña =>
  m.venue === 'hospital' ? 'hospital' : m.venue === 'neonatal' ? 'neonatal' : 'ambulatorio'

function DatosNeonatales() {
  const neo = useNeonatal()
  return (
    <div className="fila neonatal">
      <label htmlFor="neo-eg">Edad gestacional al nacer (sem)</label>
      <input
        id="neo-eg"
        inputMode="decimal"
        defaultValue={neo.egSemanas ?? ''}
        onChange={(e) => setNeonatal({ egSemanas: parseNumero(e.target.value) })}
      />
      <label htmlFor="neo-dias">Días postnatales</label>
      <input
        id="neo-dias"
        inputMode="decimal"
        defaultValue={neo.diasPostnatales ?? ''}
        onChange={(e) => setNeonatal({ diasPostnatales: parseNumero(e.target.value) })}
      />
    </div>
  )
}

export function Farmacos({ id }: { id?: string }) {
  const { paciente, version } = usePaciente()
  const neo = useNeonatal()
  const [pestaña, setPestaña] = useState<Pestaña>('ambulatorio')
  const [filtro, setFiltro] = useState('')
  const entrada = {
    pesoKg: paciente.pesoKg,
    edadMeses: edadEnMeses(paciente.edad),
    pesoEstimado: paciente.pesoEstimado,
    ...neo,
  }

  if (id) {
    const med = medicamentos().find((m) => m.id === id)
    return (
      <section>
        <a href="#/farmacos" className="volver">
          ← Fármacos
        </a>
        {med ? (
          <>
            {med.venue === 'neonatal' && <DatosNeonatales key={version} />}
            <TarjetaDosis med={med} entrada={entrada} />
          </>
        ) : (
          <h1>Fármaco no encontrado</h1>
        )}
      </section>
    )
  }

  const q = normalizar(filtro)
  const lista = medicamentos().filter(
    (m) => pestañaDe(m) === pestaña && (!q || normalizar(`${m.name} ${m.category}`).includes(q)),
  )
  const categorias = [...new Set(lista.map((m) => m.category))]
  return (
    <section>
      <h1>Fármacos pediátricos (PedMed)</h1>
      <p>
        <a href="#/patologias">Ver fármacos por patología →</a>
      </p>
      <div className="chips" role="group" aria-label="Ámbito">
        {PESTAÑAS.map((p) => (
          <button key={p.id} type="button" aria-pressed={pestaña === p.id} onClick={() => setPestaña(p.id)}>
            {p.etiqueta}
          </button>
        ))}
      </div>
      {pestaña === 'neonatal' && <DatosNeonatales key={version} />}
      <input
        aria-label="Filtrar fármacos"
        placeholder="Filtrar…"
        value={filtro}
        onChange={(e) => setFiltro(e.target.value)}
        className="filtro"
      />
      {categorias.map((cat) => (
        <div key={cat}>
          <h2>{cat}</h2>
          <ul className="lista">
            {lista
              .filter((m) => m.category === cat)
              .map((m) => (
                <li key={m.id}>
                  <a href={`#/farmacos/${encodeURIComponent(m.id)}`}>{m.name}</a>
                </li>
              ))}
          </ul>
        </div>
      ))}
      {!lista.length && <p className="pendiente">Sin resultados.</p>}
    </section>
  )
}
