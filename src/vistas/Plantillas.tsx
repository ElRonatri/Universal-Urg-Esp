import { useRef, useState } from 'react'
import {
  duplicarPlantilla,
  eliminarPlantilla,
  exportarJSON,
  importarJSON,
  usePlantillas,
} from '../plantillas/repositorio'
import { CATEGORIAS_PLANTILLA, ETIQUETA_CATEGORIA_PLANTILLA } from '../plantillas/esquema'
import { BadgeNoRevisado } from '../ui/comunes'

function descargar(nombre: string, contenido: string) {
  const url = URL.createObjectURL(new Blob([contenido], { type: 'application/json' }))
  const a = document.createElement('a')
  a.href = url
  a.download = nombre
  a.click()
  URL.revokeObjectURL(url)
}

export function Plantillas() {
  const plantillas = usePlantillas()
  const archivo = useRef<HTMLInputElement>(null)
  const [mensaje, setMensaje] = useState<{ ok: boolean; texto: string } | null>(null)

  const exportar = async () => {
    const hoy = new Date().toISOString().slice(0, 10)
    descargar(`plantillas-urgencias-${hoy}.json`, await exportarJSON())
  }
  const importar = async (f: File | undefined) => {
    if (!f) return
    try {
      const r = await importarJSON(await f.text())
      setMensaje({
        ok: true,
        texto: `Importadas: ${r.agregadas} nuevas${r.copias ? `, ${r.copias} como copia (ya existían)` : ''}.`,
      })
    } catch (e) {
      setMensaje({ ok: false, texto: (e as Error).message })
    }
    if (archivo.current) archivo.current.value = ''
  }

  return (
    <section>
      <a href="#/alta" className="volver">
        ← Alta
      </a>
      <h1>Plantillas</h1>
      <div className="fila">
        <a className="btn btn-primario" href="#/plantillas/nueva">
          + Nueva
        </a>
        <button type="button" className="btn" onClick={exportar}>
          Exportar JSON
        </button>
        <button type="button" className="btn" onClick={() => archivo.current?.click()}>
          Importar JSON
        </button>
        <input
          ref={archivo}
          type="file"
          accept="application/json,.json"
          hidden
          aria-label="Archivo de plantillas"
          onChange={(e) => importar(e.target.files?.[0])}
        />
      </div>
      {mensaje && (
        <p role={mensaje.ok ? 'status' : 'alert'} className={mensaje.ok ? 'nota' : 'error'}>
          {mensaje.texto}
        </p>
      )}
      {CATEGORIAS_PLANTILLA.map((cat) => {
        const ps = plantillas.filter((p) => p.categoria === cat)
        if (!ps.length) return null
        return (
          <div key={cat}>
            <h2>{ETIQUETA_CATEGORIA_PLANTILLA[cat]}</h2>
            <ul className="lista">
              {ps.map((p) => (
                <li key={p.id} className="item-plantilla">
                  <a href={`#/plantillas/${encodeURIComponent(p.id)}`}>
                    <span>
                      {p.titulo}
                      {p.ejemplo && <span className="badge badge-amarillo">Ejemplo</span>}
                      {!p.revisado && !p.ejemplo && <BadgeNoRevisado />}
                    </span>
                    <small>
                      {p.diagnostico}
                      {p.cie10 ? ` · ${p.cie10}` : ''}
                    </small>
                  </a>
                  <div className="acciones">
                    <a className="btn" href={`#/alta/${encodeURIComponent(p.id)}`}>
                      Usar
                    </a>
                    <button type="button" className="btn" onClick={() => void duplicarPlantilla(p.id)}>
                      Duplicar
                    </button>
                    <button
                      type="button"
                      className="btn"
                      onClick={() => {
                        if (window.confirm(`¿Eliminar "${p.titulo}"?`)) void eliminarPlantilla(p.id)
                      }}
                    >
                      Eliminar
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )
      })}
    </section>
  )
}
