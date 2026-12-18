import { evaluar } from './evaluar'
import type { Calculadora, CalcResultado, Valores } from './tipos'

/** Evalúa y exige estado ok; devuelve el resultado. */
export function ok(calc: Calculadora, v: Valores): CalcResultado {
  const r = evaluar(calc, v)
  if (r.estado !== 'ok') throw new Error(`${calc.id}: ${JSON.stringify(r)}`)
  return r.resultado
}
