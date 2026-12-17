import type { Calculadora } from './tipos'
import { op, resultado, pts } from './_util'

const calc: Calculadora = {
  id: 'westley',
  nombre: 'Westley (croup)',
  categoria: 'pediatria',
  tags: ['croup', 'laringitis', 'estridor', 'laringotraqueobronquitis'],
  poblacion: 'Niños con croup',
  fuentes: [
    {
      cita: 'Westley CR, Cotton EK, Brooks JG. Nebulized racemic epinephrine by IPPB for the treatment of croup. Am J Dis Child',
      año: 1978,
    },
    {
      cita: 'Alberta Medical Association / TOP. Guideline for the diagnosis and management of croup (tramos de gravedad)',
      año: null,
    },
  ],
  revisado: false,
  campos: [
    op('estridor', 'Estridor', [
      ['0', 'No', 0],
      ['1', 'Al agitarse', 1],
      ['2', 'En reposo', 2],
    ]),
    op('retraccion', 'Retracción', [
      ['0', 'No', 0],
      ['1', 'Leve', 1],
      ['2', 'Moderada', 2],
      ['3', 'Grave', 3],
    ]),
    op('aire', 'Entrada de aire', [
      ['0', 'Normal', 0],
      ['1', 'Disminuida', 1],
      ['2', 'Muy disminuida', 2],
    ]),
    op('cianosis', 'Cianosis', [
      ['0', 'No', 0],
      ['4', 'Al agitarse', 4],
      ['5', 'En reposo', 5],
    ]),
    op('conciencia', 'Conciencia', [
      ['0', 'Normal', 0],
      ['5', 'Desorientado', 5],
    ]),
  ],
  calcular(v) {
    const total = ['estridor', 'retraccion', 'aire', 'cianosis', 'conciencia'].reduce(
      (a, k) => a + Number(v[k]),
      0,
    )
    const [nivel, tramo] =
      total <= 2
        ? (['bajo', 'leve'] as const)
        : total <= 5
          ? (['intermedio', 'moderado'] as const)
          : total <= 11
            ? (['alto', 'grave'] as const)
            : (['critico', 'falla respiratoria inminente'] as const)
    return resultado(
      'Westley',
      total,
      pts(total),
      nivel,
      tramo,
      '≤2 leve · 3–5 moderado · 6–11 grave · ≥12 falla respiratoria inminente',
      'Manejo según gravedad.',
    )
  },
}
export default calc
