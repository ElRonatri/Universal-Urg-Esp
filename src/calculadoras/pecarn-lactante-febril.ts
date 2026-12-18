import type { Calculadora } from './tipos'
import { bool, resultado } from './_util'

const calc: Calculadora = {
  id: 'pecarn-lactante-febril',
  nombre: 'Regla PECARN del lactante febril (2019)',
  categoria: 'pediatria',
  tags: ['lactante febril', 'fiebre sin foco', 'infeccion bacteriana grave', 'procalcitonina', 'pecarn'],
  poblacion: 'Lactantes ≤ 60 días, febriles (≥ 38 °C), con buen aspecto',
  fuentes: [
    {
      cita: 'Kuppermann N et al. A clinical prediction rule to identify febrile infants 60 days and younger at low risk for serious bacterial infections. JAMA Pediatr 2019;173:342-351',
      año: 2019,
    },
  ],
  revisado: false,
  nota: 'No aplica a lactantes de mal aspecto. La sensibilidad fue menor en ≤ 28 días: muchos protocolos estudian completo a ese grupo. Ver también la guía AAP 2021.',
  campos: [
    bool('orina', 'Examen de orina alterado (leucocitos, esterasa o nitritos)'),
    bool('ran', 'Recuento absoluto de neutrófilos > 4.090/µL'),
    bool('pct', 'Procalcitonina > 1,71 ng/mL'),
  ],
  calcular(v) {
    const n = ['orina', 'ran', 'pct'].filter((k) => v[k] === true).length
    return resultado(
      'PECARN lactante febril',
      n,
      n ? `${n} criterio(s) de riesgo` : 'sin criterios de riesgo',
      n ? 'alto' : 'bajo',
      n ? 'no es de bajo riesgo de infección bacteriana grave' : 'bajo riesgo de infección bacteriana grave',
      'Bajo riesgo si orina normal, RAN ≤ 4.090/µL y procalcitonina ≤ 1,71 ng/mL.',
      n
        ? 'Manejo como lactante febril de riesgo no bajo según protocolo local.'
        : 'Puede evitar punción lumbar y antibióticos según protocolo, con seguimiento asegurado.',
    )
  },
}
export default calc
