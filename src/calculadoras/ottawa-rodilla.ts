import type { Calculadora } from './tipos'
import { bool, resultado } from './_util'

const CRIT = ['edad', 'rotula', 'perone', 'flexion', 'apoyo']

const calc: Calculadora = {
  id: 'ottawa-rodilla',
  nombre: 'Regla de Ottawa para rodilla',
  categoria: 'adulto',
  tags: ['rodilla', 'fractura', 'radiografia', 'ottawa', 'trauma'],
  poblacion: 'Adultos con trauma agudo de rodilla',
  fuentes: [
    {
      cita: 'Stiell IG et al. Prospective validation of a decision rule for the use of radiography in acute knee injuries. JAMA 1996;275:611-615',
      año: 1996,
    },
  ],
  revisado: false,
  campos: [
    bool('edad', 'Edad ≥ 55 años'),
    bool('rotula', 'Dolor aislado a la palpación de la rótula'),
    bool('perone', 'Dolor a la palpación de la cabeza del peroné'),
    bool('flexion', 'No logra flexionar la rodilla a 90°'),
    bool('apoyo', 'No puede apoyar (4 pasos) inmediatamente después del trauma ni en la urgencia'),
  ],
  calcular(v) {
    const si = CRIT.some((k) => v[k] === true)
    return resultado(
      'Ottawa rodilla',
      null,
      si ? 'radiografía de rodilla' : 'no requiere radiografía',
      si ? 'alto' : 'bajo',
      si ? 'indica radiografía' : 'sin criterios',
      'Cualquier criterio presente indica radiografía.',
      si ? 'Radiografía de rodilla.' : 'La regla no indica radiografía.',
    )
  },
}
export default calc
