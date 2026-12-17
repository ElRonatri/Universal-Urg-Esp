import { dosisDiaria, dosisPediatrica, esRangoDiario, medicamentos } from '../pedmed'
import { edadEnMeses, type Paciente } from '../paciente/modelo'
import { formatear, formatearRango } from '../lib/numero'

const UNIDAD_EDAD = { años: ['año', 'años'], meses: ['mes', 'meses'], días: ['día', 'días'] } as const

function textoEdad(p: Paciente): string {
  if (!p.edad) return '[falta edad]'
  const [sing, plur] = UNIDAD_EDAD[p.edad.unidad]
  return `${formatear(p.edad.valor)} ${p.edad.valor === 1 ? sing : plur}`
}

function fechaCL(d: Date): string {
  const dd = String(d.getDate()).padStart(2, '0')
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  return `${dd}-${mm}-${d.getFullYear()}`
}

const FRECUENCIA = '[completar frecuencia]'

/**
 * Dosis de un fármaco de PedMed en texto para la hoja de alta.
 * Respeta la seguridad por edad de PedMed y deja la frecuencia como marcador para que el médico la complete.
 */
export function textoDosis(id: string, p: Paciente): string {
  const med = medicamentos().find((m) => m.id === id)
  if (!med) return `[fármaco desconocido: ${id}]`
  const { faltan, resultado, seguridad } = dosisPediatrica(med, {
    pesoKg: p.pesoKg,
    edadMeses: edadEnMeses(p.edad),
  })
  if (seguridad.level === 'contraindicated') return `[contraindicado: ${id}: ${seguridad.text}]`
  const precaucion = seguridad.level === 'caution' ? ` [precaución: ${seguridad.text}]` : ''
  const estimado = p.pesoEstimado ? ' (peso estimado)' : ''
  if (faltan.includes('peso')) return `[falta peso para ${id}]`
  if (faltan.includes('edad')) return `[falta edad para ${id}]`
  if (faltan.length || !resultado) return `[faltan datos neonatales para ${id}]`
  if (esRangoDiario(med)) {
    const d = dosisDiaria(med, p.pesoKg as number)
    return `${formatearRango(d.min, d.max, `${d.unidad} al día`)}${estimado}, dividido ${FRECUENCIA}${precaucion}`
  }
  const r = resultado as any
  const m = med as any
  const maximo = (n: number | null | undefined, u: string) =>
    typeof n === 'number' ? `; máximo ${formatear(n)} ${u} al día` : ''
  switch (r.kind) {
    case 'standard': {
      const ml =
        r.volumeMinMl !== null
          ? ` (${formatearRango(r.volumeMinMl, r.volumeMaxMl, 'mL')} de ${m.concentrationLabel})`
          : ''
      return `${formatearRango(r.singleMin, r.singleMax, 'mg')} por toma${ml}${estimado}, ${FRECUENCIA}${maximo(r.dailyMax, 'mg')}${precaucion}`
    }
    case 'azithromycin':
      return `día 1: ${formatear(r.dayOne)} mg; días siguientes: ${formatear(r.maintenance)} mg al día${estimado}${precaucion}`
    case 'weightDose':
      return `${formatearRango(r.singleMin, r.singleMax, r.unit)} por toma${estimado}, ${FRECUENCIA}${maximo(r.dailyMax, r.unit)}${precaucion}`
    case 'infusion':
      return `${formatearRango(r.rateMin, r.rateMax, `${r.unit}/${r.timeUnit}`)}${estimado}${precaucion}`
    case 'neonatalTier':
    case 'neonatalWeightTier':
      return `${formatearRango(r.doseMin, r.doseMax, r.unit)} ${r.frequencyText}${estimado}${precaucion}`
    default:
      return `${r.doseText ?? `[revisar dosis de ${id}]`}${precaucion}`
  }
}

/** Reemplaza {peso}, {edad}, {fecha} y {dosis:id}. Las variables desconocidas quedan tal cual. */
export function rellenar(texto: string, p: Paciente, hoy: Date = new Date()): string {
  return texto.replace(/\{(peso|edad|fecha|dosis:([a-z0-9-]+))\}/gi, (_, nombre: string, id?: string) => {
    const n = nombre.toLowerCase()
    if (n === 'peso') return p.pesoKg !== null ? `${formatear(p.pesoKg)} kg` : '[falta peso]'
    if (n === 'edad') return textoEdad(p)
    if (n === 'fecha') return fechaCL(hoy)
    return textoDosis(id!.toLowerCase(), p)
  })
}

export const AYUDA_VARIABLES = '{peso}, {edad}, {fecha}, {dosis:id-pedmed} (por ejemplo {dosis:paracetamol})'
