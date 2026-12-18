import type { Calculadora } from './tipos'
import { op, resultado, pts } from './_util'
import { sumaPuntos } from './evaluar'

const calc: Calculadora = {
  id: 'cuatro-at',
  nombre: '4AT (delirium)',
  categoria: 'adulto',
  tags: ['delirium', 'confusion', '4at', 'adulto mayor', 'cognitivo'],
  poblacion: 'Adultos mayores con sospecha de delirium',
  fuentes: [
    {
      cita: 'Bellelli G et al. Validation of the 4AT, a new instrument for rapid delirium screening: a study in 234 hospitalised older people. Age Ageing 2014;43:496-502',
      año: 2014,
    },
  ],
  revisado: false,
  nota: 'Instrumento de libre uso (www.the4at.com). Es tamizaje: el diagnóstico de delirium es clínico.',
  campos: [
    op('alerta', '1. Alerta', [
      ['normal', 'Normal (plenamente alerta, no agitado)', 0],
      ['somnolencia', 'Somnolencia leve < 10 s al despertar, luego normal', 0],
      ['anormal', 'Claramente anormal', 4],
    ]),
    op('amt4', '2. AMT4 (edad, fecha de nacimiento, lugar, año)', [
      ['0', 'Sin errores', 0],
      ['1', '1 error', 1],
      ['2', '≥ 2 errores o no evaluable', 2],
    ]),
    op('atencion', '3. Atención: meses del año al revés', [
      ['0', 'Logra ≥ 7 meses correctamente', 0],
      ['1', 'Empieza pero logra < 7 meses, o se niega', 1],
      ['2', 'No evaluable (no puede empezar por estar somnoliento o desatento)', 2],
    ]),
    op('cambio', '4. Cambio agudo o curso fluctuante', [
      ['no', 'No', 0],
      ['si', 'Sí', 4],
    ]),
  ],
  calcular(v) {
    const total = sumaPuntos(calc, v)
    const [nivel, tramo] =
      total >= 4
        ? (['alto', 'posible delirium (± deterioro cognitivo)'] as const)
        : total >= 1
          ? (['intermedio', 'posible deterioro cognitivo'] as const)
          : (['bajo', 'delirium o deterioro cognitivo grave improbables'] as const)
    return resultado(
      '4AT',
      total,
      pts(total),
      nivel,
      tramo,
      '≥ 4: posible delirium · 1–3: posible deterioro cognitivo · 0: improbable',
      total >= 4 ? 'Evaluación clínica de delirium y búsqueda de la causa.' : '',
    )
  },
}
export default calc
