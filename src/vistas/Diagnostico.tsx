import { useState } from 'react'
import {
  aplica,
  buscarMotivos,
  fuenteDe,
  fueraDeRangoEdad,
  motivo,
  porGravedad,
  textoRedFlags,
  type Pob,
} from '../motivos'
import { ETIQUETA_AMBITO, ETIQUETA_GRAVEDAD, type Motivo } from '../motivos/esquema'
import { calculadoraPorId } from '../calculadoras/catalogo'
import { patologia } from '../patologias'
import { usePaciente } from '../paciente/PacienteContext'
import { edadEnAños, edadEnMeses } from '../paciente/modelo'
import { BadgeNoRevisado, Fuentes } from '../ui/comunes'
import { BotonCopiar } from '../ui/BotonCopiar'

const ETIQUETA_POB = { adulto: 'Adulto', pediatrico: 'Pediátrico' } as const

/** Referencia numerada a la fuente del ítem, o [TODO fuente] en amarillo. */
function Ref({ m, clave }: { m: Motivo; clave: string | null }) {
  if (!clave || !fuenteDe(m, clave))
    return (
      <span className="badge badge-amarillo" title="Sin fuente cargada">
        TODO fuente
      </span>
    )
  const n = Object.keys(m.fuentes).indexOf(clave) + 1
  return (
    <sup className="ref" title={m.fuentes[clave].cita}>
      [{n}]
    </sup>
  )
}

function Detalle({ m }: { m: Motivo }) {
  const { paciente } = usePaciente()
  const años = edadEnAños(paciente.edad)
  const porEdad: Pob = años === null ? null : años < 15 ? 'pediatrico' : 'adulto'
  const conPoblacion = [...m.diferenciales, ...m.redFlags, ...m.examenes, ...m.calculadoras].some(
    (i) => i.poblacion,
  )
  const [elegida, setElegida] = useState<Pob>(null)
  const pob: Pob = elegida ?? porEdad
  const [presentes, setPresentes] = useState<string[]>([])
  const alterna = (id: string) =>
    setPresentes((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]))

  const fueraDeAmbito =
    (porEdad === 'pediatrico' && !m.ambito.includes('pediatrico')) ||
    (porEdad === 'adulto' && !m.ambito.includes('adulto') && !m.ambito.includes('gineco-obstetrico')) ||
    (m.ambito.length === 1 && m.ambito[0] === 'gineco-obstetrico' && paciente.sexo === 'M')
  const meses = edadEnMeses(paciente.edad)
  const fueraEdad = fueraDeRangoEdad(m, meses === null ? null : meses * 30.4375)
  const redFlags = m.redFlags.filter((r) => aplica(r, pob))
  const ocultas = presentes.filter((id) => !redFlags.some((r) => r.id === id)).length
  const calcs = m.calculadoras.filter((c) => aplica(c, pob))
  const sinFuente = [...m.diferenciales, ...m.redFlags, ...m.examenes].filter((i) => !i.fuente).length

  return (
    <section>
      <a href="#/dx" className="volver">
        ← Apoyo diagnóstico
      </a>
      <h1>
        {m.nombre} {!m.revisado && <BadgeNoRevisado />}
      </h1>
      <p className="nota">
        {m.ambito.map((a) => ETIQUETA_AMBITO[a]).join(' · ')}. {m.alcance}
      </p>
      {fueraDeAmbito && (
        <p className="advertencia" role="alert">
          ⚠ Este contenido no corresponde a la población del paciente ingresado (
          {m.ambito.map((a) => ETIQUETA_AMBITO[a].toLowerCase()).join(', ')}).
        </p>
      )}
      {fueraEdad === true && m.edadDias && (
        <p className="tope" role="alert">
          ⛔ {m.edadDias.aviso}
        </p>
      )}
      {fueraEdad === null && m.edadDias && (
        <p className="advertencia">
          ⚠ Ingrese la edad del paciente: este contenido aplica solo de {m.edadDias.min} a {m.edadDias.max}{' '}
          días.
        </p>
      )}
      {conPoblacion && (
        <div className="chips" role="group" aria-label="Población">
          {(['pediatrico', 'adulto'] as const).map((p) => (
            <button key={p} type="button" aria-pressed={pob === p} onClick={() => setElegida(p)}>
              {ETIQUETA_POB[p]}
            </button>
          ))}
          {pob && (
            <button type="button" aria-pressed={false} onClick={() => setElegida(null)}>
              {porEdad ? 'Según la edad' : 'Ver todo'}
            </button>
          )}
        </div>
      )}
      {conPoblacion && !pob && (
        <p className="ayuda">Sin edad ingresada: se muestran los ítems de adultos y de pediatría.</p>
      )}
      <p className="ayuda">
        Lista de apoyo, no exhaustiva: no reemplaza la evaluación clínica.
        {sinFuente > 0 && ` ${sinFuente} ítem(s) sin fuente cargada [TODO].`}
      </p>

      <h2>Signos de alarma</h2>
      <p className="ayuda">Marque los presentes para copiarlos a la ficha.</p>
      <ul className="lista-check">
        {redFlags.map((r) => (
          <li key={r.id}>
            <label>
              <input type="checkbox" checked={presentes.includes(r.id)} onChange={() => alterna(r.id)} />
              <span>
                {r.texto}
                {r.sugiere && <small> → {r.sugiere}</small>} <Ref m={m} clave={r.fuente} />
              </span>
            </label>
          </li>
        ))}
      </ul>
      {ocultas > 0 && (
        <p className="advertencia">
          ⚠ {ocultas} signo(s) marcado(s) quedaron ocultos por el filtro de población y no se copian.
        </p>
      )}
      <BotonCopiar
        etiqueta="Copiar signos de alarma"
        texto={textoRedFlags(
          { ...m, redFlags },
          presentes.filter((id) => redFlags.some((r) => r.id === id)),
        )}
      />

      <h2>Diagnósticos diferenciales</h2>
      {porGravedad(m, pob).map((g) => (
        <div key={g.gravedad} className={`grupo-gravedad grav-${g.gravedad}`}>
          <h3>{ETIQUETA_GRAVEDAD[g.gravedad]}</h3>
          <ul>
            {g.items.map((d) => (
              <li key={d.nombre}>
                <strong>{d.nombre}</strong>
                {d.claves && <> — {d.claves}</>} <Ref m={m} clave={d.fuente} />
              </li>
            ))}
          </ul>
        </div>
      ))}

      <h2>Exámenes sugeridos</h2>
      <ul>
        {m.examenes
          .filter((e) => aplica(e, pob))
          .map((e) => (
            <li key={e.texto}>
              {e.texto}
              {e.cuando && <small> ({e.cuando})</small>} <Ref m={m} clave={e.fuente} />
            </li>
          ))}
      </ul>

      {(calcs.length > 0 || m.patologias.length > 0) && <h2>Scores y tratamiento</h2>}
      {calcs.length > 0 && (
        <ul className="lista">
          {calcs.map((c) => {
            const calc = calculadoraPorId(c.id)
            return (
              <li key={c.id}>
                <a href={`#/calc/${c.id}`}>{calc?.nombre ?? c.id}</a>
                {c.para && <small> — {c.para}</small>}
              </li>
            )
          })}
        </ul>
      )}
      {m.patologias.length > 0 && (
        <ul className="lista">
          {m.patologias.map((id) => (
            <li key={id}>
              <a href={`#/patologias/${id}`}>Fármacos: {patologia(id)?.nombre ?? id}</a>
            </li>
          ))}
        </ul>
      )}
      {m.nota && <p className="nota">{m.nota}</p>}
      <Fuentes fuentes={Object.values(m.fuentes)} revisado={m.revisado} />
    </section>
  )
}

export function Diagnostico({ id }: { id?: string }) {
  const [filtro, setFiltro] = useState('')
  if (id) {
    const m = motivo(id)
    return m ? (
      <Detalle key={m.id} m={m} />
    ) : (
      <section>
        <a href="#/dx" className="volver">
          ← Apoyo diagnóstico
        </a>
        <h1>Motivo de consulta no encontrado</h1>
      </section>
    )
  }
  const lista = buscarMotivos(filtro)
  return (
    <section>
      <h1>Apoyo diagnóstico</h1>
      <p className="nota">
        Por motivo de consulta: signos de alarma, diferenciales ordenados por gravedad, exámenes y scores.
        Contenido basado en datos con fuente, sin IA generativa.
      </p>
      <input
        aria-label="Filtrar motivos de consulta"
        placeholder="Ej.: cefalea, desmayo, golpe en la cabeza…"
        value={filtro}
        onChange={(e) => setFiltro(e.target.value)}
        className="filtro"
      />
      <ul className="lista">
        {lista.map((m) => (
          <li key={m.id}>
            <a href={`#/dx/${m.id}`}>{m.nombre}</a>{' '}
            <small>{m.ambito.map((a) => ETIQUETA_AMBITO[a]).join(' · ')}</small>{' '}
            {!m.revisado && <BadgeNoRevisado />}
          </li>
        ))}
      </ul>
      {!lista.length && <p className="pendiente">Sin resultados.</p>}
    </section>
  )
}
