import type { Calculadora } from './tipos'
import { num, resultado } from './_util'
import { formatear } from '../lib/numero'

const calc: Calculadora = {
  id: 'superficie-corporal',
  nombre: 'Superficie corporal (Mosteller)',
  categoria: 'general',
  tags: ['superficie corporal', 'sc', 'mosteller', 'm2', 'pediatria'],
  poblacion: 'Adultos y niños',
  fuentes: [
    {
      cita: 'Mosteller RD. Simplified calculation of body-surface area. N Engl J Med 1987;317:1098',
      año: 1987,
    },
  ],
  revisado: false,
  campos: [
    num('peso', 'Peso', 'kg', 0.3, 300, { desdeContexto: 'pesoKg' }),
    num('talla', 'Talla', 'cm', 20, 250),
  ],
  calcular(v) {
    const sc = Math.sqrt((Number(v.peso) * Number(v.talla)) / 3600)
    const r = Math.round(sc * 100) / 100
    return resultado(
      'Superficie corporal',
      r,
      `${formatear(r, 2)} m²`,
      'info',
      '√(peso × talla / 3600)',
      '',
      '',
    )
  },
}
export default calc
