import { redondear } from '../lib/numero'

export type Edad = { valor: number; unidad: 'años' | 'meses' | 'días' }
export type Paciente = {
  edad: Edad | null
  pesoKg: number | null
  pesoEstimado: boolean
  sexo: 'F' | 'M' | null
  embarazo: { estado: 'no' | 'si' | 'desconocido'; semanas: number | null }
  /** Solo si la paciente está amamantando (alertas de lactancia). */
  lactancia: boolean
  alergias: string
  /** Creatinina plasmática en mg/dL, para el ajuste renal de adultos. */
  creatininaMgDl: number | null
  guardadoEn: number
}

export const PACIENTE_VACIO: Paciente = {
  edad: null,
  pesoKg: null,
  pesoEstimado: false,
  sexo: null,
  embarazo: { estado: 'desconocido', semanas: null },
  lactancia: false,
  alergias: '',
  creatininaMgDl: null,
  guardadoEn: 0,
}

const DIAS_POR_MES = 30.4375

export function edadEnMeses(e: Edad | null): number | null {
  if (!e) return null
  if (e.unidad === 'años') return e.valor * 12
  if (e.unidad === 'días') return e.valor / DIAS_POR_MES
  return e.valor
}

export function edadEnAños(e: Edad | null): number | null {
  const m = edadEnMeses(e)
  return m === null ? null : m / 12
}

/**
 * Peso estimado por edad (Advanced Paediatric Life Support, ALSG, 6.ª ed. 2016).
 * 0–12 meses: 0,5×meses+4 · 1–5 años: 2×años+8 · 6–12 años: 3×años+7 · >12 años: null.
 */
export function pesoAPLS(edadMeses: number): number | null {
  if (edadMeses < 0) return null
  if (edadMeses <= 12) return redondear(0.5 * edadMeses + 4)
  const años = edadMeses / 12
  if (años < 6) return redondear(2 * años + 8)
  if (años <= 12) return redondear(3 * años + 7)
  return null
}

/** Advertencias heurísticas de la app (no son un dato clínico con fuente). */
export function advertenciasPeso(pesoKg: number, edadMeses: number | null): string[] {
  const avisos: string[] = []
  if (pesoKg > 150 || (edadMeses !== null && edadMeses < 12 && pesoKg > 25)) {
    avisos.push('¿Ingresó el peso en gramos? Use kilogramos.')
  }
  const estimado = edadMeses === null ? null : pesoAPLS(edadMeses)
  if (estimado !== null && (pesoKg < 0.5 * estimado || pesoKg > 2 * estimado)) {
    avisos.push('Peso improbable para la edad: verifique.')
  }
  return avisos
}

export function pesoValido(pesoKg: number): boolean {
  return pesoKg > 0 && pesoKg <= 350
}

export function antiguedadHoras(p: Paciente, ahora: number): number {
  return Math.floor((ahora - p.guardadoEn) / 3_600_000)
}

export function pacienteVacio(p: Paciente): boolean {
  return p.guardadoEn === 0
}
