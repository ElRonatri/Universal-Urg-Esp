import type { Calculadora } from './tipos'
import { bool, resultado, pts } from './_util'
import { sumaPuntos } from './evaluar'

const calc: Calculadora = {
  id: 'has-bled',
  nombre: 'HAS-BLED',
  categoria: 'adulto',
  tags: ['sangrado', 'anticoagulacion', 'fibrilacion auricular', 'hemorragia'],
  poblacion: 'Adultos con fibrilación auricular en evaluación de anticoagulación',
  fuentes: [
    {
      cita: 'Pisters R et al. A novel user-friendly score (HAS-BLED) to assess 1-year risk of major bleeding in patients with atrial fibrillation. Chest 2010;138:1093-1100',
      año: 2010,
    },
  ],
  revisado: false,
  campos: [
    bool('hta', 'Hipertensión no controlada (PAS > 160 mmHg)'),
    bool('renal', 'Función renal alterada (diálisis, trasplante o creatinina ≥ 2,26 mg/dL)'),
    bool(
      'hepatica',
      'Función hepática alterada (cirrosis, o bilirrubina > 2× y transaminasas > 3× lo normal)',
    ),
    bool('acv', 'ACV previo'),
    bool('sangrado', 'Sangrado mayor previo o predisposición (anemia, trombocitopenia)'),
    bool('inr', 'INR lábil (tiempo en rango terapéutico < 60 %)'),
    bool('edad', 'Edad > 65 años'),
    bool('farmacos', 'Fármacos que aumentan el sangrado (antiagregantes, AINE)'),
    bool('alcohol', 'Alcohol ≥ 8 tragos por semana'),
  ],
  calcular(v) {
    const total = sumaPuntos(calc, v)
    const alto = total >= 3
    return resultado(
      'HAS-BLED',
      total,
      pts(total),
      alto ? 'alto' : 'bajo',
      alto ? 'riesgo de sangrado alto' : 'riesgo de sangrado bajo a moderado',
      '≥ 3 puntos: riesgo alto de sangrado mayor al año.',
      alto
        ? 'Un puntaje alto no contraindica por sí solo la anticoagulación: corregir los factores modificables y controlar más seguido.'
        : 'Corregir los factores de riesgo modificables.',
    )
  },
}
export default calc
