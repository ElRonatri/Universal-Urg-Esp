import type { Calculadora } from './tipos'
import { op, resultado, pts } from './_util'
import { sumaPuntos } from './evaluar'

const calc: Calculadora = {
  id: 'bode',
  nombre: 'Índice BODE (EPOC)',
  categoria: 'adulto',
  tags: ['bode', 'epoc', 'pronostico', 'espirometria', 'mmrc'],
  poblacion: 'Adultos con EPOC estable',
  fuentes: [
    {
      cita: 'Celli BR et al. The body-mass index, airflow obstruction, dyspnea, and exercise capacity index in chronic obstructive pulmonary disease. N Engl J Med 2004;350:1005-1012',
      año: 2004,
    },
  ],
  revisado: false,
  nota: 'Supervivencia por cuartil: [TODO] sin verificar en la fuente original.',
  campos: [
    op('vef1', 'VEF₁ post-broncodilatador (% del teórico)', [
      ['>=65', '≥ 65 %', 0],
      ['50-64', '50–64 %', 1],
      ['36-49', '36–49 %', 2],
      ['<=35', '≤ 35 %', 3],
    ]),
    op('caminata', 'Caminata de 6 minutos', [
      ['>=350', '≥ 350 m', 0],
      ['250-349', '250–349 m', 1],
      ['150-249', '150–249 m', 2],
      ['<=149', '≤ 149 m', 3],
    ]),
    op('mmrc', 'Disnea (escala mMRC)', [
      ['0-1', '0–1', 0],
      ['2', '2', 1],
      ['3', '3', 2],
      ['4', '4', 3],
    ]),
    op('imc', 'IMC', [
      ['>21', '> 21 kg/m²', 0],
      ['<=21', '≤ 21 kg/m²', 1],
    ]),
  ],
  calcular(v) {
    const t = sumaPuntos(calc, v)
    const cuartil = t <= 2 ? 1 : t <= 4 ? 2 : t <= 6 ? 3 : 4
    return resultado(
      'BODE',
      t,
      pts(t),
      'info',
      `cuartil ${cuartil} (${['0–2', '3–4', '5–6', '7–10'][cuartil - 1]} puntos)`,
      'Cada punto adicional aumentó el riesgo de muerte por cualquier causa (HR 1,34) y respiratoria (HR 1,62).',
      '',
    )
  },
}
export default calc
