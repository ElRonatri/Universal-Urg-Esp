import type { Calculadora } from './tipos'
import { bool, resultado, pts } from './_util'
import { sumaPuntos } from './evaluar'

const RIESGO = ['0,4 %', '0,9 %', '7 %', '11 %']

const calc: Calculadora = {
  id: 'rcri',
  nombre: 'Índice de riesgo cardiaco revisado (Lee)',
  categoria: 'adulto',
  tags: ['rcri', 'lee', 'riesgo quirurgico', 'preoperatorio', 'cirugia no cardiaca'],
  poblacion: 'Adultos ≥ 50 años estables en cirugía mayor no cardiaca electiva',
  fuentes: [
    {
      cita: 'Lee TH et al. Derivation and prospective validation of a simple index for prediction of cardiac risk of major noncardiac surgery. Circulation 1999;100:1043-1049',
      año: 1999,
    },
    {
      cita: 'Ford MK, Beattie WS, Wijeysundera DN. Systematic review: prediction of perioperative cardiac complications and mortality by the revised cardiac risk index. Ann Intern Med 2010;152:26-35',
      año: 2010,
    },
  ],
  revisado: false,
  nota: 'Discrimina peor en cirugía vascular y no predice bien la mortalidad (Ford 2010).',
  campos: [
    bool('cirugia', 'Cirugía de alto riesgo (intraperitoneal, intratorácica o vascular suprainguinal)'),
    bool('isquemica', 'Antecedente de cardiopatía isquémica'),
    bool('ic', 'Antecedente de insuficiencia cardiaca'),
    bool('acv', 'Antecedente de enfermedad cerebrovascular'),
    bool('insulina', 'Tratamiento preoperatorio con insulina'),
    bool('creatinina', 'Creatinina preoperatoria > 2,0 mg/dL'),
  ],
  calcular(v) {
    const t = sumaPuntos(calc, v)
    return resultado(
      'RCRI',
      t,
      pts(t),
      t === 0 ? 'bajo' : t === 1 ? 'intermedio' : 'alto',
      `complicación cardiaca mayor ≈ ${RIESGO[Math.min(t, 3)]}`,
      'Cohorte de validación: 0 factores 0,4 % · 1: 0,9 % · 2: 7 % · ≥ 3: 11 %.',
      '',
    )
  },
}
export default calc
