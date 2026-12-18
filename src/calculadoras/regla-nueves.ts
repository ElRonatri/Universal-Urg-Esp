import type { Calculadora } from './tipos'
import { bool, resultado } from './_util'
import { formatear } from '../lib/numero'

const ZONAS: [string, string, number][] = [
  ['cabeza', 'Cabeza y cuello', 9],
  ['brazoI', 'Extremidad superior izquierda', 9],
  ['brazoD', 'Extremidad superior derecha', 9],
  ['troncoA', 'Tronco anterior', 18],
  ['troncoP', 'Tronco posterior', 18],
  ['piernaI', 'Extremidad inferior izquierda', 18],
  ['piernaD', 'Extremidad inferior derecha', 18],
  ['perine', 'Periné', 1],
]

const calc: Calculadora = {
  id: 'regla-nueves',
  nombre: 'Regla de los 9 (superficie quemada)',
  categoria: 'general',
  tags: ['quemados', 'quemadura', 'regla de los nueve', 'wallace', 'superficie corporal quemada'],
  poblacion: 'Adultos (en niños la cabeza es proporcionalmente mayor: usar Lund-Browder)',
  fuentes: [{ cita: 'Wallace AB. The exposure treatment of burns. Lancet 1951;1:501-504', año: 1951 }],
  revisado: false,
  nota: 'Marque solo las zonas quemadas por completo (2.º y 3.er grado). No cuente las quemaduras de 1.er grado. Lund-Browder para niños: pendiente [TODO].',
  campos: ZONAS.map(([id, et, p]) => bool(id, `${et} (${p} %)`, p)),
  calcular(v) {
    const total = ZONAS.reduce((s, [id, , p]) => s + (v[id] === true ? p : 0), 0)
    return resultado(
      'Regla de los 9',
      total,
      `${formatear(total)} % SCQ`,
      'info',
      'superficie corporal quemada estimada',
      'Para zonas parciales, la palma del paciente (con dedos) equivale a ≈ 1 %.',
      'Usar el % en la calculadora de Parkland.',
    )
  },
}
export default calc
