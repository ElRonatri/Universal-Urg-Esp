import type { Calculadora } from './tipos'
import { op, resultado, pts } from './_util'
import { sumaPuntos } from './evaluar'

const calc: Calculadora = {
  id: 'lrinec',
  nombre: 'LRINEC (fascitis necrotizante)',
  categoria: 'adulto',
  tags: ['fascitis necrotizante', 'lrinec', 'infeccion de partes blandas', 'celulitis'],
  poblacion: 'Adultos con infección grave de partes blandas',
  fuentes: [
    {
      cita: 'Wong CH et al. The LRINEC (Laboratory Risk Indicator for Necrotizing Fasciitis) score: a tool for distinguishing necrotizing fasciitis from other soft tissue infections. Crit Care Med 2004;32:1535-1541',
      año: 2004,
    },
  ],
  revisado: false,
  nota: 'Estudios posteriores mostraron sensibilidad baja: un puntaje bajo NO descarta fascitis necrotizante. La sospecha clínica manda (evaluación quirúrgica precoz).',
  campos: [
    op('pcr', 'PCR', [
      ['<150', '< 150 mg/L (< 15 mg/dL)', 0],
      ['>=150', '≥ 150 mg/L (≥ 15 mg/dL)', 4],
    ]),
    op('leucocitos', 'Leucocitos', [
      ['<15', '< 15.000/µL', 0],
      ['15-25', '15.000–25.000/µL', 1],
      ['>25', '> 25.000/µL', 2],
    ]),
    op('hb', 'Hemoglobina', [
      ['>13.5', '> 13,5 g/dL', 0],
      ['11-13.5', '11–13,5 g/dL', 1],
      ['<11', '< 11 g/dL', 2],
    ]),
    op('na', 'Sodio', [
      ['>=135', '≥ 135 mmol/L', 0],
      ['<135', '< 135 mmol/L', 2],
    ]),
    op('cr', 'Creatinina', [
      ['<=1.6', '≤ 1,6 mg/dL', 0],
      ['>1.6', '> 1,6 mg/dL (> 141 µmol/L)', 2],
    ]),
    op('glucosa', 'Glucosa', [
      ['<=180', '≤ 180 mg/dL', 0],
      ['>180', '> 180 mg/dL (> 10 mmol/L)', 1],
    ]),
  ],
  calcular(v) {
    const t = sumaPuntos(calc, v)
    const [nivel, tramo] =
      t <= 5
        ? (['bajo', 'riesgo bajo (< 50 %)'] as const)
        : t <= 7
          ? (['intermedio', 'riesgo intermedio (50–75 %)'] as const)
          : (['alto', 'riesgo alto (> 75 %)'] as const)
    return resultado(
      'LRINEC',
      t,
      pts(t),
      nivel,
      tramo,
      '≤ 5: bajo · 6–7: intermedio · ≥ 8: alto (cohorte de derivación). Un puntaje bajo no descarta.',
      'Ante sospecha clínica (dolor desproporcionado, progresión rápida, toxicidad): evaluación quirúrgica urgente, independiente del puntaje.',
    )
  },
}
export default calc
