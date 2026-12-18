import type { Calculadora } from './tipos'
import { num, resultado } from './_util'
import { formatear } from '../lib/numero'

const calc: Calculadora = {
  id: 'na-corregido',
  nombre: 'Sodio corregido por glicemia',
  categoria: 'general',
  tags: ['sodio', 'hiponatremia', 'hiperglicemia', 'cetoacidosis', 'pseudohiponatremia'],
  poblacion: 'Adultos y niños con hiperglicemia',
  fuentes: [
    {
      cita: 'Katz MA. Hyperglycemia-induced hyponatremia: calculation of expected serum sodium depression. N Engl J Med 1973;289:843-844',
      año: 1973,
    },
    {
      cita: 'Hillier TA, Abbott RD, Barrett EJ. Hyponatremia: evaluating the correction factor for hyperglycemia. Am J Med 1999;106:399-403',
      año: 1999,
    },
  ],
  revisado: false,
  campos: [num('na', 'Sodio medido', 'mEq/L', 90, 200), num('glu', 'Glicemia', 'mg/dL', 10, 3000)],
  calcular(v) {
    const exceso = Math.max(0, Number(v.glu) - 100) / 100
    const katz = Number(v.na) + 1.6 * exceso
    const hillier = Number(v.na) + 2.4 * exceso
    const t = `${formatear(katz, 1)} mEq/L (Katz) · ${formatear(hillier, 1)} mEq/L (Hillier)`
    return resultado(
      'Na corregido',
      Math.round(hillier * 10) / 10,
      t,
      'info',
      'sodio corregido',
      'Por cada 100 mg/dL de glicemia sobre 100: + 1,6 mEq/L (Katz) o + 2,4 mEq/L (Hillier).',
      '',
      `Na corregido por glicemia: ${t}`,
    )
  },
}
export default calc
