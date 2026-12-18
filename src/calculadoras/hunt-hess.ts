import type { Calculadora } from './tipos'
import { op, resultado } from './_util'

const GRADOS: [string, string][] = [
  ['1', 'Asintomático o cefalea mínima y rigidez de nuca leve'],
  [
    '2',
    'Cefalea moderada a intensa, rigidez de nuca, sin déficit neurológico salvo parálisis de pares craneanos',
  ],
  ['3', 'Somnolencia, confusión o déficit focal leve'],
  ['4', 'Estupor, hemiparesia moderada a grave, posible rigidez de descerebración precoz'],
  ['5', 'Coma profundo, rigidez de descerebración, aspecto moribundo'],
]

const calc: Calculadora = {
  id: 'hunt-hess',
  nombre: 'Escala de Hunt y Hess (HSA)',
  categoria: 'adulto',
  tags: ['hemorragia subaracnoidea', 'hsa', 'hunt hess', 'aneurisma'],
  poblacion: 'Adultos con hemorragia subaracnoidea aneurismática',
  fuentes: [
    {
      cita: 'Hunt WE, Hess RM. Surgical risk as related to time of intervention in the repair of intracranial aneurysms. J Neurosurg 1968;28:14-20',
      año: 1968,
    },
  ],
  revisado: false,
  nota: 'En la escala original, una enfermedad sistémica grave o un vasoespasmo angiográfico grave suben un grado.',
  campos: [
    op(
      'grado',
      'Cuadro clínico',
      GRADOS.map(([g, t]) => [g, `Grado ${g}: ${t}`, Number(g)]),
    ),
  ],
  calcular(v) {
    const g = Number(v.grado)
    return resultado(
      'Hunt y Hess',
      g,
      `grado ${g}`,
      g <= 2 ? 'bajo' : g === 3 ? 'intermedio' : 'alto',
      GRADOS[g - 1][1],
      'A mayor grado, mayor riesgo quirúrgico y peor pronóstico (Hunt y Hess 1968).',
      '',
      `Hunt y Hess grado ${g}`,
    )
  },
}
export default calc
