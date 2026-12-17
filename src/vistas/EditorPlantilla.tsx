import { useState } from 'react'
import { guardarPlantilla, usePlantilla } from '../plantillas/repositorio'
import { CATEGORIAS_PLANTILLA, ETIQUETA_CATEGORIA_PLANTILLA, type Plantilla } from '../plantillas/esquema'
import { componerAlta } from '../plantillas/componer'
import { AYUDA_VARIABLES } from '../plantillas/variables'
import { usePaciente } from '../paciente/PacienteContext'
import type { Fuente } from '../lib/fuente'

const VACIA: Plantilla = {
  id: '',
  titulo: '',
  categoria: 'adulto',
  diagnostico: '',
  cie10: null,
  indicaciones: '',
  medicamentos: '',
  signosAlarma: '',
  controles: '',
  derivacion: '',
  licenciaDias: null,
  fuentes: [],
  ejemplo: false,
  revisado: false,
  actualizadoEn: 0,
}

const fuentesATexto = (fs: Fuente[]) => fs.map((f) => (f.año ? `${f.cita}; ${f.año}` : f.cita)).join('\n')
const textoAFuentes = (t: string): Fuente[] =>
  t
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => {
      const m = l.match(/^(.*);\s*(\d{4})$/)
      return m ? { cita: m[1].trim(), año: Number(m[2]) } : { cita: l, año: null }
    })

const AREAS: [keyof Plantilla, string, string][] = [
  ['indicaciones', 'Indicaciones generales', 'Una por línea'],
  ['medicamentos', 'Medicamentos', `Una por línea. Variables: ${AYUDA_VARIABLES}`],
  ['signosAlarma', 'Signos de alarma para consultar', 'Una por línea'],
  ['controles', 'Controles', ''],
  ['derivacion', 'Derivación (APS/CESFAM, especialidad, GES)', ''],
]

function Formulario({ inicial }: { inicial: Plantilla }) {
  const { paciente } = usePaciente()
  const [p, setP] = useState<Plantilla>(inicial)
  const [fuentesTxt, setFuentesTxt] = useState(fuentesATexto(inicial.fuentes))
  const [error, setError] = useState<string | null>(null)
  const set = <K extends keyof Plantilla>(k: K, v: Plantilla[K]) => setP((x) => ({ ...x, [k]: v }))

  const guardar = async () => {
    try {
      const id = p.id || `p-${crypto.randomUUID()}`
      await guardarPlantilla({ ...p, id, fuentes: textoAFuentes(fuentesTxt), ejemplo: false })
      window.location.hash = '#/plantillas'
    } catch (e) {
      setError((e as Error).message)
    }
  }

  return (
    <div className="editor-plantilla">
      {inicial.ejemplo && (
        <p className="advertencia">⚠ Plantilla de ejemplo: al guardar deja de marcarse como ejemplo.</p>
      )}
      <div className="campo">
        <label htmlFor="pl-titulo">Título</label>
        <input id="pl-titulo" value={p.titulo} onChange={(e) => set('titulo', e.target.value)} />
      </div>
      <div className="campo">
        <label htmlFor="pl-cat">Categoría</label>
        <select
          id="pl-cat"
          value={p.categoria}
          onChange={(e) => set('categoria', e.target.value as Plantilla['categoria'])}
        >
          {CATEGORIAS_PLANTILLA.map((c) => (
            <option key={c} value={c}>
              {ETIQUETA_CATEGORIA_PLANTILLA[c]}
            </option>
          ))}
        </select>
      </div>
      <div className="campo">
        <label htmlFor="pl-dx">Diagnóstico</label>
        <input id="pl-dx" value={p.diagnostico} onChange={(e) => set('diagnostico', e.target.value)} />
      </div>
      <div className="campo">
        <label htmlFor="pl-cie">CIE-10 (opcional)</label>
        <input
          id="pl-cie"
          value={p.cie10 ?? ''}
          onChange={(e) => set('cie10', e.target.value.trim() || null)}
        />
      </div>
      {AREAS.map(([k, etiqueta, ayuda]) => (
        <div className="campo" key={k}>
          <label htmlFor={`pl-${k}`}>{etiqueta}</label>
          {ayuda && <small className="ayuda">{ayuda}</small>}
          <textarea
            id={`pl-${k}`}
            rows={4}
            value={p[k] as string}
            onChange={(e) => set(k, e.target.value as never)}
          />
        </div>
      ))}
      <div className="campo">
        <label htmlFor="pl-lic">Licencia médica sugerida (días, opcional)</label>
        <input
          id="pl-lic"
          inputMode="numeric"
          value={p.licenciaDias ?? ''}
          onChange={(e) => {
            const n = parseInt(e.target.value, 10)
            set('licenciaDias', Number.isNaN(n) ? null : n)
          }}
        />
      </div>
      <div className="campo">
        <label htmlFor="pl-fuentes">Fuentes</label>
        <small className="ayuda">
          Una por línea, con el año al final separado por punto y coma: "Guía X; 2024"
        </small>
        <textarea
          id="pl-fuentes"
          rows={2}
          value={fuentesTxt}
          onChange={(e) => setFuentesTxt(e.target.value)}
        />
      </div>
      <label className="campo-bool">
        <input type="checkbox" checked={p.revisado} onChange={(e) => set('revisado', e.target.checked)} />
        <span>
          Revisada por mí
          <small className="ayuda">Confirmo que revisé el contenido clínico de esta plantilla.</small>
        </span>
      </label>
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      <div className="fila">
        <button type="button" className="btn btn-primario" onClick={guardar}>
          Guardar
        </button>
        <a className="btn" href="#/plantillas">
          Cancelar
        </a>
      </div>
      {p.diagnostico.trim() && (
        <>
          <h2>Vista previa con el paciente actual</h2>
          <pre className="vista-previa">{componerAlta([p], paciente)}</pre>
        </>
      )}
    </div>
  )
}

export function EditorPlantilla({ id }: { id: string }) {
  const existente = usePlantilla(id === 'nueva' ? undefined : id)
  if (id !== 'nueva' && existente === null) return <p className="pendiente">Cargando…</p>
  if (id !== 'nueva' && !existente)
    return (
      <section>
        <h1>Plantilla no encontrada</h1>
        <a href="#/plantillas">Volver</a>
      </section>
    )
  return (
    <section>
      <a href="#/plantillas" className="volver">
        ← Plantillas
      </a>
      <h1>{id === 'nueva' ? 'Nueva plantilla' : 'Editar plantilla'}</h1>
      <Formulario key={id} inicial={existente ?? VACIA} />
    </section>
  )
}
