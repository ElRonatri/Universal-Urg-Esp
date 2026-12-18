import type { Calculadora } from './tipos'
import { bool, op, resultado, pts } from './_util'
import { sumaPuntos } from './evaluar'

const calc: Calculadora = {
  id: 'canadian-sincope',
  nombre: 'Canadian Syncope Risk Score',
  categoria: 'adulto',
  tags: ['sincope', 'canadian syncope', 'csrs', 'riesgo'],
  poblacion: 'Adultos (≥ 16 años) con síncope, tras la evaluación en urgencia',
  fuentes: [
    {
      cita: 'Thiruganasambandamoorthy V et al. Development of the Canadian Syncope Risk Score to predict serious adverse events after emergency department assessment of syncope. CMAJ 2016;188:E289-E298',
      año: 2016,
    },
    {
      cita: 'Canadian Syncope Risk Score: a validated risk stratification tool (resumen de categorías). Am Fam Physician 2021;103:375-376',
      año: 2021,
    },
  ],
  revisado: false,
  nota: 'Riesgo de evento grave a 30 días. El riesgo de cada categoría queda como [TODO] hasta verificarlo en la tabla original (CMAJ 2016).',
  campos: [
    bool(
      'vasovagal',
      'Predisposición a síntomas vasovagales (calor, estar de pie mucho rato, miedo, dolor)',
      -1,
    ),
    bool('cardiopatia', 'Antecedente de cardiopatía', 1),
    bool('pas', 'Cualquier PAS en urgencia < 90 o > 180 mmHg', 2),
    bool('troponina', 'Troponina elevada (> p99)', 2),
    bool('eje', 'Eje QRS anormal (< −30° o > 100°)', 1),
    bool('qrs', 'QRS > 130 ms', 1),
    bool('qtc', 'QTc > 480 ms', 2),
    op('diagnostico', 'Diagnóstico en urgencia', [
      ['vasovagal', 'Síncope vasovagal', -2],
      ['indeterminado', 'Ni vasovagal ni cardiogénico', 0],
      ['cardiogenico', 'Síncope cardiogénico', 2],
    ]),
  ],
  calcular(v) {
    const t = sumaPuntos(calc, v)
    const [nivel, tramo] =
      t <= -2
        ? (['bajo', 'riesgo muy bajo'] as const)
        : t <= 0
          ? (['bajo', 'riesgo bajo'] as const)
          : t <= 3
            ? (['intermedio', 'riesgo medio'] as const)
            : t <= 5
              ? (['alto', 'riesgo alto'] as const)
              : (['alto', 'riesgo muy alto'] as const)
    return resultado(
      'Canadian Syncope Risk Score',
      t,
      pts(t),
      nivel,
      `${tramo} (riesgo de evento grave a 30 días: [TODO] verificar)`,
      'Muy bajo ≤ −2 · bajo −1 a 0 · medio 1–3 · alto 4–5 · muy alto ≥ 6. En la derivación el riesgo fue de 0,4 % con −3 a 83,6 % con 11.',
      nivel === 'bajo'
        ? 'Riesgo bajo: el alta puede considerarse junto con la evaluación clínica.'
        : 'Considerar observación, monitorización y estudio.',
    )
  },
}
export default calc
