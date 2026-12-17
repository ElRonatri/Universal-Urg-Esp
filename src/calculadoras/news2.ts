import type { Calculadora, Valores } from './tipos'
import { op, resultado, pts } from './_util'

function frPts(fr: number) {
  if (fr <= 8) return 3
  if (fr <= 11) return 1
  if (fr <= 20) return 0
  if (fr <= 24) return 2
  return 3
}
function spo2Pts(spo2: number, escala: string, conO2: boolean) {
  if (escala === '1') return spo2 <= 91 ? 3 : spo2 <= 93 ? 2 : spo2 <= 95 ? 1 : 0
  if (spo2 <= 83) return 3
  if (spo2 <= 85) return 2
  if (spo2 <= 87) return 1
  if (spo2 <= 92 || !conO2) return 0
  if (spo2 <= 94) return 1
  if (spo2 <= 96) return 2
  return 3
}
function pasPts(pas: number) {
  if (pas <= 90) return 3
  if (pas <= 100) return 2
  if (pas <= 110) return 1
  if (pas <= 219) return 0
  return 3
}
function fcPts(fc: number) {
  if (fc <= 40) return 3
  if (fc <= 50) return 1
  if (fc <= 90) return 0
  if (fc <= 110) return 1
  if (fc <= 130) return 2
  return 3
}
function tempPts(t: number) {
  if (t <= 35.0) return 3
  if (t <= 36.0) return 1
  if (t <= 38.0) return 0
  if (t <= 39.0) return 1
  return 2
}

export function puntosNews2(v: Valores): number[] {
  const conO2 = v.o2 === 'o2'
  return [
    frPts(Number(v.fr)),
    spo2Pts(Number(v.spo2), String(v.escala), conO2),
    conO2 ? 2 : 0,
    pasPts(Number(v.pas)),
    fcPts(Number(v.fc)),
    v.conciencia === 'A' ? 0 : 3,
    tempPts(Number(v.temp)),
  ]
}

const calc: Calculadora = {
  id: 'news2',
  nombre: 'NEWS2',
  categoria: 'adulto',
  tags: ['signos vitales', 'deterioro', 'alerta temprana', 'sepsis'],
  poblacion: 'Adultos (≥16 años), no embarazadas',
  fuentes: [
    { cita: 'Royal College of Physicians. National Early Warning Score (NEWS) 2. London: RCP', año: 2017 },
  ],
  revisado: false,
  campos: [
    { id: 'fr', tipo: 'numero', etiqueta: 'Frecuencia respiratoria', unidad: 'rpm', min: 1, max: 80 },
    op('escala', 'Escala de SpO₂', [
      ['1', 'Escala 1 (habitual)', 0],
      ['2', 'Escala 2 (objetivo 88–92 %, p. ej. EPOC con hipercapnia)', 0],
    ]),
    { id: 'spo2', tipo: 'numero', etiqueta: 'SpO₂', unidad: '%', min: 50, max: 100 },
    op('o2', 'Oxígeno', [
      ['aire', 'Aire ambiental', 0],
      ['o2', 'O₂ suplementario', 2],
    ]),
    { id: 'pas', tipo: 'numero', etiqueta: 'PA sistólica', unidad: 'mmHg', min: 30, max: 300 },
    { id: 'fc', tipo: 'numero', etiqueta: 'Frecuencia cardíaca', unidad: 'lpm', min: 20, max: 250 },
    op('conciencia', 'Conciencia', [
      ['A', 'Alerta', 0],
      ['CVPU', 'Confusión nueva, voz, dolor o sin respuesta', 3],
    ]),
    { id: 'temp', tipo: 'numero', etiqueta: 'Temperatura', unidad: '°C', min: 30, max: 44 },
  ],
  calcular(v) {
    const p = puntosNews2(v)
    const total = p.reduce((a, b) => a + b, 0)
    const algun3 = p.some((x) => x === 3)
    if (total >= 7)
      return resultado(
        'NEWS2',
        total,
        pts(total),
        'alto',
        'riesgo alto',
        '≥7',
        'Respuesta de emergencia: evaluación inmediata por equipo competente en paciente crítico; monitorización continua.',
      )
    if (total >= 5)
      return resultado(
        'NEWS2',
        total,
        pts(total),
        'intermedio',
        'riesgo medio',
        '5–6',
        'Evaluación urgente por clínico competente; control al menos cada 1 h.',
      )
    if (algun3)
      return resultado(
        'NEWS2',
        total,
        pts(total),
        'intermedio',
        'riesgo bajo-medio (un parámetro en 3)',
        'Un parámetro con 3 puntos',
        'Evaluación urgente por médico.',
      )
    return resultado(
      'NEWS2',
      total,
      pts(total),
      'bajo',
      'riesgo bajo',
      '0–4',
      total === 0 ? 'Control mínimo cada 12 h.' : 'Control mínimo cada 4–6 h; evaluación por enfermería.',
    )
  },
}
export default calc
