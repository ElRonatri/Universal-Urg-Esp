import type { Calculadora } from './tipos'
import { bool, resultado, pts } from './_util'
import { sumaPuntos } from './evaluar'

const calc: Calculadora = {
  id: 'bms',
  nombre: 'Bacterial Meningitis Score',
  categoria: 'pediatria',
  tags: ['meningitis', 'meningitis bacteriana', 'pleocitosis', 'puncion lumbar', 'bms'],
  poblacion:
    'Niños de 29 días a 19 años con pleocitosis en LCR (≥ 10 leucocitos/µL), sin antibiótico previo a la punción',
  fuentes: [
    {
      cita: 'Nigrovic LE et al. Clinical prediction rule for identifying children with cerebrospinal fluid pleocytosis at very low risk of bacterial meningitis. JAMA 2007;297:52-60',
      año: 2007,
    },
  ],
  revisado: false,
  nota: 'No aplica a niños graves o con aspecto séptico, con antibiótico previo, púrpura, derivación ventricular o neurocirugía reciente, inmunosupresión u otra infección bacteriana que requiera antibiótico. Los 2 casos no detectados en la validación eran menores de 2 meses.',
  campos: [
    bool('gram', 'Gram del LCR positivo', 2),
    bool('ranLcr', 'Neutrófilos en LCR ≥ 1.000/µL'),
    bool('prot', 'Proteínas en LCR ≥ 80 mg/dL'),
    bool('ranSangre', 'Neutrófilos en sangre ≥ 10.000/µL'),
    bool('convulsion', 'Convulsión antes o al momento de la consulta'),
  ],
  calcular(v) {
    const t = sumaPuntos(calc, v)
    return resultado(
      'Bacterial Meningitis Score',
      t,
      pts(t),
      t === 0 ? 'bajo' : 'alto',
      t === 0 ? 'riesgo muy bajo de meningitis bacteriana (≈ 0,1 %)' : 'no es de muy bajo riesgo',
      'Sin ningún criterio, el riesgo de meningitis bacteriana fue ≈ 0,1 % en la validación (sensibilidad 98,3 %).',
      t === 0
        ? 'Muy bajo riesgo: puede considerarse manejo sin antibiótico parenteral según evaluación clínica y protocolo local.'
        : 'Manejo como posible meningitis bacteriana.',
    )
  },
}
export default calc
