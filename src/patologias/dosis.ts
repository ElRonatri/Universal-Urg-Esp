import { computeDose } from '@pedmed/utils/doseCalculator.js'
import { dosisPediatrica, medicamentos, type DatoFaltante, type MedPed, type SeguridadEdad } from '../pedmed'
import { edadEnAños, edadEnMeses, type Paciente } from '../paciente/modelo'
import { textoDosis } from '../plantillas/variables'
import cockcroftGault from '../calculadoras/cockcroft-gault'
import type { ItemEsquema, Presentacion, TramoRenal } from './esquema'

export type Rango = { min: number; max: number }

export type ResultadoPeso =
  | { estado: 'faltan'; faltan: DatoFaltante[]; seguridad: SeguridadEdad }
  | { estado: 'fuera-edad'; texto: string; seguridad: SeguridadEdad }
  | { estado: 'texto'; texto: string; seguridad: SeguridadEdad }
  | {
      estado: 'ok'
      seguridad: SeguridadEdad
      unidad: string
      mgKgDosis: Rango
      dosis: Rango
      tomasDia: number | null
      dia: Rango | null
      topeDosis: number | null
      topeDia: number | null
      origenTope: 'indicación' | 'PedMed'
      recortada: boolean
      ml: Rango | null
      mlPractico: Rango | null
      /** Texto de la concentración usada para los mL. */
      concentracion: string | null
    }

const r2 = (n: number) => Math.round(n * 100) / 100

/**
 * Redondeo práctico de un volumen (convención de la app, no dato clínico):
 * < 1 mL a 0,01 · 1–5 mL a 0,1 · 5–10 mL a 0,5 · ≥ 10 mL a 1 mL.
 * Si el redondeo supera el tope, redondea hacia abajo; si cambia la dosis más de un 10 %, devuelve null.
 */
export function redondeoPractico(ml: number, mgPorMl: number, topeMg: number | null): number | null {
  if (!(ml > 0)) return null
  const paso = ml < 1 ? 0.01 : ml < 5 ? 0.1 : ml < 10 ? 0.5 : 1
  let v = Math.round(ml / paso) * paso
  if (topeMg !== null && v * mgPorMl > topeMg + 1e-9) v = Math.floor(ml / paso) * paso
  v = r2(v)
  if (v <= 0 || Math.abs(v - ml) / ml > 0.1) return null
  return v
}

function buscarMed(id: string): MedPed {
  const med = medicamentos().find((m) => m.id === id)
  if (!med) throw new Error(`Fármaco PedMed desconocido: ${id}`)
  return med
}

function fueraDeEdad(item: ItemEsquema, edadMeses: number | null): string | null {
  if (edadMeses === null) return null
  if (item.edadMinMeses !== undefined && edadMeses < item.edadMinMeses)
    return `Esquema indicado desde los ${item.edadMinMeses} meses.`
  if (item.edadMaxMeses !== undefined && edadMeses >= item.edadMaxMeses)
    return `Esquema indicado hasta antes de los ${item.edadMaxMeses} meses.`
  return null
}

/** Dosis por peso de un ítem pediátrico, calculada con computeDose/getAgeSafety de PedMed. */
export function dosisPeso(item: ItemEsquema, p: Paciente, presentacion: Presentacion | null): ResultadoPeso {
  if (item.dosis.tipo !== 'peso') throw new Error(`${item.id}: no es una dosis por peso`)
  const { pedmedId, indicacion } = item.dosis
  const med = buscarMed(pedmedId)
  const m = med as any
  const edadMeses = edadEnMeses(p.edad)
  const base = dosisPediatrica(med, { pesoKg: p.pesoKg, edadMeses })
  const seguridad = base.seguridad

  const fuera = fueraDeEdad(item, edadMeses)
  if (fuera) return { estado: 'fuera-edad', texto: fuera, seguridad }

  const peso = p.pesoKg
  if (peso === null || !(peso > 0)) return { estado: 'faltan', faltan: ['peso'], seguridad }

  let derivado: any
  let origenTope: 'indicación' | 'PedMed'
  let tomasDia: number | null
  if (indicacion) {
    tomasDia = indicacion.tomasDia
    const div = indicacion.base === 'dia' ? (tomasDia as number) : 1
    const conTopes = indicacion.topeDosisMg !== undefined || indicacion.topeDiaMg !== undefined
    origenTope = conTopes ? 'indicación' : 'PedMed'
    const topeDosisPed = m.maxSingleDoseMg ?? m.maxSingle ?? null
    const topeDiaPed = m.maxDailyMg ?? m.maxDailyMax ?? null
    const mgKgDiaMax =
      indicacion.base === 'dia'
        ? indicacion.mgKgMax
        : tomasDia !== null
          ? indicacion.mgKgMax * tomasDia
          : null
    derivado = {
      ...med,
      doseType: 'standard',
      mgPerKgMin: indicacion.mgKgMin / div,
      mgPerKgMax: indicacion.mgKgMax / div,
      maxSingleDoseMg: conTopes ? (indicacion.topeDosisMg ?? null) : topeDosisPed,
      maxDailyMgPerKg: mgKgDiaMax ?? indicacion.mgKgMax,
      maxDailyMg: conTopes ? (indicacion.topeDiaMg ?? null) : topeDiaPed,
      concentrationMgPerMl: null,
    }
  } else {
    if (med.doseType !== 'standard') return { estado: 'texto', texto: textoDosis(pedmedId, p), seguridad }
    origenTope = 'PedMed'
    tomasDia = null
    derivado = { ...med, concentrationMgPerMl: null }
  }

  const r = computeDose(derivado, peso, edadMeses, null, null) as any
  let min: number = r.singleMin
  let max: number = r.singleMax
  let recortada = Boolean(r.cappedBySingleMax)
  const topeDiaAbs: number | null = derivado.maxDailyMg ?? null
  let topeDosis: number | null = derivado.maxSingleDoseMg ?? null
  if (tomasDia !== null && topeDiaAbs !== null) {
    const porToma = topeDiaAbs / tomasDia
    if (topeDosis === null || porToma < topeDosis) topeDosis = r2(porToma)
    if (max > porToma) {
      max = r2(porToma)
      recortada = true
    }
    if (min > porToma) min = r2(porToma)
  }
  if (r.cappedByDailyMax && tomasDia !== null) recortada = true

  const mgPorMl: number | null = presentacion?.mgPorMl ?? m.concentrationMgPerMl ?? null
  const concentracion = presentacion
    ? `${presentacion.texto} (${presentacion.forma})`
    : mgPorMl
      ? `${m.concentrationLabel} (PedMed)`
      : null
  const ml = mgPorMl ? { min: r2(min / mgPorMl), max: r2(max / mgPorMl) } : null
  let mlPractico: Rango | null = null
  if (ml && mgPorMl) {
    const a = redondeoPractico(ml.min, mgPorMl, topeDosis)
    const b = redondeoPractico(ml.max, mgPorMl, topeDosis)
    if (a !== null && b !== null) mlPractico = { min: a, max: b }
  }
  return {
    estado: 'ok',
    seguridad,
    unidad: 'mg',
    mgKgDosis: { min: r2(derivado.mgPerKgMin), max: r2(derivado.mgPerKgMax) },
    dosis: { min: r2(min), max: r2(max) },
    tomasDia,
    dia: tomasDia !== null ? { min: r2(min * tomasDia), max: r2(max * tomasDia) } : null,
    topeDosis,
    topeDia: topeDiaAbs,
    origenTope,
    recortada,
    ml,
    mlPractico,
    concentracion,
  }
}

export type EstadoRenal =
  | { estado: 'sin-ajuste' }
  | { estado: 'falta-clcr'; umbral: number }
  | { estado: 'ajuste'; tramo: TramoRenal }

/** Tramo de ajuste renal que corresponde al clearance (mL/min). */
export function tramoRenal(item: ItemEsquema, clcr: number | null): EstadoRenal {
  const tramos = [...(item.ajusteRenal ?? [])].sort((a, b) => a.clcrMenorQue - b.clcrMenorQue)
  if (!tramos.length) return { estado: 'sin-ajuste' }
  if (clcr === null) return { estado: 'falta-clcr', umbral: tramos[tramos.length - 1].clcrMenorQue }
  const t = tramos.find((x) => clcr < x.clcrMenorQue)
  return t ? { estado: 'ajuste', tramo: t } : { estado: 'sin-ajuste' }
}

/** Clearance de creatinina (Cockcroft-Gault) con los datos del paciente; null si es menor de 18 años o faltan datos. */
export function clcrDelPaciente(p: Paciente): number | null {
  const años = edadEnAños(p.edad)
  if (años === null || años < 18 || p.pesoKg === null || p.sexo === null || !p.creatininaMgDl) return null
  return cockcroftGault.calcular({ edad: años, peso: p.pesoKg, cr: p.creatininaMgDl, sexo: p.sexo }).puntaje
}
