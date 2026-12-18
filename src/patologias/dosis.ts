import { computeDose } from '@pedmed/utils/doseCalculator.js'
import { dosisPediatrica, medicamentos, type DatoFaltante, type MedPed, type SeguridadEdad } from '../pedmed'
import { edadEnAños, edadEnMeses, pesoValido, type Paciente } from '../paciente/modelo'
import { formatear } from '../lib/numero'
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
      /** 'indicación', 'PedMed' o 'indicación y PedMed' (cada tope viene de la indicación si lo declara). */
      origenTope: string
      /** Topes generales de PedMed que la indicación reemplaza (para mostrarlos). */
      topesPedMedReemplazados: string[]
      recortada: boolean
      ml: Rango | null
      mlPractico: Rango | null
      mgPorMl: number | null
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

/** Redondeo de una dosis en mg: 2 decimales desde 1 mg; 2 cifras significativas bajo 1 mg (no llega a 0). */
export function redondearDosis(n: number): number {
  if (!(n > 0)) return 0
  return n >= 1 ? r2(n) : Number(n.toPrecision(2))
}

/** Banda de edad del esquema en texto, o null si no tiene. */
export function bandaEdad(item: ItemEsquema): string | null {
  const t = (m: number) => (m % 12 === 0 ? `${m / 12} ${m === 12 ? 'año' : 'años'}` : `${m} meses`)
  const { edadMinMeses: a, edadMaxMeses: b } = item
  if (a !== undefined && b !== undefined) return `desde ${t(a)} y menos de ${t(b)}`
  if (a !== undefined) return `desde ${t(a)}`
  if (b !== undefined) return `menos de ${t(b)}`
  return null
}

function fueraDeEdad(item: ItemEsquema, edadMeses: number): string | null {
  const banda = bandaEdad(item)
  if (item.edadMinMeses !== undefined && edadMeses < item.edadMinMeses) return `Esquema para ${banda}.`
  if (item.edadMaxMeses !== undefined && edadMeses >= item.edadMaxMeses) return `Esquema para ${banda}.`
  return null
}

/**
 * Dosis por peso de un ítem pediátrico. Usa getAgeSafety de PedMed y computeDose sobre una copia derivada del
 * fármaco (para sus banderas de tope); los mg se recalculan sin el redondeo a 0,1 de PedMed para no perder
 * precisión en dosis pequeñas (p. ej. adrenalina).
 */
export function dosisPeso(item: ItemEsquema, p: Paciente, presentacion: Presentacion | null): ResultadoPeso {
  if (item.dosis.tipo !== 'peso') throw new Error(`${item.id}: no es una dosis por peso`)
  const { pedmedId, indicacion } = item.dosis
  const med = buscarMed(pedmedId)
  const m = med as any
  const edadMeses = edadEnMeses(p.edad)
  const base = dosisPediatrica(med, { pesoKg: p.pesoKg, edadMeses })
  const seguridad = base.seguridad

  const conEdad = item.edadMinMeses !== undefined || item.edadMaxMeses !== undefined
  if (edadMeses === null && conEdad) return { estado: 'faltan', faltan: ['edad'], seguridad }
  const fuera = edadMeses === null ? null : fueraDeEdad(item, edadMeses)
  if (fuera) return { estado: 'fuera-edad', texto: fuera, seguridad }

  const peso = p.pesoKg
  if (peso === null || !pesoValido(peso)) return { estado: 'faltan', faltan: ['peso'], seguridad }

  let derivado: any
  let origenTope: string
  let tomasDia: number | null
  const reemplazados: string[] = []
  if (indicacion) {
    tomasDia = indicacion.tomasDia
    const div = indicacion.base === 'dia' ? (tomasDia as number) : 1
    const topeDosisPed: number | null = m.maxSingleDoseMg ?? m.maxSingle ?? null
    const topeDiaPed: number | null = m.maxDailyMg ?? m.maxDailyMax ?? null
    // Tope por campo: el de la indicación si lo declara; si no, el de PedMed.
    const topeDosis = indicacion.topeDosisMg ?? topeDosisPed
    const topeDia = indicacion.topeDiaMg ?? topeDiaPed
    const unidadPed = m.unit && m.unit !== 'mg' ? m.unit : 'mg'
    if (
      indicacion.topeDosisMg !== undefined &&
      topeDosisPed !== null &&
      topeDosisPed !== indicacion.topeDosisMg
    )
      reemplazados.push(`${formatear(topeDosisPed)} ${unidadPed} por toma`)
    if (indicacion.topeDiaMg !== undefined && topeDiaPed !== null && topeDiaPed !== indicacion.topeDiaMg)
      reemplazados.push(`${formatear(topeDiaPed)} ${unidadPed} al día`)
    const deInd = [indicacion.topeDosisMg !== undefined, indicacion.topeDiaMg !== undefined]
    origenTope = deInd.every(Boolean) ? 'indicación' : deInd.some(Boolean) ? 'indicación y PedMed' : 'PedMed'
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
      maxSingleDoseMg: topeDosis,
      maxDailyMgPerKg: mgKgDiaMax ?? indicacion.mgKgMax,
      maxDailyMg: topeDia,
      concentrationMgPerMl: null,
    }
  } else {
    if (med.doseType !== 'standard') return { estado: 'texto', texto: textoDosis(pedmedId, p), seguridad }
    origenTope = 'PedMed'
    tomasDia = null
    derivado = { ...med, concentrationMgPerMl: null }
  }

  // computeDose de PedMed: solo para sus banderas de tope (redondea a 0,1 mg).
  const r = computeDose(derivado, peso, edadMeses, null, null) as any
  const topeDiaAbs: number | null = derivado.maxDailyMg ?? null
  let topeDosis: number | null = derivado.maxSingleDoseMg ?? null
  if (tomasDia !== null && topeDiaAbs !== null) {
    const porToma = topeDiaAbs / tomasDia
    if (topeDosis === null || porToma < topeDosis) topeDosis = r2(porToma)
  }
  const rawMin = peso * derivado.mgPerKgMin
  const rawMax = peso * derivado.mgPerKgMax
  const min = redondearDosis(topeDosis !== null ? Math.min(rawMin, topeDosis) : rawMin)
  const max = redondearDosis(topeDosis !== null ? Math.min(rawMax, topeDosis) : rawMax)
  const recortada =
    (topeDosis !== null && rawMax > topeDosis + 1e-9) ||
    Boolean(r.cappedBySingleMax) ||
    (tomasDia !== null && Boolean(r.cappedByDailyMax))

  const mgPorMl: number | null = presentacion?.mgPorMl ?? m.concentrationMgPerMl ?? null
  const concentracion = presentacion
    ? `${presentacion.texto} (${presentacion.forma})`
    : mgPorMl
      ? `${m.concentrationLabel} (PedMed)`
      : null
  const ml = mgPorMl ? { min: redondearDosis(min / mgPorMl), max: redondearDosis(max / mgPorMl) } : null
  let mlPractico: Rango | null = null
  if (ml && mgPorMl) {
    // el redondeo nunca supera la dosis máxima del rango (que ya respeta los topes)
    const a = redondeoPractico(ml.min, mgPorMl, max)
    const b = redondeoPractico(ml.max, mgPorMl, max)
    if (a !== null && b !== null) mlPractico = { min: a, max: b }
  }
  return {
    estado: 'ok',
    seguridad,
    unidad: 'mg',
    mgKgDosis: { min: r2(derivado.mgPerKgMin), max: r2(derivado.mgPerKgMax) },
    dosis: { min, max },
    tomasDia,
    dia:
      tomasDia !== null ? { min: redondearDosis(min * tomasDia), max: redondearDosis(max * tomasDia) } : null,
    topeDosis,
    topeDia: topeDiaAbs,
    origenTope,
    topesPedMedReemplazados: reemplazados,
    recortada,
    ml,
    mlPractico,
    mgPorMl,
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
