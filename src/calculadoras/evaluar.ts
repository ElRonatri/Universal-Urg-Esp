import type { Calculadora, Evaluacion, Valores } from './tipos'
import { edadEnAños, edadEnMeses, type Paciente } from '../paciente/modelo'
import { formatear } from '../lib/numero'

const vacio = (v: unknown) => v === null || v === undefined || v === ''

export function evaluar(calc: Calculadora, v: Valores): Evaluacion {
  const faltan: string[] = []
  const errores: Record<string, string> = {}
  for (const c of calc.campos) {
    const x = v[c.id]
    if (c.tipo === 'booleano') continue
    if (vacio(x)) {
      faltan.push(c.id)
      continue
    }
    if (c.tipo === 'numero') {
      if (typeof x !== 'number' || Number.isNaN(x)) errores[c.id] = 'Número inválido'
      else if (x < c.min || x > c.max)
        errores[c.id] = `Fuera de rango (${formatear(c.min)}–${formatear(c.max)} ${c.unidad})`
    }
    if (c.tipo === 'opciones' && !c.opciones.some((o) => o.valor === x)) errores[c.id] = 'Opción inválida'
  }
  if (Object.keys(errores).length) return { estado: 'invalido', errores }
  if (faltan.length) return { estado: 'incompleto', faltan }
  const normalizados: Valores = { ...v }
  for (const c of calc.campos) if (c.tipo === 'booleano') normalizados[c.id] = v[c.id] === true
  return { estado: 'ok', resultado: calc.calcular(normalizados) }
}

/** Suma los puntos de las opciones elegidas y de los booleanos marcados. */
export function sumaPuntos(calc: Calculadora, v: Valores): number {
  let total = 0
  for (const c of calc.campos) {
    if (c.tipo === 'opciones') total += c.opciones.find((o) => o.valor === v[c.id])?.puntos ?? 0
    if (c.tipo === 'booleano' && v[c.id] === true) total += c.puntos ?? 0
  }
  return total
}

export function prellenar(calc: Calculadora, p: Paciente): Valores {
  const v: Valores = {}
  for (const c of calc.campos) {
    if (c.tipo === 'numero' && c.desdeContexto) {
      const x =
        c.desdeContexto === 'pesoKg'
          ? p.pesoKg
          : c.desdeContexto === 'edadAños'
            ? edadEnAños(p.edad)
            : edadEnMeses(p.edad)
      if (x !== null) v[c.id] = Math.round(x * 100) / 100
    }
    if (c.tipo === 'sexo' && p.sexo) v[c.id] = p.sexo
  }
  return v
}
