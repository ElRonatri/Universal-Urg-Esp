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

/** Dosis de un fármaco de PedMed en texto para la hoja de alta. */
export function textoDosis(id: string, p: Paciente): string {
  const med = medicamentos().find((m) => m.id === id)
  if (!med) return `[fármaco desconocido: ${id}]`
  const sufijo = p.pesoEstimado ? ' (peso estimado)' : ''
  const { faltan, resultado } = dosisPediatrica(med, { pesoKg: p.pesoKg, edadMeses: edadEnMeses(p.edad) })
  if (faltan.includes('peso')) return `[falta peso para ${id}]`
  if (faltan.includes('edad')) return `[falta edad para ${id}]`
  if (faltan.length || !resultado) return `[faltan datos neonatales para ${id}]`
  if (esRangoDiario(med)) {
    const d = dosisDiaria(med, p.pesoKg as number)
    return `${formatearRango(d.min, d.max, `${d.unidad}/día`)} (dividir según indicación)${sufijo}`
  }
  const r = resultado as any
  const m = med as any
  switch (r.kind) {
    case 'standard': {
      const ml =
        r.volumeMinMl !== null
          ? ` (${formatearRango(r.volumeMinMl, r.volumeMaxMl, 'mL')} de ${m.concentrationLabel})`
          : ''
      return `${formatearRango(r.singleMin, r.singleMax, 'mg')} por toma${ml}${sufijo}`
    }
    case 'azithromycin':
      return `día 1: ${formatear(r.dayOne)} mg; días siguientes: ${formatear(r.maintenance)} mg al día${sufijo}`
    case 'weightDose':
      return `${formatearRango(r.singleMin, r.singleMax, r.unit)} por toma${sufijo}`
    case 'infusion':
      return `${formatearRango(r.rateMin, r.rateMax, `${r.unit}/${r.timeUnit}`)}${sufijo}`
    case 'neonatalTier':
    case 'neonatalWeightTier':
      return `${formatearRango(r.doseMin, r.doseMax, r.unit)} ${r.frequencyText}${sufijo}`
    default:
      return r.doseText ?? `[revisar dosis de ${id}]`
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
