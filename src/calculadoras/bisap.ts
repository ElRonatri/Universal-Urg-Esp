import type { Calculadora } from './tipos'
import { bool, resultado, pts } from './_util'
import { sumaPuntos } from './evaluar'

const calc: Calculadora = {
  id: 'bisap',
  nombre: 'BISAP (pancreatitis aguda)',
  categoria: 'adulto',
  tags: ['pancreatitis', 'bisap', 'gravedad', 'ranson'],
  poblacion: 'Adultos con pancreatitis aguda, primeras 24 horas',
  fuentes: [
    {
      cita: 'Wu BU et al. The early prediction of mortality in acute pancreatitis: a large population-based study (BISAP). Gut 2008;57:1698-1703',
      año: 2008,
    },
  ],
  revisado: false,
  campos: [
    bool('bun', 'BUN > 25 mg/dL'),
    bool('conciencia', 'Compromiso de conciencia'),
    bool('sirs', 'SIRS (≥ 2 criterios)'),
    bool('edad', 'Edad > 60 años'),
    bool('derrame', 'Derrame pleural en imagen'),
  ],
  calcular(v) {
    const total = sumaPuntos(calc, v)
    const alto = total >= 3
    return resultado(
      'BISAP',
      total,
      pts(total),
      alto ? 'alto' : 'bajo',
      alto ? 'mayor riesgo de mortalidad' : 'menor riesgo de mortalidad',
      'La mortalidad aumenta con el puntaje; ≥ 3 identifica a los pacientes con mayor riesgo.',
      alto ? 'Considerar manejo en unidad de mayor complejidad.' : '',
    )
  },
}
export default calc
