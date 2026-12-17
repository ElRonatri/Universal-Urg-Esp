import { useState } from 'react'
import { patologia, patologias, presentacionPorDefecto, presentacionesDe } from '../patologias'
import { ETIQUETA_LINEA, type ItemEsquema, type Patologia, type Presentacion } from '../patologias/esquema'
import { bandaEdad, clcrDelPaciente, dosisPeso, tramoRenal, type Rango } from '../patologias/dosis'
import { alertasItem } from '../patologias/alertas'
import { lineaAlta } from '../patologias/texto'
import { agregarExtra, firmaPaciente } from '../alta/extras'
import { useMedicacion } from '../interacciones/medicacion'
import { farmacoInteraccion, idPorNombre, interaccionesDe, tieneCobertura } from '../interacciones/motor'
import { ETIQUETA_SEVERIDAD, TEXTO_INCOMPLETA } from '../interacciones/esquema'
import { fuentesDe, medicamentos } from '../pedmed'
import { usePaciente } from '../paciente/PacienteContext'
import { edadEnAños, type Paciente } from '../paciente/modelo'
import { BadgeNoRevisado, Fuentes } from '../ui/comunes'
import { formatear, parseNumero } from '../lib/numero'
import { normalizar } from '../lib/texto'
import type { Fuente } from '../lib/fuente'

type Poblacion = ItemEsquema['poblacion']
const ETIQUETA_POB: Record<Poblacion, string> = { adulto: 'Adulto', pediatrico: 'Pediátrico' }
const LINEAS: ItemEsquema['linea'][] = ['primera', 'alternativa', 'alergia']

const f = (n: number) => formatear(n)
const rango = (r: Rango, u: string) =>
  r.min === r.max ? `${f(r.min)} ${u}` : `${f(r.min)} – ${f(r.max)} ${u}`

function Fila({ k, v }: { k: string; v: React.ReactNode }) {
  return (
    <div className="dosis-fila">
      <dt>{k}</dt>
      <dd>{v}</dd>
    </div>
  )
}

function DosisPeso({
  item,
  paciente,
  pres,
}: {
  item: ItemEsquema
  paciente: Paciente
  pres: Presentacion | null
}) {
  const r = dosisPeso(item, paciente, pres)
  const seg =
    r.seguridad.level === 'caution' || r.seguridad.level === 'contraindicated' ? (
      <p className={`seguridad seg-${r.seguridad.level}`} data-testid="seguridad">
        {r.seguridad.level === 'contraindicated' ? '⛔ Contraindicado por edad: ' : '⚠ Precaución por edad: '}
        {r.seguridad.text}
      </p>
    ) : null
  if (r.estado === 'faltan')
    return (
      <>
        {seg}
        <p className="pendiente">
          {r.faltan.includes('edad')
            ? 'Ingrese la edad del paciente: este esquema depende de la edad.'
            : 'Ingrese un peso válido del paciente para calcular la dosis.'}
        </p>
      </>
    )
  if (r.estado === 'fuera-edad')
    return (
      <>
        {seg}
        <p className="advertencia">⚠ Fuera del rango de edad de este esquema. {r.texto}</p>
      </>
    )
  if (r.estado === 'texto')
    return (
      <>
        {seg}
        <dl>
          <Fila k="Dosis (PedMed)" v={<strong>{r.texto}</strong>} />
        </dl>
      </>
    )
  const mgKgDia =
    r.tomasDia !== null ? { min: r.mgKgDosis.min * r.tomasDia, max: r.mgKgDosis.max * r.tomasDia } : null
  const topes = [
    r.topeDosis !== null ? `${f(r.topeDosis)} mg por toma` : null,
    r.topeDia !== null ? `${f(r.topeDia)} mg al día` : null,
  ].filter(Boolean)
  const practicoDistinto =
    r.mlPractico && r.ml && (r.mlPractico.min !== r.ml.min || r.mlPractico.max !== r.ml.max)
  return (
    <>
      {seg}
      {r.recortada && (
        <p className="tope" role="alert">
          ⛔ Dosis limitada por el tope máximo.
        </p>
      )}
      <dl>
        <Fila
          k="Dosis por kg"
          v={`${rango(r.mgKgDosis, 'mg/kg/toma')}${mgKgDia ? ` (${rango(mgKgDia, 'mg/kg/día')})` : ''}`}
        />
        <Fila
          k="Dosis por toma"
          v={
            <>
              <strong>{rango(r.dosis, 'mg')}</strong>
              {paciente.pesoEstimado && <span className="badge badge-amarillo">peso ESTIMADO</span>}
            </>
          }
        />
        {r.ml && (
          <Fila
            k="Volumen"
            v={
              <>
                <strong>{rango(r.ml, 'mL')}</strong> de {r.concentracion}
                {practicoDistinto && (
                  <>
                    {' '}
                    · redondeo práctico: <strong>{rango(r.mlPractico!, 'mL')}</strong>
                  </>
                )}
              </>
            }
          />
        )}
        {!r.ml && <Fila k="Volumen" v="Sin presentación cargada para calcular mL [TODO]." />}
        {r.dia && <Fila k="Dosis diaria" v={rango(r.dia, 'mg/día')} />}
        <Fila
          k="Tope"
          v={
            <>
              {topes.length
                ? `${topes.join(' · ')} (${r.origenTope})`
                : `Sin tope definido (${r.origenTope})`}
              {r.topesPedMedReemplazados.length > 0 && (
                <small className="ayuda">
                  {' '}
                  Reemplaza el tope general de PedMed: {r.topesPedMedReemplazados.join(' · ')}.
                </small>
              )}
            </>
          }
        />
      </dl>
    </>
  )
}

function DosisFija({ item, paciente }: { item: ItemEsquema; paciente: Paciente }) {
  if (item.dosis.tipo !== 'fija') return null
  const clcr = clcrDelPaciente(paciente)
  const renal = tramoRenal(item, clcr)
  return (
    <>
      {renal.estado === 'ajuste' && (
        <p
          className={renal.tramo.evitar ? 'tope' : 'advertencia'}
          role={renal.tramo.evitar ? 'alert' : undefined}
        >
          {renal.tramo.evitar ? '⛔' : '⚠'} Función renal (ClCr {clcr} mL/min): {renal.tramo.texto}
        </p>
      )}
      {renal.estado === 'falta-clcr' && (
        <p className="advertencia">
          ⚠ Requiere ajuste con ClCr &lt; {renal.umbral} mL/min: ingrese la creatinina para evaluarlo.
        </p>
      )}
      <dl>
        <Fila
          k="Dosis"
          v={
            renal.estado === 'ajuste' ? (
              <>
                <s>{item.dosis.texto}</s> → ver ajuste renal
              </>
            ) : (
              <strong>{item.dosis.texto}</strong>
            )
          }
        />
      </dl>
    </>
  )
}

function TarjetaEsquema({ item, pat, paciente }: { item: ItemEsquema; pat: Patologia; paciente: Paciente }) {
  const opciones = item.dosis.tipo === 'peso' ? presentacionesDe(item.dosis.pedmedId) : []
  const [presId, setPresId] = useState<string | null>(presentacionPorDefecto(item)?.id ?? null)
  const [aviso, setAviso] = useState<string | null>(null)
  const pres = opciones.find((p) => p.id === presId) ?? presentacionPorDefecto(item)
  const alertas = alertasItem(item, paciente)
  const medicacion = useMedicacion()
  const idInter = idPorNombre(item.farmaco)
  const interacciones = idInter ? interaccionesDe(idInter, medicacion) : []
  const linea = lineaAlta(item, paciente, pres, medicacion)
  const med =
    item.dosis.tipo === 'peso' ? medicamentos().find((m) => m.id === (item.dosis as any).pedmedId) : null
  const fuentes: Fuente[] = [
    item.fuente,
    ...(item.fuenteRenal ? [item.fuenteRenal] : []),
    ...(med ? fuentesDe(med).map((x) => ({ ...x, cita: `PedMed: ${x.cita}` })) : []),
    ...(pres ? [{ ...pres.fuente, cita: `Presentación: ${pres.fuente.cita}` }] : []),
  ]

  return (
    <article className="tarjeta-dosis" data-testid={`esquema-${item.id}`}>
      <header>
        <h3>
          {item.farmaco}
          {item.poblacion === 'pediatrico' && bandaEdad(item) && (
            <small className="ayuda"> ({bandaEdad(item)})</small>
          )}
        </h3>
      </header>
      {alertas.map((a, i) => (
        <p
          key={i}
          className={a.nivel === 'rojo' ? 'tope' : 'advertencia'}
          role={a.nivel === 'rojo' ? 'alert' : undefined}
        >
          {a.nivel === 'rojo' ? '⛔' : '⚠'} {a.texto}
          {a.fuente && (
            <small className="ayuda">
              {' '}
              Fuente: {a.fuente.cita}
              {a.fuente.año ? `, ${a.fuente.año}` : ''}
            </small>
          )}
        </p>
      ))}
      {opciones.length > 1 && (
        <label className="fila">
          <span className="etiqueta">Presentación</span>
          <select value={pres?.id ?? ''} onChange={(e) => setPresId(e.target.value)}>
            {opciones.map((o) => (
              <option key={o.id} value={o.id}>
                {o.texto} ({o.forma})
              </option>
            ))}
          </select>
        </label>
      )}
      {item.dosis.tipo === 'peso' ? (
        <DosisPeso item={item} paciente={paciente} pres={pres} />
      ) : (
        <DosisFija item={item} paciente={paciente} />
      )}
      <dl>
        <Fila k="Vía" v={item.via} />
        <Fila k="Frecuencia" v={item.frecuencia} />
        <Fila k="Duración" v={item.duracion} />
      </dl>
      {interacciones.map((h) => (
        <p
          key={h.clave}
          className={h.severidad === 'moderada' ? 'advertencia' : 'tope'}
          role={h.severidad === 'moderada' ? undefined : 'alert'}
        >
          {h.severidad === 'moderada' ? '⚠' : '⛔'} Interacción{' '}
          {ETIQUETA_SEVERIDAD[h.severidad].toLowerCase()} con la medicación actual: {h.titulo}. {h.conducta}{' '}
          <a href="#/interacciones">Ver detalle</a>
        </p>
      ))}
      <p className="ayuda" data-testid="estado-interacciones">
        {!medicacion.length
          ? 'Sin medicación actual registrada: interacciones no revisadas. '
          : !idInter
            ? 'Este fármaco no está en la base de interacciones: no se revisó [TODO]. '
            : !tieneCobertura(idInter)
              ? `Sin interacciones cargadas para ${item.farmaco} [TODO]: no se revisó. `
              : !interacciones.length
                ? 'Sin interacciones con la medicación actual en la base local. '
                : ''}
        {idInter && farmacoInteraccion(idInter)?.nota ? `${farmacoInteraccion(idInter)!.nota} ` : ''}
        {TEXTO_INCOMPLETA} <a href="#/interacciones">Medicación actual e interacciones</a>
      </p>
      {item.nota && <p className="advertencia-med">{item.nota}</p>}
      <p className="ayuda">Texto para el alta: {linea}</p>
      <div className="fila">
        <button
          type="button"
          className="btn"
          onClick={() =>
            setAviso(
              {
                agregado: 'Agregado al alta.',
                actualizado: 'Línea del alta actualizada.',
                igual: 'Ya estaba en el alta.',
              }[
                agregarExtra(pat.nombre, linea, {
                  itemId: item.id,
                  farmaco: item.farmaco,
                  firma: firmaPaciente(paciente, medicacion),
                })
              ],
            )
          }
        >
          Agregar al alta
        </button>
        {aviso && (
          <span role="status">
            {aviso} <a href="#/alta">Ver alta</a>
          </span>
        )}
      </div>
      <Fuentes fuentes={fuentes} revisado={pat.revisado} />
    </article>
  )
}

function Creatinina() {
  const { paciente, actualizar, version } = usePaciente()
  const clcr = clcrDelPaciente(paciente)
  return (
    <div className="fila" key={version}>
      <label htmlFor="p-creat">Creatinina (mg/dL)</label>
      <input
        id="p-creat"
        inputMode="decimal"
        className="corto"
        defaultValue={paciente.creatininaMgDl ?? ''}
        onChange={(e) => {
          const v = parseNumero(e.target.value)
          actualizar({ creatininaMgDl: v !== null && v > 0 && v <= 20 ? v : null })
        }}
      />
      <span data-testid="clcr">
        {clcr !== null
          ? `ClCr (Cockcroft-Gault): ${clcr} mL/min`
          : paciente.creatininaMgDl
            ? 'Para el ClCr faltan edad ≥ 18 años, peso o sexo.'
            : ''}
      </span>
    </div>
  )
}

function Detalle({ pat }: { pat: Patologia }) {
  const { paciente } = usePaciente()
  const años = edadEnAños(paciente.edad)
  const disponibles = (['pediatrico', 'adulto'] as const).filter((p) =>
    pat.items.some((i) => i.poblacion === p),
  )
  const porEdad: Poblacion | null = años === null ? null : años < 15 ? 'pediatrico' : 'adulto'
  const [elegida, setElegida] = useState<Poblacion | null>(null)
  const poblacion: Poblacion = elegida ?? porEdad ?? disponibles[0]
  const items = pat.items.filter((i) => i.poblacion === poblacion)
  const conRenal = items.some((i) => i.ajusteRenal?.length)

  return (
    <section>
      <a href="#/patologias" className="volver">
        ← Fármacos por patología
      </a>
      <h1>
        {pat.nombre} {!pat.revisado && <BadgeNoRevisado />}
      </h1>
      {pat.notas.map((n, i) => (
        <p key={i} className="nota">
          {n}
        </p>
      ))}
      <div className="chips" role="group" aria-label="Población">
        {(['pediatrico', 'adulto'] as const).map((p) => (
          <button key={p} type="button" aria-pressed={poblacion === p} onClick={() => setElegida(p)}>
            {ETIQUETA_POB[p]}
          </button>
        ))}
      </div>
      {porEdad && poblacion !== porEdad && (
        <p className="advertencia">
          ⚠ La edad del paciente corresponde a la población {ETIQUETA_POB[porEdad].toLowerCase()}.
        </p>
      )}
      {paciente.alergias.trim() && <p className="advertencia">⚠ Alergias registradas: {paciente.alergias}</p>}
      {poblacion === 'adulto' && conRenal && <Creatinina />}
      {!items.length && (
        <p className="pendiente">Sin esquema cargado para esta población [TODO con fuente].</p>
      )}
      {LINEAS.map((l) => {
        const del = items.filter((i) => i.linea === l)
        if (!del.length) return null
        return (
          <div key={l}>
            <h2>{ETIQUETA_LINEA[l]}</h2>
            {del.map((i) => (
              <TarjetaEsquema key={i.id} item={i} pat={pat} paciente={paciente} />
            ))}
          </div>
        )
      })}
    </section>
  )
}

export function Patologias({ id }: { id?: string }) {
  const [filtro, setFiltro] = useState('')
  if (id) {
    const pat = patologia(id)
    return pat ? (
      <Detalle key={pat.id} pat={pat} />
    ) : (
      <section>
        <a href="#/patologias" className="volver">
          ← Fármacos por patología
        </a>
        <h1>Patología no encontrada</h1>
      </section>
    )
  }
  const q = normalizar(filtro)
  const lista = patologias().filter((p) => !q || normalizar([p.nombre, ...p.tags].join(' ')).includes(q))
  return (
    <section>
      <h1>Fármacos por patología</h1>
      <p className="nota">
        Esquemas con fuente. Las dosis pediátricas se calculan con PedMed según el peso del paciente.
      </p>
      <input
        aria-label="Filtrar patologías"
        placeholder="Filtrar…"
        value={filtro}
        onChange={(e) => setFiltro(e.target.value)}
        className="filtro"
      />
      <ul className="lista">
        {lista.map((p) => (
          <li key={p.id}>
            <a href={`#/patologias/${p.id}`}>{p.nombre}</a> {!p.revisado && <BadgeNoRevisado />}
          </li>
        ))}
      </ul>
      {!lista.length && <p className="pendiente">Sin resultados.</p>}
    </section>
  )
}
