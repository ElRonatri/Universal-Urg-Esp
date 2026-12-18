import type { Calculadora } from './tipos'
import { bool, resultado, pts } from './_util'
import { sumaPuntos } from './evaluar'

const calc: Calculadora = {
  id: 'gps',
  nombre: 'Glasgow Prognostic Score (cáncer)',
  categoria: 'adulto',
  tags: ['gps', 'pronostico', 'cancer', 'pcr', 'albumina', 'oncologia'],
  poblacion: 'Adultos con cáncer',
  fuentes: [
    {
      cita: 'Forrest LM et al. Evaluation of cumulative prognostic scores based on the systemic inflammatory response in patients with inoperable non-small-cell lung cancer. Br J Cancer 2003;89:1028-1030',
      año: 2003,
    },
  ],
  revisado: false,
  nota: 'Versión original (GPS). En la versión modificada (mGPS) la albúmina solo suma si la PCR está elevada.',
  campos: [bool('pcr', 'PCR > 10 mg/L (> 1 mg/dL)'), bool('albumina', 'Albúmina < 35 g/L (< 3,5 g/dL)')],
  calcular(v) {
    const t = sumaPuntos(calc, v)
    return resultado(
      'GPS',
      t,
      pts(t),
      'info',
      `GPS ${t}`,
      '0: ninguna alteración · 1: una · 2: PCR elevada e hipoalbuminemia. A mayor puntaje, menor supervivencia.',
      '',
    )
  },
}
export default calc
