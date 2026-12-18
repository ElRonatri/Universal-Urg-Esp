import type { Calculadora } from './tipos'
import { num, resultado } from './_util'
import { formatear } from '../lib/numero'

const calc: Calculadora = {
  id: 'rumack-matthew',
  nombre: 'Nomograma de Rumack-Matthew (paracetamol)',
  categoria: 'general',
  tags: ['paracetamol', 'acetaminofen', 'intoxicacion', 'n-acetilcisteina', 'nomograma'],
  poblacion: 'Ingesta aguda única de paracetamol con hora conocida, nivel entre 4 y 24 h',
  fuentes: [
    {
      cita: 'Rumack BH, Matthew H. Acetaminophen poisoning and toxicity. Pediatrics 1975;55:871-876',
      año: 1975,
    },
    {
      cita: 'Smilkstein MJ et al. Efficacy of oral N-acetylcysteine in the treatment of acetaminophen overdose. N Engl J Med 1988;319:1557-1562 (línea de tratamiento de 150 µg/mL a las 4 h)',
      año: 1988,
    },
  ],
  revisado: false,
  nota: 'No aplica a ingestas repetidas o escalonadas, hora desconocida, formulaciones de liberación prolongada ni niveles antes de 4 h. Algunos países usan la línea de 100 µg/mL.',
  campos: [
    num('horas', 'Horas desde la ingesta', 'h', 4, 24),
    num('nivel', 'Paracetamol plasmático', 'µg/mL (= mg/L)', 0, 1000, {
      ayuda: 'Si el laboratorio informa en µmol/L, multiplicar por 0,151 para obtener µg/mL',
    }),
  ],
  calcular(v) {
    const h = Number(v.horas)
    const linea = 150 * Math.pow(2, -(h - 4) / 4)
    const sobre = Number(v.nivel) >= linea
    return resultado(
      'Rumack-Matthew',
      Number(v.nivel),
      `${formatear(Number(v.nivel), 1)} µg/mL a las ${formatear(h, 1)} h (línea 150: ${formatear(linea, 1)} µg/mL)`,
      sobre ? 'alto' : 'bajo',
      sobre ? 'sobre la línea de tratamiento' : 'bajo la línea de tratamiento',
      'Línea de tratamiento: 150 µg/mL a las 4 h, con vida media de 4 h (75 a las 8 h, 37,5 a las 12 h).',
      sobre
        ? 'Indicar N-acetilcisteína.'
        : 'Según el nomograma no requiere N-acetilcisteína; considerar repetir el nivel si la hora de ingesta es dudosa.',
    )
  },
}
export default calc
