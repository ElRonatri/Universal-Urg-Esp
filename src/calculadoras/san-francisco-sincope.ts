import type { Calculadora } from './tipos'
import { bool, resultado } from './_util'

const CRIT = ['ic', 'hto', 'ecg', 'disnea', 'pas']

const calc: Calculadora = {
  id: 'san-francisco-sincope',
  nombre: 'Regla de síncope de San Francisco',
  categoria: 'adulto',
  tags: ['sincope', 'san francisco', 'chess', 'desmayo'],
  poblacion: 'Adultos con síncope en urgencia',
  fuentes: [
    {
      cita: 'Quinn JV et al. Derivation of the San Francisco Rule to predict patients with short-term serious outcomes. Ann Emerg Med 2004;43:224-232',
      año: 2004,
    },
  ],
  revisado: false,
  nota: 'Las validaciones externas posteriores mostraron menor sensibilidad que la derivación: no usarla como único criterio de alta.',
  campos: [
    bool('ic', 'Antecedente de insuficiencia cardiaca'),
    bool('hto', 'Hematocrito < 30 %'),
    bool('ecg', 'ECG anormal (cambios nuevos o ritmo no sinusal)'),
    bool('disnea', 'Disnea'),
    bool('pas', 'PAS < 90 mmHg en el triage'),
  ],
  calcular(v) {
    const n = CRIT.filter((k) => v[k] === true).length
    return resultado(
      'San Francisco síncope',
      n,
      n ? `${n} criterio(s) presente(s)` : 'ningún criterio presente',
      n ? 'alto' : 'bajo',
      n ? 'no es de bajo riesgo' : 'bajo riesgo según la regla',
      'Cualquier criterio (CHESS) identifica riesgo de evento grave a 7 días.',
      n
        ? 'Estudio y observación según el riesgo.'
        : 'Integrar con la evaluación clínica y el ECG antes del alta.',
    )
  },
}
export default calc
