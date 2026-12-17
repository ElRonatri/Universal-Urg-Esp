import type { Calculadora } from './tipos'
import { bool, resultado } from './_util'

const calc: Calculadora = {
  id: 'ottawa-tobillo',
  nombre: 'Reglas de Ottawa para tobillo y pie',
  categoria: 'adulto',
  tags: ['tobillo', 'pie', 'esguince', 'fractura', 'radiografia', 'ottawa'],
  poblacion: 'Adultos con trauma agudo de tobillo o pie',
  fuentes: [
    {
      cita: 'Stiell IG et al. Decision rules for the use of radiography in acute ankle injuries: refinement and prospective validation. JAMA 1993;269:1127-1132',
      año: 1993,
    },
  ],
  revisado: false,
  campos: [
    bool('dolorMaleolar', 'Dolor en la zona maleolar'),
    bool('lateral', 'Dolor óseo en el borde posterior o la punta del maléolo lateral (6 cm distales)'),
    bool('medial', 'Dolor óseo en el borde posterior o la punta del maléolo medial (6 cm distales)'),
    bool('dolorMedio', 'Dolor en la zona del mediopié'),
    bool('quinto', 'Dolor óseo en la base del 5.º metatarsiano'),
    bool('navicular', 'Dolor óseo en el navicular'),
    bool('apoyo', 'No puede apoyar (4 pasos) inmediatamente después del trauma ni en la urgencia'),
  ],
  calcular(v) {
    const tobillo = v.dolorMaleolar === true && (v.lateral === true || v.medial === true || v.apoyo === true)
    const pie = v.dolorMedio === true && (v.quinto === true || v.navicular === true || v.apoyo === true)
    const pedir = [tobillo && 'tobillo', pie && 'pie'].filter(Boolean).join(' y ')
    return resultado(
      'Ottawa tobillo/pie',
      null,
      pedir ? `radiografía de ${pedir}` : 'no requiere radiografía',
      pedir ? 'alto' : 'bajo',
      pedir ? `indica radiografía de ${pedir}` : 'sin criterios',
      'Radiografía si hay dolor en la zona y dolor óseo en los puntos indicados o incapacidad de apoyo.',
      pedir ? `Radiografía de ${pedir}.` : 'La regla no indica radiografía.',
    )
  },
}
export default calc
