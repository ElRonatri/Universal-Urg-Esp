import type { Calculadora } from './tipos'
import { bool, resultado, pts } from './_util'
import { sumaPuntos } from './evaluar'

const calc: Calculadora = {
  id: 'alvarado',
  nombre: 'Alvarado (MANTRELS)',
  categoria: 'adulto',
  tags: ['apendicitis', 'dolor abdominal', 'fosa iliaca derecha', 'mantrels'],
  poblacion: 'Pacientes con dolor abdominal y sospecha de apendicitis',
  fuentes: [
    {
      cita: 'Alvarado A. A practical score for the early diagnosis of acute appendicitis. Ann Emerg Med',
      año: 1986,
    },
  ],
  revisado: false,
  campos: [
    bool('migracion', 'Migración del dolor a fosa ilíaca derecha'),
    bool('anorexia', 'Anorexia'),
    bool('nauseas', 'Náuseas o vómitos'),
    bool('fid', 'Dolor a la palpación en fosa ilíaca derecha', 2),
    bool('rebote', 'Signo de rebote'),
    bool('fiebre', 'Temperatura ≥ 37,3 °C'),
    bool('leucocitosis', 'Leucocitos > 10.000/mm³', 2),
    bool('desviacion', 'Desviación a izquierda (neutrófilos > 75 %)'),
  ],
  calcular(v) {
    const total = sumaPuntos(calc, v)
    const [nivel, tramo, conducta] =
      total <= 4
        ? ([
            'bajo',
            'apendicitis poco probable',
            'Considerar otros diagnósticos; reevaluar si persiste el dolor.',
          ] as const)
        : total <= 6
          ? ([
              'intermedio',
              'apendicitis posible',
              'Observación, reevaluación seriada y considerar imagen.',
            ] as const)
          : total <= 8
            ? (['alto', 'apendicitis probable', 'Evaluación por cirugía.'] as const)
            : (['alto', 'apendicitis muy probable', 'Evaluación por cirugía.'] as const)
    return resultado(
      'Alvarado',
      total,
      pts(total),
      nivel,
      tramo,
      '1–4 poco probable · 5–6 posible · 7–8 probable · 9–10 muy probable',
      conducta,
    )
  },
}
export default calc
