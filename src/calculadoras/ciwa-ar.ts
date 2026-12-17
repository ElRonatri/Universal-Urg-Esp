import type { Calculadora } from './tipos'
import { num, resultado, pts } from './_util'

const items: [string, string, number, string][] = [
  ['nauseas', 'Náuseas y vómitos', 7, '0 sin náuseas · 7 náuseas constantes con arcadas y vómitos'],
  ['temblor', 'Temblor', 7, '0 sin temblor · 4 moderado con brazos extendidos · 7 grave aun en reposo'],
  ['sudor', 'Sudoración paroxística', 7, '0 sin sudor · 7 sudoración profusa'],
  ['ansiedad', 'Ansiedad', 7, '0 tranquilo · 7 equivalente a crisis de pánico'],
  ['agitacion', 'Agitación', 7, '0 actividad normal · 7 se mueve constantemente'],
  ['tactil', 'Alteraciones táctiles', 7, '0 ninguna · 7 alucinaciones táctiles continuas'],
  ['auditiva', 'Alteraciones auditivas', 7, '0 ninguna · 7 alucinaciones auditivas continuas'],
  ['visual', 'Alteraciones visuales', 7, '0 ninguna · 7 alucinaciones visuales continuas'],
  ['cefalea', 'Cefalea o sensación de presión en la cabeza', 7, '0 ausente · 7 extremadamente intensa'],
  ['orientacion', 'Orientación y sensorio', 4, '0 orientado · 4 desorientado en lugar o persona'],
]

const calc: Calculadora = {
  id: 'ciwa-ar',
  nombre: 'CIWA-Ar (abstinencia alcohólica)',
  categoria: 'adulto',
  tags: ['abstinencia', 'alcohol', 'ciwa', 'delirium tremens', 'oh'],
  poblacion: 'Adultos con riesgo de síndrome de abstinencia alcohólica',
  fuentes: [
    {
      cita: 'Sullivan JT et al. Assessment of alcohol withdrawal: the revised Clinical Institute Withdrawal Assessment for Alcohol scale (CIWA-Ar). Br J Addict 1989;84:1353-1357',
      año: 1989,
    },
  ],
  revisado: false,
  nota: 'Puntúe cada ítem con las anclas de la escala original (resumidas en la ayuda). Máximo 67.',
  campos: items.map(([id, et, max, ayuda]) => num(id, et, `0–${max}`, 0, max, { ayuda })),
  calcular(v) {
    const total = items.reduce((s, [id]) => s + Number(v[id]), 0)
    const [nivel, tramo] =
      total < 10
        ? (['bajo', 'abstinencia mínima o leve'] as const)
        : total <= 15
          ? (['intermedio', 'abstinencia moderada'] as const)
          : (['alto', 'abstinencia grave'] as const)
    return resultado(
      'CIWA-Ar',
      total,
      pts(total),
      nivel,
      tramo,
      '< 10: habitualmente no requiere medicación adicional. El corte de abstinencia grave varía entre fuentes (> 15 o ≥ 20) [verificar].',
      total < 10
        ? 'Reevaluar periódicamente.'
        : 'Tratamiento según el protocolo local; reevaluar con la escala.',
    )
  },
}
export default calc
