import type { Calculadora } from './tipos'
import { op, resultado, pts } from './_util'

const calc: Calculadora = {
  id: 'heart',
  nombre: 'HEART',
  categoria: 'adulto',
  tags: ['dolor toracico', 'sindrome coronario', 'sca', 'troponina'],
  poblacion: 'Adultos con dolor torácico sugerente de SCA',
  fuentes: [
    {
      cita: 'Six AJ, Backus BE, Kelder JC. Chest pain in the emergency room: value of the HEART score. Neth Heart J',
      año: 2008,
    },
    {
      cita: 'Backus BE et al. A prospective validation of the HEART score for chest pain patients at the emergency department. Int J Cardiol',
      año: 2013,
    },
  ],
  revisado: false,
  campos: [
    op('historia', 'Historia', [
      ['0', 'Levemente sospechosa', 0],
      ['1', 'Moderadamente sospechosa', 1],
      ['2', 'Altamente sospechosa', 2],
    ]),
    op(
      'ecg',
      'ECG',
      [
        ['0', 'Normal', 0],
        ['1', 'Alteración inespecífica de la repolarización', 1],
        ['2', 'Desnivel ST significativo', 2],
      ],
      'Inespecífico: BCRI, HVI, marcapasos, alteraciones de repolarización',
    ),
    {
      id: 'edad',
      tipo: 'numero',
      etiqueta: 'Edad',
      unidad: 'años',
      min: 18,
      max: 120,
      desdeContexto: 'edadAños',
    },
    op(
      'riesgo',
      'Factores de riesgo',
      [
        ['0', 'Ninguno', 0],
        ['1', '1–2 factores', 1],
        ['2', '≥3 factores o enfermedad aterosclerótica conocida', 2],
      ],
      'HTA, hipercolesterolemia, DM, obesidad (IMC >30), tabaquismo, historia familiar',
    ),
    op('troponina', 'Troponina', [
      ['0', '≤ límite normal', 0],
      ['1', '1–3 × límite normal', 1],
      ['2', '> 3 × límite normal', 2],
    ]),
  ],
  calcular(v) {
    const edad = Number(v.edad)
    const ptsEdad = edad >= 65 ? 2 : edad >= 45 ? 1 : 0
    const total = Number(v.historia) + Number(v.ecg) + ptsEdad + Number(v.riesgo) + Number(v.troponina)
    const [nivel, tramo, mace, conducta] =
      total <= 3
        ? (['bajo', 'riesgo bajo', '1,7 %', 'Considerar alta precoz con seguimiento.'] as const)
        : total <= 6
          ? ([
              'intermedio',
              'riesgo intermedio',
              '16,6 %',
              'Observación, troponinas seriadas y evaluación no invasiva.',
            ] as const)
          : (['alto', 'riesgo alto', '50,1 %', 'Considerar estrategia invasiva precoz.'] as const)
    return resultado(
      'HEART',
      total,
      pts(total),
      nivel,
      tramo,
      `MACE a 6 semanas ≈ ${mace} (Backus 2013)`,
      conducta,
    )
  },
}
export default calc
