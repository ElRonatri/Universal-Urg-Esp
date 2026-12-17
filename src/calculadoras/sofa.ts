import type { Calculadora } from './tipos'
import { op, resultado, pts } from './_util'
import { sumaPuntos } from './evaluar'

const calc: Calculadora = {
  id: 'sofa',
  nombre: 'SOFA',
  categoria: 'adulto',
  tags: ['sofa', 'sepsis', 'disfuncion organica', 'uci', 'sepsis-3'],
  poblacion: 'Adultos con sospecha de infección o falla orgánica',
  fuentes: [
    {
      cita: 'Vincent JL et al. The SOFA (Sepsis-related Organ Failure Assessment) score to describe organ dysfunction/failure. Intensive Care Med 1996;22:707-710',
      año: 1996,
    },
    {
      cita: 'Singer M et al. The Third International Consensus Definitions for Sepsis and Septic Shock (Sepsis-3). JAMA 2016;315:801-810',
      año: 2016,
    },
  ],
  revisado: false,
  nota: 'Sepsis-3: disfunción orgánica = aumento agudo ≥ 2 puntos sobre el basal (si no se conoce disfunción previa, se asume basal 0). Vasopresores en µg/kg/min por al menos 1 hora.',
  campos: [
    op('resp', 'PaO₂/FiO₂ (mmHg)', [
      ['>=400', '≥ 400', 0],
      ['<400', '< 400', 1],
      ['<300', '< 300 (o < 200 sin soporte ventilatorio)', 2],
      ['<200', '< 200 con soporte ventilatorio', 3],
      ['<100', '< 100 con soporte ventilatorio', 4],
    ]),
    op('plaq', 'Plaquetas (×10³/µL)', [
      ['>=150', '≥ 150', 0],
      ['<150', '< 150', 1],
      ['<100', '< 100', 2],
      ['<50', '< 50', 3],
      ['<20', '< 20', 4],
    ]),
    op('bili', 'Bilirrubina (mg/dL)', [
      ['<1.2', '< 1,2', 0],
      ['1.2-1.9', '1,2–1,9', 1],
      ['2-5.9', '2,0–5,9', 2],
      ['6-11.9', '6,0–11,9', 3],
      ['>=12', '≥ 12', 4],
    ]),
    op('cv', 'Cardiovascular', [
      ['pam>=70', 'PAM ≥ 70 mmHg', 0],
      ['pam<70', 'PAM < 70 mmHg', 1],
      ['dopa<=5', 'Dopamina ≤ 5 o dobutamina (cualquier dosis)', 2],
      ['dopa>5', 'Dopamina > 5, o adrenalina ≤ 0,1, o noradrenalina ≤ 0,1', 3],
      ['dopa>15', 'Dopamina > 15, o adrenalina > 0,1, o noradrenalina > 0,1', 4],
    ]),
    op('snc', 'Glasgow', [
      ['15', '15', 0],
      ['13-14', '13–14', 1],
      ['10-12', '10–12', 2],
      ['6-9', '6–9', 3],
      ['<6', '< 6', 4],
    ]),
    op('renal', 'Creatinina (mg/dL) o diuresis', [
      ['<1.2', '< 1,2', 0],
      ['1.2-1.9', '1,2–1,9', 1],
      ['2-3.4', '2,0–3,4', 2],
      ['3.5-4.9', '3,5–4,9 o diuresis < 500 mL/día', 3],
      ['>=5', '≥ 5,0 o diuresis < 200 mL/día', 4],
    ]),
  ],
  calcular(v) {
    const total = sumaPuntos(calc, v)
    return resultado(
      'SOFA',
      total,
      pts(total),
      'info',
      'puntaje total (no es el cambio respecto al basal)',
      'Con infección sospechada, un aumento ≥ 2 puntos define sepsis (Sepsis-3) y se asocia a mayor mortalidad.',
      'Comparar con el SOFA basal del paciente.',
    )
  },
}
export default calc
