import type { Calculadora } from './tipos'
import { bool, resultado } from './_util'

const SIGNOS: [string, string][] = [
  ['elasticidad', 'Disminución de la elasticidad de la piel'],
  ['llene', 'Llene capilar > 2 segundos'],
  ['aspecto', 'Mal aspecto general'],
  ['lagrimas', 'Ausencia de lágrimas'],
  ['respiracion', 'Respiración anormal'],
  ['mucosas', 'Mucosas secas'],
  ['ojos', 'Ojos hundidos'],
  ['pulso', 'Pulso radial anormal'],
  ['taquicardia', 'Taquicardia (FC > 150 lpm)'],
  ['diuresis', 'Disminución de la diuresis'],
]

const calc: Calculadora = {
  id: 'gorelick',
  nombre: 'Deshidratación (escala de Gorelick)',
  categoria: 'pediatria',
  tags: ['deshidratacion', 'gorelick', 'diarrea', 'gastroenteritis', 'vomitos'],
  poblacion: 'Niños de 1 mes a 5 años con diarrea o vómitos',
  fuentes: [
    {
      cita: 'Gorelick MH, Shaw KN, Murphy KO. Validity and reliability of clinical signs in the diagnosis of dehydration in children. Pediatrics 1997;99:e6',
      año: 1997,
    },
  ],
  revisado: false,
  nota: 'Subgrupo de 4 signos con rendimiento similar al total: llene capilar, lágrimas, mucosas y aspecto general.',
  campos: SIGNOS.map(([id, et]) => bool(id, et)),
  calcular(v) {
    const n = SIGNOS.filter(([id]) => v[id] === true).length
    const si = n >= 3
    return resultado(
      'Gorelick',
      n,
      `${n} de 10 signos`,
      si ? 'alto' : 'bajo',
      si ? 'sugiere deshidratación ≥ 5 %' : 'no sugiere deshidratación ≥ 5 %',
      '≥ 3 signos: sensibilidad 87 % y especificidad 82 % para un déficit ≥ 5 %.',
      'Plan de hidratación según la guía local y el estado clínico.',
    )
  },
}
export default calc
