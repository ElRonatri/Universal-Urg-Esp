import {
  dosisDiaria,
  dosisPediatrica,
  esRangoDiario,
  fuentesDe,
  revisionDe,
  type DatoFaltante,
  type MedPed,
} from '../pedmed'
import { formatear } from '../lib/numero'
import { Fuentes } from '../ui/comunes'

export type EntradaTarjeta = {
  pesoKg: number | null
  edadMeses: number | null
  pesoEstimado: boolean
  egSemanas?: number | null
  diasPostnatales?: number | null
}

const NOMBRE_FALTANTE: Record<DatoFaltante, string> = {
  peso: 'peso',
  edad: 'edad',
  eg: 'edad gestacional',
  diasPostnatales: 'días postnatales',
}

const f = (n: number | null | undefined) => (typeof n === 'number' && Number.isFinite(n) ? formatear(n) : '—')
const rango = (a: number, b: number, u: string) => (a === b ? `${f(a)} ${u}` : `${f(a)} – ${f(b)} ${u}`)

function Fila({ k, v }: { k: string; v: React.ReactNode }) {
  return (
    <div className="dosis-fila">
      <dt>{k}</dt>
      <dd>{v}</dd>
    </div>
  )
}

/** Dibuja el resultado de computeDose de PedMed según su tipo. */
function DetalleDiario({ med, pesoKg }: { med: MedPed; pesoKg: number }) {
  const d = dosisDiaria(med, pesoKg)
  const m = med as any
  return (
    <>
      {d.recortada && (
        <p className="tope" role="alert">
          ⛔ Dosis diaria limitada por el tope máximo diario.
        </p>
      )}
      <dl>
        <Fila k="Dosis por kg" v={`${rango(m.perKgMin, m.perKgMax, `${d.unidad}/kg/día`)}`} />
        <Fila k="Dosis diaria" v={<strong>{rango(d.min, d.max, `${d.unidad}/día`)}</strong>} />
        <Fila k="Máximo diario" v={`${f(d.tope)} ${d.unidad}/día`} />
        <Fila k="Por toma" v="Dividir la dosis diaria según la frecuencia indicada abajo." />
      </dl>
      <p className="advertencia">
        ⚠ En PedMed este rango no indica si es por toma o por día; como su único tope es diario, se interpreta
        como dosis diaria. Verifique con la fuente.
      </p>
    </>
  )
}

function Detalle({ med, r }: { med: MedPed; r: any }) {
  const m = med as any
  switch (r.kind) {
    case 'standard':
      return (
        <dl>
          <Fila k="Dosis por kg" v={r.formula} />
          <Fila k="Dosis por toma" v={<strong>{rango(r.singleMin, r.singleMax, 'mg')}</strong>} />
          {r.volumeMinMl !== null && (
            <Fila
              k="Volumen"
              v={<strong>{`${rango(r.volumeMinMl, r.volumeMaxMl, 'mL')} (${m.concentrationLabel})`}</strong>}
            />
          )}
          {m.maxSingleDoseMg && <Fila k="Tope por dosis" v={`${f(m.maxSingleDoseMg)} mg`} />}
          <Fila k="Máximo diario" v={`${f(r.dailyMax)} mg/día`} />
        </dl>
      )
    case 'azithromycin':
      return (
        <dl>
          <Fila k="Día 1" v={<strong>{`${f(r.dayOne)} mg (${r.dayOneFormula})`}</strong>} />
          <Fila
            k="Días siguientes"
            v={<strong>{`${f(r.maintenance)} mg (${r.maintenanceFormula})`}</strong>}
          />
          {r.volumeDayOneMl !== null && (
            <Fila
              k="Volumen"
              v={`${f(r.volumeDayOneMl)} mL día 1 · ${f(r.volumeMaintenanceMl)} mL luego (${m.concentrationLabel})`}
            />
          )}
          <Fila k="Topes" v={`${f(m.dayOneMaxMg)} mg día 1 · ${f(m.maintenanceMaxMg)} mg/día luego`} />
        </dl>
      )
    case 'weightDose':
      return (
        <dl>
          <Fila k="Dosis por kg" v={r.formula} />
          <Fila k="Dosis por toma" v={<strong>{rango(r.singleMin, r.singleMax, r.unit)}</strong>} />
          {m.maxSingle && <Fila k="Tope por dosis" v={`${f(m.maxSingle)} ${r.unit}`} />}
          {r.dailyMax !== null && <Fila k="Máximo diario" v={`${f(r.dailyMax)} ${r.unit}/día`} />}
        </dl>
      )
    case 'infusion':
      return (
        <dl>
          <Fila k="Dosis por kg" v={r.formula} />
          <Fila k="Infusión" v={<strong>{rango(r.rateMin, r.rateMax, `${r.unit}/${r.timeUnit}`)}</strong>} />
          {m.maxRate && <Fila k="Tope" v={`${f(m.maxRate)} ${r.unit}/${r.timeUnit}`} />}
          <Fila k="mL/h" v="Depende de la dilución institucional: calcular con la preparación local." />
        </dl>
      )
    case 'ageTier':
    case 'weightTier':
    case 'fixed':
      return (
        <dl>
          <Fila k="Dosis" v={<strong>{r.doseText}</strong>} />
        </dl>
      )
    case 'neonatalTier':
    case 'neonatalWeightTier':
      return (
        <dl>
          <Fila k="Dosis por kg" v={r.formula} />
          {r.doseMin !== null && r.doseMin !== undefined && (
            <Fila k="Dosis" v={<strong>{rango(r.doseMin, r.doseMax, r.unit)}</strong>} />
          )}
          <Fila k="Intervalo" v={r.frequencyText} />
        </dl>
      )
    default:
      return null
  }
}

function recortada(r: any): boolean {
  return Boolean(
    r.cappedBySingleMax ||
    r.cappedByDailyMax ||
    r.cappedByMaxRate ||
    r.capped ||
    r.cappedDayOne ||
    r.cappedMaintenance,
  )
}

export function TarjetaDosis({ med, entrada }: { med: MedPed; entrada: EntradaTarjeta }) {
  const { faltan, resultado, seguridad } = dosisPediatrica(med, entrada)
  const rev = revisionDe(med.id)
  return (
    <article className="tarjeta-dosis">
      <header>
        <h3>{med.name}</h3>
        {entrada.pesoEstimado && <span className="badge badge-amarillo">ESTIMADO</span>}
      </header>
      {med.indication && <p className="indicacion">{med.indication}</p>}
      <p className={`seguridad seg-${seguridad.level}`} data-testid="seguridad">
        {seguridad.level === 'contraindicated' ? '⛔ ' : seguridad.level === 'caution' ? '⚠ ' : ''}
        {seguridad.text}
      </p>
      {faltan.length > 0 ? (
        <p className="pendiente">Ingrese {faltan.map((x) => NOMBRE_FALTANTE[x]).join(', ')} para calcular.</p>
      ) : (
        resultado &&
        (esRangoDiario(med) ? (
          <DetalleDiario med={med} pesoKg={entrada.pesoKg as number} />
        ) : (
          <>
            {recortada(resultado) && (
              <p className="tope" role="alert">
                ⛔ Dosis limitada por el tope máximo.
              </p>
            )}
            <Detalle med={med} r={resultado} />
          </>
        ))
      )}
      {med.frequencyText && <p className="frecuencia">{med.frequencyText}</p>}
      {med.generalWarning && <p className="advertencia-med">{med.generalWarning}</p>}
      <Fuentes fuentes={fuentesDe(med)} revisado={rev.revisado} />
    </article>
  )
}
