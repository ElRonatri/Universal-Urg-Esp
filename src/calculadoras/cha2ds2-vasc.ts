import type { Calculadora } from './tipos'
import { bool, op, resultado, pts } from './_util'
import { sumaPuntos } from './evaluar'

const calc: Calculadora = {
  id: 'cha2ds2-vasc',
  nombre: 'CHA₂DS₂-VASc',
  categoria: 'adulto',
  tags: ['fibrilacion auricular', 'fa', 'anticoagulacion', 'acv', 'chads'],
  poblacion: 'Adultos con fibrilación auricular no valvular',
  fuentes: [
    {
      cita: 'Lip GY et al. Refining clinical risk stratification for predicting stroke and thromboembolism in atrial fibrillation (CHA2DS2-VASc). Chest 2010;137:263-272',
      año: 2010,
    },
    {
      cita: 'Hindricks G et al. 2020 ESC Guidelines for the diagnosis and management of atrial fibrillation. Eur Heart J 2021;42:373-498',
      año: 2020,
    },
  ],
  revisado: false,
  nota: 'La guía ESC 2024 de fibrilación auricular reemplaza este score por CHA₂DS₂-VA (sin el punto por sexo femenino); los umbrales sin el sexo son los que usa esta calculadora.',
  campos: [
    bool('ic', 'Insuficiencia cardiaca o disfunción ventricular izquierda'),
    bool('hta', 'Hipertensión arterial'),
    op('edad', 'Edad', [
      ['<65', '< 65 años', 0],
      ['65-74', '65–74 años', 1],
      ['>=75', '≥ 75 años', 2],
    ]),
    bool('dm', 'Diabetes mellitus'),
    bool('acv', 'ACV, AIT o tromboembolismo previo', 2),
    bool('vascular', 'Enfermedad vascular (IAM previo, enfermedad arterial periférica, placa aórtica)'),
    { id: 'sexo', tipo: 'sexo', etiqueta: 'Sexo', desdeContexto: 'sexo', ayuda: 'Sexo femenino suma 1' },
  ],
  calcular(v) {
    const total = sumaPuntos(calc, v) + (v.sexo === 'F' ? 1 : 0)
    const sinSexo = total - (v.sexo === 'F' ? 1 : 0)
    const [nivel, tramo, conducta] =
      sinSexo === 0
        ? (['bajo', 'riesgo bajo', 'No se recomienda anticoagulación por este score.'] as const)
        : sinSexo === 1
          ? (['intermedio', 'riesgo intermedio', 'Considerar anticoagulación oral (ESC 2020).'] as const)
          : (['alto', 'riesgo alto', 'Anticoagulación oral recomendada (ESC 2020).'] as const)
    return resultado(
      'CHA₂DS₂-VASc',
      total,
      pts(total),
      nivel,
      tramo,
      'ESC 2020: anticoagular con ≥ 2 en hombres o ≥ 3 en mujeres; considerar con 1 en hombres o 2 en mujeres. El sexo femenino por sí solo no es factor de riesgo.',
      `${conducta} Evaluar el riesgo de sangrado (HAS-BLED).`,
    )
  },
}
export default calc
