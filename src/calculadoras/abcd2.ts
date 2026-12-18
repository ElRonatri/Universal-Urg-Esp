import type { Calculadora } from './tipos'
import { bool, op, resultado, pts } from './_util'
import { sumaPuntos } from './evaluar'

const calc: Calculadora = {
  id: 'abcd2',
  nombre: 'ABCD² (AIT)',
  categoria: 'adulto',
  tags: ['ait', 'accidente isquemico transitorio', 'acv', 'stroke'],
  poblacion: 'Adultos con accidente isquemico transitorio',
  fuentes: [
    {
      cita: 'Johnston SC et al. Validation and refinement of scores to predict very early stroke risk after transient ischaemic attack. Lancet 2007;369:283-292',
      año: 2007,
    },
  ],
  revisado: false,
  nota: 'No descarta por sí solo un ACV de riesgo: un puntaje bajo no reemplaza el estudio del AIT.',
  campos: [
    bool('edad', 'Edad ≥ 60 años'),
    bool('pa', 'PA ≥ 140/90 mmHg en la primera evaluación'),
    op('clinica', 'Clínica', [
      ['otra', 'Otros síntomas', 0],
      ['lenguaje', 'Trastorno del habla sin debilidad', 1],
      ['debilidad', 'Debilidad unilateral', 2],
    ]),
    op('duracion', 'Duración de los síntomas', [
      ['<10', '< 10 minutos', 0],
      ['10-59', '10–59 minutos', 1],
      ['>=60', '≥ 60 minutos', 2],
    ]),
    bool('dm', 'Diabetes'),
  ],
  calcular(v) {
    const total = sumaPuntos(calc, v)
    const [nivel, tramo, riesgo] =
      total <= 3
        ? (['bajo', 'riesgo bajo', '1,0 %'] as const)
        : total <= 5
          ? (['intermedio', 'riesgo moderado', '4,1 %'] as const)
          : (['alto', 'riesgo alto', '8,1 %'] as const)
    return resultado(
      'ABCD²',
      total,
      pts(total),
      nivel,
      tramo,
      `Riesgo de ACV a 2 días ≈ ${riesgo} (0–3: 1,0 % · 4–5: 4,1 % · 6–7: 8,1 %)`,
      'Estudio precoz del AIT según el protocolo local.',
    )
  },
}
export default calc
