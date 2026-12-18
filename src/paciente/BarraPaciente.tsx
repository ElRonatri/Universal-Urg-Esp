import { useEffect, useState } from 'react'
import { usePaciente } from './PacienteContext'
import {
  advertenciasPeso,
  antiguedadHoras,
  edadEnMeses,
  pacienteVacio,
  pesoAPLS,
  pesoValido,
  type Edad,
  type Paciente,
} from './modelo'
import { formatear, parseNumero } from '../lib/numero'

function resumenEdad(e: Edad | null) {
  return e
    ? `${formatear(e.valor)} ${e.unidad === 'años' ? 'a' : e.unidad === 'meses' ? 'm' : 'd'}`
    : 'Edad —'
}

function Resumen({ p }: { p: Paciente }) {
  return (
    <span className="resumen" data-testid="resumen-paciente">
      <span>{resumenEdad(p.edad)}</span>
      <span>
        {p.pesoKg !== null ? `${formatear(p.pesoKg)} kg` : 'Peso —'}
        {p.pesoEstimado && <span className="badge badge-amarillo">ESTIMADO</span>}
      </span>
      {p.sexo && <span>{p.sexo === 'F' ? '♀' : '♂'}</span>}
      {p.embarazo.estado === 'si' && <span>🤰{p.embarazo.semanas ? ` ${p.embarazo.semanas} sem` : ''}</span>}
      {p.sexo === 'F' && p.lactancia && <span>Lactancia</span>}
      {p.alergias.trim() && <span className="alerta-txt">⚠ Alergias</span>}
    </span>
  )
}

function Editor() {
  const { paciente: p, actualizar } = usePaciente()
  const [edadTxt, setEdadTxt] = useState(p.edad ? String(p.edad.valor).replace('.', ',') : '')
  const [pesoTxt, setPesoTxt] = useState(p.pesoKg !== null ? String(p.pesoKg).replace('.', ',') : '')
  const unidad = p.edad?.unidad ?? 'años'
  const meses = edadEnMeses(p.edad)
  const apls = meses !== null ? pesoAPLS(meses) : null
  const pesoTipeado = parseNumero(pesoTxt)
  const avisos =
    pesoTipeado === null
      ? []
      : [
          ...(pesoValido(pesoTipeado) ? [] : ['Peso fuera de rango: no se usó para los cálculos.']),
          ...advertenciasPeso(pesoTipeado, meses),
        ]

  const cambiarEdad = (txt: string, u: Edad['unidad']) => {
    setEdadTxt(txt)
    const n = parseNumero(txt)
    actualizar({ edad: n !== null && n >= 0 && n <= 130 ? { valor: n, unidad: u } : null })
  }
  const cambiarPeso = (txt: string) => {
    setPesoTxt(txt)
    const n = parseNumero(txt)
    actualizar({ pesoKg: n !== null && pesoValido(n) ? n : null, pesoEstimado: false })
  }

  return (
    <div className="editor-paciente">
      <div className="fila">
        <label htmlFor="p-edad">Edad</label>
        <input
          id="p-edad"
          inputMode="decimal"
          value={edadTxt}
          onChange={(e) => cambiarEdad(e.target.value, unidad)}
        />
        <select
          aria-label="Unidad de edad"
          value={unidad}
          onChange={(e) => cambiarEdad(edadTxt, e.target.value as Edad['unidad'])}
        >
          <option value="años">años</option>
          <option value="meses">meses</option>
          <option value="días">días</option>
        </select>
      </div>
      <div className="fila">
        <label htmlFor="p-peso">Peso (kg)</label>
        <input
          id="p-peso"
          inputMode="decimal"
          value={pesoTxt}
          onChange={(e) => cambiarPeso(e.target.value)}
        />
        {p.pesoEstimado && <span className="badge badge-amarillo">ESTIMADO</span>}
      </div>
      {p.pesoKg === null && apls !== null && (
        <button
          type="button"
          className="btn"
          onClick={() => {
            setPesoTxt(String(apls).replace('.', ','))
            actualizar({ pesoKg: apls, pesoEstimado: true })
          }}
        >
          Usar peso estimado APLS ({formatear(apls)} kg)
        </button>
      )}
      {avisos.map((a) => (
        <p key={a} className="advertencia">
          ⚠ {a} <small>(regla de la app)</small>
        </p>
      ))}
      <div className="fila">
        <span className="etiqueta">Sexo</span>
        <div className="segmentado">
          {(['F', 'M'] as const).map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={p.sexo === s}
              onClick={() => actualizar({ sexo: p.sexo === s ? null : s })}
            >
              {s === 'F' ? 'Femenino' : 'Masculino'}
            </button>
          ))}
        </div>
      </div>
      {p.sexo === 'F' && (
        <div className="fila">
          <span className="etiqueta">Embarazo</span>
          <div className="segmentado">
            {(['no', 'si', 'desconocido'] as const).map((e) => (
              <button
                key={e}
                type="button"
                aria-pressed={p.embarazo.estado === e}
                onClick={() => actualizar({ embarazo: { ...p.embarazo, estado: e } })}
              >
                {e === 'si' ? 'Sí' : e === 'no' ? 'No' : '¿?'}
              </button>
            ))}
          </div>
          {p.embarazo.estado === 'si' && (
            <input
              aria-label="Semanas de gestación"
              inputMode="decimal"
              placeholder="sem"
              className="corto"
              defaultValue={p.embarazo.semanas ?? ''}
              onChange={(ev) =>
                actualizar({ embarazo: { estado: 'si', semanas: parseNumero(ev.target.value) } })
              }
            />
          )}
        </div>
      )}
      {p.sexo === 'F' && (
        <label className="campo-bool">
          <input
            type="checkbox"
            checked={p.lactancia}
            onChange={(ev) => actualizar({ lactancia: ev.target.checked })}
          />
          <span>Lactancia</span>
        </label>
      )}
      <div className="fila columna">
        <label htmlFor="p-alergias">Alergias</label>
        <textarea
          id="p-alergias"
          rows={2}
          value={p.alergias}
          placeholder="Ej.: PNC, AINE"
          onChange={(e) => actualizar({ alergias: e.target.value })}
        />
      </div>
      <p className="nota">No ingrese nombre, RUT ni otros datos identificables.</p>
    </div>
  )
}

function useAhora(): number {
  const [ahora, setAhora] = useState(() => Date.now())
  useEffect(() => {
    const t = setInterval(() => setAhora(Date.now()), 60_000)
    return () => clearInterval(t)
  }, [])
  return ahora
}

export function BarraPaciente() {
  const { paciente, nuevoPaciente } = usePaciente()
  const [abierto, setAbierto] = useState(false)
  const [version, setVersion] = useState(0)
  const ahora = useAhora()
  const horas = antiguedadHoras(paciente, ahora)
  const nuevo = () => {
    if (pacienteVacio(paciente) || window.confirm('¿Borrar los datos del paciente actual?')) {
      nuevoPaciente()
      setVersion((v) => v + 1)
    }
  }
  return (
    <div className="barra-paciente">
      <div className="barra-fila">
        <button
          type="button"
          className="btn-resumen"
          aria-label="Editar paciente"
          aria-expanded={abierto}
          onClick={() => setAbierto((a) => !a)}
        >
          <Resumen p={paciente} />
        </button>
        <button type="button" className="btn btn-nuevo" onClick={nuevo}>
          Nuevo
        </button>
      </div>
      {!pacienteVacio(paciente) && horas >= 2 && (
        <p className="advertencia">Datos ingresados hace {horas} h · ¿Nuevo paciente?</p>
      )}
      {abierto && <Editor key={version} />}
    </div>
  )
}
