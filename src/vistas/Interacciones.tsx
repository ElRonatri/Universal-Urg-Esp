import { useState } from 'react'
import {
  buscarFarmacos,
  buscarInteracciones,
  farmacoInteraccion,
  type Hallazgo,
} from '../interacciones/motor'
import { agregarMedicamento, quitarMedicamento, useMedicacion } from '../interacciones/medicacion'
import { ETIQUETA_SEVERIDAD, TEXTO_INCOMPLETA } from '../interacciones/esquema'
import { BadgeNoRevisado, Fuentes } from '../ui/comunes'
import { BotonCopiar } from '../ui/BotonCopiar'

export function TarjetaHallazgo({ h }: { h: Hallazgo }) {
  return (
    <article className={`tarjeta-dosis hallazgo sev-${h.severidad}`} data-testid={`hallazgo-${h.clave}`}>
      <header>
        <span className={`badge sev-badge-${h.severidad}`}>{ETIQUETA_SEVERIDAD[h.severidad]}</span>
        <h3>{h.titulo}</h3>
        {!h.revisado && <BadgeNoRevisado />}
      </header>
      <dl>
        {h.efecto && (
          <div className="dosis-fila">
            <dt>Efecto</dt>
            <dd>{h.efecto}</dd>
          </div>
        )}
        {h.mecanismo && (
          <div className="dosis-fila">
            <dt>Mecanismo</dt>
            <dd>{h.mecanismo}</dd>
          </div>
        )}
        <div className="dosis-fila">
          <dt>Conducta</dt>
          <dd>{h.conducta}</dd>
        </div>
      </dl>
      <Fuentes fuentes={h.fuentes} revisado={h.revisado} />
    </article>
  )
}

export function AvisoIncompleta() {
  return (
    <p className="advertencia" role="note">
      ⚠ {TEXTO_INCOMPLETA}
    </p>
  )
}

export function textoHallazgos(hs: Hallazgo[]): string {
  if (!hs.length) return 'Interacciones: sin alertas en la base local (base incompleta).'
  return [
    'Interacciones (base local incompleta):',
    ...hs.map((h) => `- ${ETIQUETA_SEVERIDAD[h.severidad]}: ${h.titulo}. ${h.conducta}`),
  ].join('\n')
}

export function Interacciones() {
  const medicacion = useMedicacion()
  const [q, setQ] = useState('')
  const sugerencias = buscarFarmacos(q).filter((f) => !medicacion.includes(f.id))
  const hallazgos = buscarInteracciones(medicacion)

  const agregar = (id: string) => {
    agregarMedicamento(id)
    setQ('')
  }

  return (
    <section>
      <h1>Interacciones</h1>
      <AvisoIncompleta />
      <label htmlFor="buscar-farmaco" className="etiqueta">
        Agregar fármaco a la medicación actual
      </label>
      <input
        id="buscar-farmaco"
        className="filtro"
        placeholder="Ej.: tramadol, sertralina, enalapril…"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && sugerencias[0]) agregar(sugerencias[0].id)
        }}
      />
      {q.trim() && (
        <ul className="lista" aria-label="Sugerencias">
          {sugerencias.map((f) => (
            <li key={f.id}>
              <button type="button" className="btn" onClick={() => agregar(f.id)}>
                + {f.nombre}
              </button>
            </li>
          ))}
          {!sugerencias.length && (
            <li className="pendiente">
              Sin coincidencias en la base local (no significa que no interactúe).
            </li>
          )}
        </ul>
      )}

      <h2>Medicación actual</h2>
      {medicacion.length ? (
        <div className="chips" aria-label="Medicación actual">
          {medicacion.map((id) => (
            <button
              key={id}
              type="button"
              className="chip"
              aria-label={`Quitar ${farmacoInteraccion(id)?.nombre ?? id}`}
              onClick={() => quitarMedicamento(id)}
            >
              {farmacoInteraccion(id)?.nombre ?? id} ✕
            </button>
          ))}
        </div>
      ) : (
        <p className="pendiente">Agregue dos o más fármacos para revisar interacciones.</p>
      )}
      {medicacion
        .map((id) => farmacoInteraccion(id))
        .filter((f) => f?.nota)
        .map((f) => (
          <p key={f!.id} className="advertencia-med">
            {f!.nombre}: {f!.nota}
          </p>
        ))}

      {medicacion.length > 1 && (
        <>
          <h2>Resultado</h2>
          {hallazgos.length ? (
            hallazgos.map((h) => <TarjetaHallazgo key={h.clave} h={h} />)
          ) : (
            <p className="nota">Sin alertas en la base local. {TEXTO_INCOMPLETA}</p>
          )}
          <BotonCopiar texto={textoHallazgos(hallazgos)} etiqueta="Copiar resumen" mostrarTexto={false} />
        </>
      )}
    </section>
  )
}
