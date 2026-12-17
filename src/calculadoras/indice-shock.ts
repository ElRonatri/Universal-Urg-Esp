import type { Calculadora } from './tipos'
import { num, resultado } from './_util'
import { formatear } from '../lib/numero'

const calc: Calculadora = {
  id: 'indice-shock',
  nombre: 'Índice de shock obstétrico',
  categoria: 'gineco',
  tags: ['indice de shock', 'hemorragia postparto', 'shock', 'obstetricia', 'iso'],
  poblacion: 'Embarazadas o puérperas con hemorragia',
  fuentes: [
    {
      cita: 'El Ayadi AM et al. Vital sign prediction of adverse maternal outcomes in women with hypovolemic shock: the role of shock index. PLoS One 2016;11:e0148729',
      año: 2016,
    },
  ],
  revisado: false,
  campos: [
    num('fc', 'Frecuencia cardiaca', 'lpm', 20, 250),
    num('pas', 'Presión sistólica', 'mmHg', 30, 260),
  ],
  calcular(v) {
    const si = Number(v.fc) / Number(v.pas)
    const r = Math.round(si * 100) / 100
    const [nivel, tramo, conducta] =
      r >= 1.7
        ? (['critico', '≥ 1,7: alta probabilidad de evento adverso', 'Intervención inmediata.'] as const)
        : r >= 1.4
          ? ([
              'alto',
              '≥ 1,4: intervención urgente',
              'Manejo urgente en centro de mayor complejidad.',
            ] as const)
          : r >= 0.9
            ? ([
                'intermedio',
                '≥ 0,9: requiere derivación',
                'Evaluar derivación y activar el protocolo de hemorragia.',
              ] as const)
            : (['bajo', '< 0,9', 'No descarta hemorragia: reevaluar seriadamente.'] as const)
    return resultado(
      'Índice de shock',
      r,
      formatear(r, 2),
      nivel,
      tramo,
      'FC ÷ PAS. Umbrales de El Ayadi 2016: ≥ 0,9 derivación · ≥ 1,4 intervención urgente · ≥ 1,7 alto riesgo de evento adverso.',
      conducta,
    )
  },
}
export default calc
