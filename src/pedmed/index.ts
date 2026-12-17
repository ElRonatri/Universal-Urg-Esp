import { MEDICATIONS, CATEGORIES } from '@pedmed/data/medications.js'
import { computeDose, getAgeSafety } from '@pedmed/utils/doseCalculator.js'
import type { MedPed } from './schema'
import type { Fuente } from '../lib/fuente'
import revision from '../data/revision-pedmed.json'

export type { MedPed }
export type DatoFaltante = 'peso' | 'edad' | 'eg' | 'diasPostnatales'
export type ResultadoPedMed = ReturnType<typeof computeDose>
export type SeguridadEdad = { level: 'unknown' | 'ok' | 'caution' | 'contraindicated'; text: string }
export type EntradaDosis = {
  pesoKg: number | null
  edadMeses: number | null
  egSemanas?: number | null
  diasPostnatales?: number | null
}

const MEDS = MEDICATIONS as MedPed[]

export function medicamentos(): MedPed[] {
  return MEDS
}

export function categoriasPedMed(): string[] {
  return CATEGORIES as string[]
}

export function revisionDe(id: string): { año: number | null; revisado: boolean } {
  const r = (revision as Record<string, { año: number | null; revisado: boolean }>)[id]
  return r ?? { año: null, revisado: false }
}

export function fuentesDe(med: MedPed): Fuente[] {
  const fuentes = Array.isArray(med.source) ? med.source : [med.source]
  const { año } = revisionDe(med.id)
  return fuentes.map((s) => ({ cita: s.label, año, ...(s.url ? { url: s.url } : {}) }))
}

const vacio = (v: number | null | undefined) => v === null || v === undefined || Number.isNaN(v)

function datosFaltantes(med: MedPed, e: EntradaDosis): DatoFaltante[] {
  const faltan: DatoFaltante[] = []
  const sinPeso = vacio(e.pesoKg) || (e.pesoKg as number) <= 0
  switch (med.doseType) {
    case 'fixed':
      break
    case 'ageTier':
      if (vacio(e.edadMeses)) faltan.push('edad')
      break
    case 'neonatalTier':
      if (sinPeso) faltan.push('peso')
      if (vacio(e.egSemanas)) faltan.push('eg')
      if (vacio(e.diasPostnatales)) faltan.push('diasPostnatales')
      break
    case 'neonatalWeightTier':
      if (sinPeso) faltan.push('peso')
      if (vacio(e.diasPostnatales)) faltan.push('diasPostnatales')
      break
    default:
      if (sinPeso) faltan.push('peso')
  }
  return faltan
}

export function dosisPediatrica(
  med: MedPed,
  e: EntradaDosis,
): { faltan: DatoFaltante[]; resultado: ResultadoPedMed | null; seguridad: SeguridadEdad } {
  const faltan = datosFaltantes(med, e)
  const seguridad = getAgeSafety(med, e.edadMeses) as SeguridadEdad
  const resultado = faltan.length
    ? null
    : computeDose(med, e.pesoKg, e.edadMeses, e.egSemanas ?? null, e.diasPostnatales ?? null)
  return { faltan, resultado, seguridad }
}

/**
 * weightDose cuyo único tope es diario absoluto (maxDailyMax) y sin tope diario por kg:
 * en PedMed su rango perKg corresponde a la dosis por DÍA (su frecuencia y advertencias
 * lo describen en mg/kg/día). Se presentan como dosis diaria; ver CLAUDE.md.
 */
export function esRangoDiario(med: MedPed): boolean {
  const m = med as any
  return med.doseType === 'weightDose' && Boolean(m.maxDailyMax) && !m.maxDailyPerKg
}

export type DosisDiaria = { min: number; max: number; tope: number; unidad: string; recortada: boolean }

export function dosisDiaria(med: MedPed, pesoKg: number): DosisDiaria {
  const m = med as any
  const rawMin = pesoKg * m.perKgMin
  const rawMax = pesoKg * m.perKgMax
  return {
    min: Math.round(Math.min(rawMin, m.maxDailyMax) * 100) / 100,
    max: Math.round(Math.min(rawMax, m.maxDailyMax) * 100) / 100,
    tope: m.maxDailyMax,
    unidad: m.unit,
    recortada: rawMax > m.maxDailyMax,
  }
}
