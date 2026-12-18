import type { Calculadora } from './tipos'
import { num, resultado } from './_util'
import { formatear } from '../lib/numero'

const calc: Calculadora = {
  id: 'apri',
  nombre: 'APRI (índice AST/plaquetas)',
  categoria: 'adulto',
  tags: ['apri', 'fibrosis hepatica', 'cirrosis', 'hepatitis c'],
  poblacion: 'Adultos con hepatitis C crónica',
  fuentes: [
    {
      cita: 'Wai CT et al. A simple noninvasive index can predict both significant fibrosis and cirrhosis in patients with chronic hepatitis C. Hepatology 2003;38:518-526',
      año: 2003,
    },
    {
      cita: 'WHO. Guidelines for the screening, care and treatment of persons with hepatitis C infection. Geneva: WHO, 2014 (cortes de APRI)',
      año: 2014,
    },
  ],
  revisado: false,
  campos: [
    num('ast', 'AST (GOT)', 'U/L', 1, 20000),
    num('astLsn', 'Límite superior normal de AST', 'U/L', 10, 200),
    num('plaq', 'Plaquetas', '×10³/µL', 1, 2000, { ayuda: 'Ej.: 150.000/µL = 150' }),
  ],
  calcular(v) {
    const a = Math.round((Number(v.ast) / Number(v.astLsn) / Number(v.plaq)) * 100 * 100) / 100
    const cirrosis =
      a > 2
        ? 'cirrosis probable (> 2,0)'
        : a <= 1
          ? 'cirrosis poco probable (≤ 1,0)'
          : 'cirrosis indeterminada (1,0–2,0)'
    const fibrosis =
      a > 1.5
        ? 'fibrosis significativa probable (> 1,5)'
        : a <= 0.5
          ? 'fibrosis significativa poco probable (≤ 0,5)'
          : 'fibrosis significativa indeterminada (0,5–1,5)'
    return resultado(
      'APRI',
      a,
      formatear(a, 2),
      a > 1.5 ? 'alto' : a <= 0.5 ? 'bajo' : 'intermedio',
      `${fibrosis}; ${cirrosis}`,
      'APRI = (AST / LSN) / plaquetas (×10³/µL) × 100. Fibrosis significativa: ≤ 0,5 / > 1,5. Cirrosis: ≤ 1,0 / > 2,0.',
      '',
    )
  },
}
export default calc
