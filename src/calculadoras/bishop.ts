import type { Calculadora } from './tipos'
import { op, resultado, pts } from './_util'
import { sumaPuntos } from './evaluar'

const calc: Calculadora = {
  id: 'bishop',
  nombre: 'Índice de Bishop',
  categoria: 'gineco',
  tags: ['bishop', 'induccion', 'cuello uterino', 'parto', 'maduracion cervical'],
  poblacion: 'Embarazadas en evaluación de inducción del parto',
  fuentes: [
    { cita: 'Bishop EH. Pelvic scoring for elective induction. Obstet Gynecol 1964;24:266-268', año: 1964 },
    {
      cita: 'ACOG Practice Bulletin No. 107: Induction of labor. Obstet Gynecol 2009;114:386-397',
      año: 2009,
    },
  ],
  revisado: false,
  campos: [
    op('dilatacion', 'Dilatación', [
      ['0', 'Cerrado', 0],
      ['1-2', '1–2 cm', 1],
      ['3-4', '3–4 cm', 2],
      ['>=5', '≥ 5 cm', 3],
    ]),
    op('borramiento', 'Borramiento', [
      ['0-30', '0–30 %', 0],
      ['40-50', '40–50 %', 1],
      ['60-70', '60–70 %', 2],
      ['>=80', '≥ 80 %', 3],
    ]),
    op('estacion', 'Estación', [
      ['-3', '−3', 0],
      ['-2', '−2', 1],
      ['-1/0', '−1 o 0', 2],
      ['+1/+2', '+1 o +2', 3],
    ]),
    op('consistencia', 'Consistencia', [
      ['firme', 'Firme', 0],
      ['media', 'Media', 1],
      ['blanda', 'Blanda', 2],
    ]),
    op('posicion', 'Posición', [
      ['posterior', 'Posterior', 0],
      ['media', 'Media', 1],
      ['anterior', 'Anterior', 2],
    ]),
  ],
  calcular(v) {
    const total = sumaPuntos(calc, v)
    const [nivel, tramo] =
      total > 8
        ? (['bajo', 'cuello favorable'] as const)
        : total <= 6
          ? (['alto', 'cuello desfavorable'] as const)
          : (['intermedio', 'intermedio'] as const)
    return resultado(
      'Bishop',
      total,
      pts(total),
      nivel,
      tramo,
      'ACOG: > 8 → probabilidad de parto vaginal con inducción similar al trabajo de parto espontáneo; ≤ 6 → cuello desfavorable (considerar maduración cervical).',
      '',
    )
  },
}
export default calc
