import type { Calculadora } from './tipos'
import { bool, op, resultado, pts } from './_util'
import { sumaPuntos } from './evaluar'

const MORT = ['0 %', '13 %', '26 %', '72 %', '97 %', '100 %']

const calc: Calculadora = {
  id: 'ich-score',
  nombre: 'ICH score (hemorragia intracerebral)',
  categoria: 'adulto',
  tags: ['hemorragia intracerebral', 'hic', 'acv hemorragico', 'ich'],
  poblacion: 'Adultos con hemorragia intracerebral espontánea',
  fuentes: [
    {
      cita: 'Hemphill JC 3rd et al. The ICH score: a simple, reliable grading scale for intracerebral hemorrhage. Stroke 2001;32:891-897',
      año: 2001,
    },
  ],
  revisado: false,
  nota: 'Pronóstico poblacional: no debe usarse por sí solo para limitar el tratamiento.',
  campos: [
    op('gcs', 'Glasgow', [
      ['13-15', '13–15', 0],
      ['5-12', '5–12', 1],
      ['3-4', '3–4', 2],
    ]),
    bool('volumen', 'Volumen del hematoma ≥ 30 mL'),
    bool('ventricular', 'Hemorragia intraventricular'),
    bool('infratentorial', 'Origen infratentorial'),
    bool('edad', 'Edad ≥ 80 años'),
  ],
  calcular(v) {
    const total = sumaPuntos(calc, v)
    return resultado(
      'ICH score',
      total,
      pts(total),
      'info',
      total === 6
        ? 'sin pacientes con 6 puntos en la cohorte original'
        : `mortalidad a 30 días ≈ ${MORT[total]}`,
      'Mortalidad a 30 días en la cohorte original: 0: 0 % · 1: 13 % · 2: 26 % · 3: 72 % · 4: 97 % · 5: 100 % (no hubo pacientes con 6).',
      'No usar como única base para decisiones de limitación del esfuerzo terapéutico.',
    )
  },
}
export default calc
