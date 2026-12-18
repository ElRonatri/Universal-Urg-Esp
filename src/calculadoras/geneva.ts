import type { Calculadora } from './tipos'
import { bool, op, resultado, pts } from './_util'
import { sumaPuntos } from './evaluar'

const calc: Calculadora = {
  id: 'geneva',
  nombre: 'Geneva revisado (TEP)',
  categoria: 'adulto',
  tags: ['tep', 'tromboembolismo pulmonar', 'geneva', 'ginebra', 'embolia'],
  poblacion: 'Adultos con sospecha de TEP',
  fuentes: [
    {
      cita: 'Le Gal G et al. Prediction of pulmonary embolism in the emergency department: the revised Geneva score. Ann Intern Med 2006;144:165-171',
      año: 2006,
    },
  ],
  revisado: false,
  campos: [
    bool('edad', 'Edad > 65 años'),
    bool('previo', 'TVP o TEP previo', 3),
    bool('cirugia', 'Cirugía con anestesia general o fractura de extremidad inferior en el último mes', 2),
    bool('cancer', 'Cáncer activo (o considerado curado hace < 1 año)', 2),
    bool('dolor', 'Dolor unilateral de extremidad inferior', 3),
    bool('hemoptisis', 'Hemoptisis', 2),
    op('fc', 'Frecuencia cardiaca', [
      ['<75', '< 75 lpm', 0],
      ['75-94', '75–94 lpm', 3],
      ['>=95', '≥ 95 lpm', 5],
    ]),
    bool('palpacion', 'Dolor a la palpación venosa profunda y edema unilateral de extremidad inferior', 4),
  ],
  calcular(v) {
    const total = sumaPuntos(calc, v)
    const [nivel, tramo] =
      total <= 3
        ? (['bajo', 'probabilidad baja'] as const)
        : total <= 10
          ? (['intermedio', 'probabilidad intermedia'] as const)
          : (['alto', 'probabilidad alta'] as const)
    return resultado(
      'Geneva revisado',
      total,
      pts(total),
      nivel,
      tramo,
      '0–3 baja (≈ 8 %) · 4–10 intermedia (≈ 28 %) · ≥ 11 alta (≈ 74 %)',
      total <= 10
        ? 'Baja o intermedia: dímero D; si es negativo se descarta TEP.'
        : 'Alta: angio-TC de tórax.',
    )
  },
}
export default calc
