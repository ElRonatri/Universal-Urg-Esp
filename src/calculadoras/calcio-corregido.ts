import type { Calculadora } from './tipos'
import { num, resultado } from './_util'
import { formatear } from '../lib/numero'

const calc: Calculadora = {
  id: 'calcio-corregido',
  nombre: 'Calcio corregido por albúmina',
  categoria: 'general',
  tags: ['calcio', 'hipocalcemia', 'hipercalcemia', 'albumina'],
  poblacion: 'Adultos',
  fuentes: [
    {
      cita: 'Payne RB, Little AJ, Williams RB, Milner JR. Interpretation of serum calcium in patients with abnormal serum proteins. Br Med J 1973;4:643-646',
      año: 1973,
    },
  ],
  revisado: false,
  nota: 'Aproximación: ante duda (acidosis, enfermedad grave, insuficiencia renal) medir calcio iónico.',
  campos: [num('ca', 'Calcio total', 'mg/dL', 2, 20), num('alb', 'Albúmina', 'g/dL', 0.5, 6)],
  calcular(v) {
    const c = Number(v.ca) + 0.8 * (4 - Number(v.alb))
    const r = Math.round(c * 10) / 10
    return resultado(
      'Calcio corregido',
      r,
      `${formatear(r, 1)} mg/dL`,
      'info',
      'Ca + 0,8 × (4 − albúmina)',
      'Corrige 0,8 mg/dL por cada 1 g/dL de albúmina bajo 4 g/dL.',
      'Si el resultado cambia la conducta, confirmar con calcio iónico.',
    )
  },
}
export default calc
