import type { Calculadora } from './tipos'
import { num, op, resultado } from './_util'
import { formatear } from '../lib/numero'

const calc: Calculadora = {
  id: 'deficit-agua',
  nombre: 'Déficit de agua libre (hipernatremia)',
  categoria: 'general',
  tags: ['hipernatremia', 'deficit de agua libre', 'sodio', 'deshidratacion'],
  poblacion: 'Adultos y niños con hipernatremia',
  fuentes: [{ cita: 'Adrogué HJ, Madias NE. Hypernatremia. N Engl J Med 2000;342:1493-1499', año: 2000 }],
  revisado: false,
  nota: 'Estimación del déficit actual: no incluye las pérdidas en curso. La velocidad de corrección la define el médico.',
  campos: [
    num('peso', 'Peso', 'kg', 1, 300, { desdeContexto: 'pesoKg' }),
    num('na', 'Sodio', 'mEq/L', 145, 200),
    op('fraccion', 'Agua corporal total (fracción del peso)', [
      ['0.6', 'Niño u hombre adulto (0,6)', 0],
      ['0.5', 'Mujer adulta u hombre mayor (0,5)', 0],
      ['0.45', 'Mujer mayor (0,45)', 0],
    ]),
  ],
  calcular(v) {
    const act = Number(v.peso) * Number(v.fraccion)
    const deficit = act * (Number(v.na) / 140 - 1)
    const l = Math.round(deficit * 10) / 10
    return resultado(
      'Déficit de agua libre',
      l,
      `${formatear(l, 1)} L`,
      'info',
      'déficit = ACT × (Na/140 − 1)',
      `Agua corporal total estimada: ${formatear(act, 1)} L.`,
      'Agregar las pérdidas en curso; controlar el sodio de forma seriada.',
    )
  },
}
export default calc
