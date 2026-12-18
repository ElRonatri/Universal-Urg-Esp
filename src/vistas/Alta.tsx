import { useState } from 'react'
import { usePlantillas } from '../plantillas/repositorio'
import { componerAlta, farmacosRepetidos } from '../plantillas/componer'
import { ETIQUETA_CATEGORIA_PLANTILLA, CATEGORIAS_PLANTILLA, type Plantilla } from '../plantillas/esquema'
import { usePaciente } from '../paciente/PacienteContext'
import { BotonCopiar } from '../ui/BotonCopiar'
import { normalizar } from '../lib/texto'
import { farmacosRepetidosExtras, firmaPaciente, quitarExtra, useExtrasAlta } from '../alta/extras'
import { useMedicacion } from '../interacciones/medicacion'

export function Alta({ id }: { id?: string }) {
  const plantillas = usePlantillas()
  const { paciente } = usePaciente()
  const [seleccion, setSeleccion] = useState<string[]>(id ? [id] : [])
  const [editado, setEditado] = useState<string | null>(null)
  const [filtro, setFiltro] = useState('')

  const elegidas = seleccion.map((s) => plantillas.find((p) => p.id === s)).filter((p): p is Plantilla => !!p)
  const extras = useExtrasAlta()
  const medicacion = useMedicacion()
  const hay = elegidas.length > 0 || extras.length > 0
  const generado = hay ? componerAlta(elegidas, paciente, new Date(), extras) : ''
  const texto = editado ?? generado
  const q = normalizar(filtro)
  const visibles = plantillas.filter(
    (p) => !q || normalizar(`${p.titulo} ${p.diagnostico} ${p.cie10 ?? ''}`).includes(q),
  )

  const alternar = (pid: string) =>
    setSeleccion((s) => (s.includes(pid) ? s.filter((x) => x !== pid) : [...s, pid]))

  return (
    <section>
      <h1>Alta e indicaciones</h1>
      <p>
        <a href="#/plantillas">Gestionar plantillas</a>
      </p>
      <input
        aria-label="Filtrar plantillas"
        placeholder="Filtrar plantillas…"
        className="filtro"
        value={filtro}
        onChange={(e) => setFiltro(e.target.value)}
      />
      {CATEGORIAS_PLANTILLA.map((cat) => {
        const ps = visibles.filter((p) => p.categoria === cat)
        if (!ps.length) return null
        return (
          <fieldset key={cat} className="grupo-plantillas">
            <legend>{ETIQUETA_CATEGORIA_PLANTILLA[cat]}</legend>
            {ps.map((p) => (
              <label key={p.id} className="campo-bool">
                <input type="checkbox" checked={seleccion.includes(p.id)} onChange={() => alternar(p.id)} />
                <span>
                  {p.titulo}
                  {p.cie10 && <small className="ayuda">{p.cie10}</small>}
                </span>
              </label>
            ))}
          </fieldset>
        )
      })}
      {!plantillas.length && !extras.length && (
        <p className="pendiente">No hay plantillas. Cree una en "Gestionar plantillas".</p>
      )}

      {extras.length > 0 && (
        <fieldset className="grupo-plantillas" aria-label="Agregados desde Fármacos por patología">
          <legend>Agregados desde Fármacos por patología</legend>
          <ul className="lista-extras">
            {extras.map((e) => (
              <li key={e.id}>
                <span>{e.linea}</span>
                <button
                  type="button"
                  className="btn"
                  aria-label={`Quitar ${e.linea}`}
                  onClick={() => quitarExtra(e.id)}
                >
                  Quitar
                </button>
              </li>
            ))}
          </ul>
        </fieldset>
      )}

      {hay && (
        <div className="alta-salida">
          {elegidas.some((p) => p.ejemplo) && (
            <p className="advertencia">
              ⚠ Ejemplo: revisar antes de usar (
              {elegidas
                .filter((p) => p.ejemplo)
                .map((p) => p.titulo)
                .join(', ')}
              ).
            </p>
          )}
          {elegidas.some((p) => !p.revisado) && !elegidas.every((p) => p.ejemplo) && (
            <p className="advertencia">⚠ Incluye plantillas no revisadas.</p>
          )}
          {extras.some((e) => e.firma !== undefined && e.firma !== firmaPaciente(paciente, medicacion)) && (
            <p className="tope" role="alert">
              ⛔ Los datos del paciente o su medicación actual cambiaron después de agregar fármacos desde
              "Fármacos por patología": vuelva a agregarlos para recalcular la dosis.
            </p>
          )}
          {farmacosRepetidosExtras(extras).length > 0 && (
            <p className="advertencia">
              ⚠ El mismo fármaco fue agregado más de una vez: {farmacosRepetidosExtras(extras).join(', ')}.
            </p>
          )}
          {farmacosRepetidos(elegidas).length > 0 && (
            <p className="advertencia">
              ⚠ El mismo fármaco aparece en más de una plantilla: {farmacosRepetidos(elegidas).join(', ')}.
              Deje una sola indicación.
            </p>
          )}
          {/\[(contraindicado|precaución|revisar alerta|revisar interacción|evitar por función renal|dosis limitada)/i.test(
            texto,
          ) && (
            <p className="tope" role="alert">
              ⛔ Hay fármacos contraindicados, con precaución o con alertas: revise los [corchetes].
            </p>
          )}
          {/\[(TODO|falta|completar|fármaco desconocido|elegir|verificar|fuera del rango|ajuste renal)/i.test(
            texto,
          ) && <p className="advertencia">⚠ Hay campos entre [corchetes] por completar antes de entregar.</p>}
          <label htmlFor="texto-alta" className="etiqueta">
            Texto del alta (editable)
          </label>
          <textarea
            id="texto-alta"
            className="texto-alta"
            rows={18}
            value={texto}
            onChange={(e) => setEditado(e.target.value)}
          />
          <div className="fila">
            <BotonCopiar texto={texto} etiqueta="Copiar alta" mostrarTexto={false} />
            {editado !== null && (
              <button type="button" className="btn" onClick={() => setEditado(null)}>
                Regenerar (descarta lo editado)
              </button>
            )}
          </div>
          {editado !== null && editado !== generado && (
            <p className="nota">
              Texto editado a mano: los cambios de selección o del paciente no se aplican hasta regenerar.
            </p>
          )}
        </div>
      )}
    </section>
  )
}
