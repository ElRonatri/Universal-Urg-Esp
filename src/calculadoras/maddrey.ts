import type { Calculadora } from './tipos'
import { num, resultado } from './_util'
import { formatear } from '../lib/numero'

const calc: Calculadora = {
  id: 'maddrey',
  nombre: 'Función discriminante de Maddrey',
  categoria: 'adulto',
  tags: ['hepatitis alcoholica', 'maddrey', 'corticoides', 'higado'],
  poblacion: 'Adultos con hepatitis alcohólica',
  fuentes: [
    {
      cita: 'Maddrey WC et al. Corticosteroid therapy of alcoholic hepatitis. Gastroenterology 1978;75:193-199',
      año: 1978,
    },
    {
      cita: 'Carithers RL Jr et al. Methylprednisolone therapy in patients with severe alcoholic hepatitis. A randomized multicenter trial. Ann Intern Med 1989;110:685-690',
      año: 1989,
    },
  ],
  revisado: false,
  nota: 'Fórmula modificada: 4,6 × (TP del paciente − TP control, en segundos) + bilirrubina (mg/dL).',
  campos: [
    num('tp', 'Tiempo de protrombina del paciente', 's', 5, 120, {
      ayuda: 'En segundos: no usar INR ni % de actividad',
    }),
    num('control', 'Tiempo de protrombina control', 's', 5, 30),
    num('bili', 'Bilirrubina total', 'mg/dL', 0, 80),
  ],
  calcular(v) {
    const fd = 4.6 * (Number(v.tp) - Number(v.control)) + Number(v.bili)
    if (Number(v.tp) < Number(v.control))
      return resultado(
        'Maddrey',
        null,
        'no calculado',
        'info',
        'TP del paciente menor que el control: revisar los datos',
        '',
        '',
      )
    const grave = fd >= 32
    return resultado(
      'Maddrey',
      fd,
      formatear(fd, 1),
      grave ? 'alto' : 'bajo',
      grave ? 'hepatitis alcohólica grave (≥ 32)' : 'no grave (< 32)',
      '≥ 32 identifica hepatitis alcohólica grave con alta mortalidad a corto plazo.',
      grave ? 'Evaluar tratamiento con corticoides según contraindicaciones (Carithers 1989).' : '',
    )
  },
}
export default calc
