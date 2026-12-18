import type { Calculadora } from './tipos'
import { bool, num, resultado } from './_util'

const calc: Calculadora = {
  id: 'wfns',
  nombre: 'Escala WFNS (HSA)',
  categoria: 'adulto',
  tags: ['hemorragia subaracnoidea', 'hsa', 'wfns', 'aneurisma'],
  poblacion: 'Adultos con hemorragia subaracnoidea',
  fuentes: [
    {
      cita: 'Report of World Federation of Neurological Surgeons Committee on a Universal Subarachnoid Hemorrhage Grading Scale (Drake CG). J Neurosurg 1988;68:985-986',
      año: 1988,
    },
  ],
  revisado: false,
  campos: [num('gcs', 'Glasgow', 'puntos', 3, 15), bool('motor', 'Déficit motor (hemiparesia o afasia)')],
  calcular(v) {
    const gcs = Number(v.gcs)
    const motor = v.motor === true
    const g = gcs === 15 ? (motor ? null : 1) : gcs >= 13 ? (motor ? 3 : 2) : gcs >= 7 ? 4 : 5
    if (g === null)
      return resultado(
        'WFNS',
        null,
        'no clasificable',
        'info',
        'GCS 15 con déficit motor no está definido en la escala',
        '',
        '',
      )
    return resultado(
      'WFNS',
      g,
      `grado ${['I', 'II', 'III', 'IV', 'V'][g - 1]}`,
      g <= 2 ? 'bajo' : g === 3 ? 'intermedio' : 'alto',
      'I: GCS 15 · II: 13–14 sin déficit · III: 13–14 con déficit · IV: 7–12 · V: 3–6',
      'A mayor grado, peor pronóstico.',
      '',
    )
  },
}
export default calc
