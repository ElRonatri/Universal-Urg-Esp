import type { Calculadora } from './tipos'
import { bool, resultado, pts } from './_util'
import { sumaPuntos } from './evaluar'

const calc: Calculadora = {
  id: 'abc-transfusion',
  nombre: 'ABC (transfusión masiva en trauma)',
  categoria: 'adulto',
  tags: ['trauma', 'transfusion masiva', 'abc', 'shock hemorragico'],
  poblacion: 'Adultos con trauma',
  fuentes: [
    {
      cita: 'Nunez TC et al. Early prediction of massive transfusion in trauma: simple as ABC (assessment of blood consumption)? J Trauma 2009;66:346-352',
      año: 2009,
    },
  ],
  revisado: false,
  campos: [
    bool('penetrante', 'Mecanismo penetrante'),
    bool('pas', 'PAS ≤ 90 mmHg en urgencia'),
    bool('fc', 'FC ≥ 120 lpm en urgencia'),
    bool('fast', 'FAST positivo'),
  ],
  calcular(v) {
    const t = sumaPuntos(calc, v)
    return resultado(
      'ABC',
      t,
      pts(t),
      t >= 2 ? 'alto' : 'bajo',
      t >= 2 ? 'probable transfusión masiva' : 'transfusión masiva poco probable',
      '≥ 2 predice necesidad de transfusión masiva.',
      t >= 2
        ? 'Considerar activar el protocolo de transfusión masiva.'
        : 'Reevaluar: la clínica puede cambiar.',
    )
  },
}
export default calc
