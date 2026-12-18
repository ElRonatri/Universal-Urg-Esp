import type { Calculadora } from './tipos'
import { op, resultado, pts } from './_util'
import { sumaPuntos } from './evaluar'

const calc: Calculadora = {
  id: 'child-pugh',
  nombre: 'Child-Pugh',
  categoria: 'adulto',
  tags: ['cirrosis', 'child', 'hepatopatia', 'insuficiencia hepatica'],
  poblacion: 'Adultos con cirrosis',
  fuentes: [
    {
      cita: 'Pugh RN et al. Transection of the oesophagus for bleeding oesophageal varices. Br J Surg 1973;60:646-649',
      año: 1973,
    },
  ],
  revisado: false,
  nota: 'Pugh 1973 usó el tiempo de protrombina en segundos; la versión con INR es una adaptación posterior [TODO fuente de la adaptación].',
  campos: [
    op('bili', 'Bilirrubina total', [
      ['<2', '< 2 mg/dL', 1],
      ['2-3', '2–3 mg/dL', 2],
      ['>3', '> 3 mg/dL', 3],
    ]),
    op('alb', 'Albúmina', [
      ['>3.5', '> 3,5 g/dL', 1],
      ['2.8-3.5', '2,8–3,5 g/dL', 2],
      ['<2.8', '< 2,8 g/dL', 3],
    ]),
    op('inr', 'INR', [
      ['<1.7', '< 1,7', 1],
      ['1.7-2.3', '1,7–2,3', 2],
      ['>2.3', '> 2,3', 3],
    ]),
    op('ascitis', 'Ascitis', [
      ['no', 'Ausente', 1],
      ['leve', 'Leve', 2],
      ['moderada', 'Moderada a grave', 3],
    ]),
    op('encefalopatia', 'Encefalopatía', [
      ['no', 'Ausente', 1],
      ['1-2', 'Grado 1–2', 2],
      ['3-4', 'Grado 3–4', 3],
    ]),
  ],
  calcular(v) {
    const total = sumaPuntos(calc, v)
    const [nivel, clase] =
      total <= 6
        ? (['bajo', 'A'] as const)
        : total <= 9
          ? (['intermedio', 'B'] as const)
          : (['alto', 'C'] as const)
    return resultado(
      'Child-Pugh',
      total,
      pts(total),
      nivel,
      `clase ${clase}`,
      'A: 5–6 · B: 7–9 · C: 10–15',
      '',
      `Child-Pugh ${total} puntos: clase ${clase}`,
    )
  },
}
export default calc
