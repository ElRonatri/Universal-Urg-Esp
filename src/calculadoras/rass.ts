import type { Calculadora } from './tipos'
import { op, resultado } from './_util'

const NIVELES: [string, string][] = [
  ['4', '+4 Combativo: violento, peligro inmediato para el personal'],
  ['3', '+3 Muy agitado: se tira o retira tubos o catéteres; agresivo'],
  ['2', '+2 Agitado: movimientos sin propósito frecuentes, lucha con el ventilador'],
  ['1', '+1 Inquieto: ansioso, sin movimientos agresivos'],
  ['0', '0 Alerta y tranquilo'],
  ['-1', '−1 Somnoliento: despertar sostenido (> 10 s) a la voz, con contacto visual'],
  ['-2', '−2 Sedación leve: despierta brevemente (< 10 s) a la voz, con contacto visual'],
  ['-3', '−3 Sedación moderada: movimiento o apertura ocular a la voz, sin contacto visual'],
  ['-4', '−4 Sedación profunda: sin respuesta a la voz; movimiento a la estimulación física'],
  ['-5', '−5 No despertable: sin respuesta a la voz ni a la estimulación física'],
]

const calc: Calculadora = {
  id: 'rass',
  nombre: 'RASS (agitación y sedación)',
  categoria: 'adulto',
  tags: ['rass', 'sedacion', 'agitacion', 'richmond', 'delirium'],
  poblacion: 'Adultos',
  fuentes: [
    {
      cita: 'Sessler CN et al. The Richmond Agitation-Sedation Scale: validity and reliability in adult intensive care unit patients. Am J Respir Crit Care Med 2002;166:1338-1344',
      año: 2002,
    },
  ],
  revisado: false,
  campos: [
    op(
      'nivel',
      'Nivel observado',
      NIVELES.map(([v, t]) => [v, t, Number(v)]),
    ),
  ],
  calcular(v) {
    const n = Number(v.nivel)
    const t = NIVELES.find(([x]) => Number(x) === n)![1]
    const s = n > 0 ? `+${n}` : n < 0 ? `−${-n}` : '0'
    return resultado(
      'RASS',
      n,
      `RASS ${s}`,
      n === 0 ? 'bajo' : Math.abs(n) >= 3 ? 'alto' : 'intermedio',
      t,
      '',
      '',
      `RASS ${s}: ${t.replace(/^[+−]?\d /, '')}`,
    )
  },
}
export default calc
