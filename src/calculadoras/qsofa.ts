import type { Calculadora } from './tipos'
import { bool, resultado, pts } from './_util'
import { sumaPuntos } from './evaluar'

const calc: Calculadora = {
  id: 'qsofa',
  nombre: 'qSOFA',
  categoria: 'adulto',
  tags: ['sepsis', 'infeccion', 'shock'],
  poblacion: 'Adultos con sospecha de infección',
  fuentes: [
    { cita: 'Seymour CW et al. Assessment of clinical criteria for sepsis (Sepsis-3). JAMA', año: 2016 },
  ],
  revisado: false,
  campos: [
    bool('fr', 'FR ≥ 22 rpm'),
    bool('mental', 'Alteración del estado mental (GCS < 15)'),
    bool('pas', 'PAS ≤ 100 mmHg'),
  ],
  calcular(v) {
    const total = sumaPuntos(calc, v)
    return total >= 2
      ? resultado(
          'qSOFA',
          total,
          pts(total),
          'alto',
          'positivo',
          'Mayor riesgo de mal pronóstico.',
          'Buscar disfunción orgánica (SOFA), iniciar manejo de sepsis y definir nivel de cuidado.',
        )
      : resultado(
          'qSOFA',
          total,
          pts(total),
          'bajo',
          'negativo',
          'Un qSOFA negativo no descarta sepsis.',
          'Reevaluar si hay deterioro clínico.',
        )
  },
}
export default calc
