import type { Calculadora } from './tipos'
import { bool, resultado } from './_util'

const CRIT = ['edad', 'cuello', 'conciencia', 'esfuerzo', 'trueno', 'flexion']

const calc: Calculadora = {
  id: 'ottawa-hsa',
  nombre: 'Regla de Ottawa para HSA',
  categoria: 'adulto',
  tags: ['hemorragia subaracnoidea', 'hsa', 'cefalea', 'cefalea en trueno', 'ottawa'],
  poblacion: '≥ 15 años, alerta, con cefalea intensa no traumática que alcanza su máximo en ≤ 1 hora',
  fuentes: [
    {
      cita: 'Perry JJ et al. Clinical decision rules to rule out subarachnoid hemorrhage for acute headache. JAMA 2013;310:1248-1255',
      año: 2013,
    },
  ],
  revisado: false,
  nota: 'No aplica con déficit neurológico nuevo, aneurisma, HSA o tumor cerebral previos, ni cefaleas recurrentes similares (≥ 3 episodios a lo largo de ≥ 6 meses).',
  campos: [
    bool('edad', 'Edad ≥ 40 años'),
    bool('cuello', 'Dolor o rigidez de cuello'),
    bool('conciencia', 'Pérdida de conciencia presenciada'),
    bool('esfuerzo', 'Inicio durante un esfuerzo'),
    bool('trueno', 'Cefalea en trueno (máximo instantáneo)'),
    bool('flexion', 'Flexión de cuello limitada al examen'),
  ],
  calcular(v) {
    const n = CRIT.filter((k) => v[k] === true).length
    return resultado(
      'Regla de Ottawa para HSA',
      n,
      n ? `${n} criterio(s) presente(s)` : 'ningún criterio presente',
      n ? 'alto' : 'bajo',
      n ? 'no permite descartar HSA' : 'HSA descartada por la regla',
      'Con todos los criterios ausentes la regla tuvo sensibilidad de 100 % en la derivación y validación; su especificidad es baja.',
      n
        ? 'Estudiar HSA (TC sin contraste y, según el tiempo de evolución, punción lumbar o angio-TC).'
        : 'La regla no indica estudio de HSA.',
    )
  },
}
export default calc
