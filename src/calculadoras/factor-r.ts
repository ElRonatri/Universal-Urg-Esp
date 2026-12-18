import type { Calculadora } from './tipos'
import { num, resultado } from './_util'
import { formatear } from '../lib/numero'

const calc: Calculadora = {
  id: 'factor-r',
  nombre: 'Factor R (patrón de daño hepático)',
  categoria: 'adulto',
  tags: ['factor r', 'dili', 'hepatotoxicidad', 'daño hepatico por farmacos', 'colestasis', 'hepatitis'],
  poblacion: 'Adultos con alteración de pruebas hepáticas',
  fuentes: [
    {
      cita: 'Bénichou C. Criteria of drug-induced liver disorders. Report of an international consensus meeting. J Hepatol 1990;11:272-276',
      año: 1990,
    },
    {
      cita: 'Chalasani NP et al. ACG Clinical Guideline: diagnosis and management of idiosyncratic drug-induced liver injury. Am J Gastroenterol 2021;116:878-898',
      año: 2021,
    },
  ],
  revisado: false,
  nota: 'Usar valores de la misma muestra, idealmente los primeros alterados.',
  campos: [
    num('alt', 'ALT (GPT)', 'U/L', 1, 20000),
    num('altLsn', 'Límite superior normal de ALT', 'U/L', 10, 200),
    num('fa', 'Fosfatasa alcalina', 'U/L', 1, 5000),
    num('faLsn', 'Límite superior normal de fosfatasa alcalina', 'U/L', 30, 500),
  ],
  calcular(v) {
    const xAlt = Number(v.alt) / Number(v.altLsn)
    const xFa = Number(v.fa) / Number(v.faLsn)
    const r = Math.round((xAlt / xFa) * 10) / 10
    const tramo =
      xAlt <= 2 && xFa <= 2
        ? 'no cumple criterio de lesión hepática (ALT y FA ≤ 2 × LSN)'
        : r >= 5
          ? 'hepatocelular (R ≥ 5)'
          : r <= 2
            ? 'colestásico (R ≤ 2)'
            : 'mixto (R entre 2 y 5)'
    return resultado(
      'Factor R',
      r,
      `R = ${formatear(r, 1)}`,
      'info',
      tramo,
      'Aplica si ALT o FA > 2 × LSN. R = (ALT / LSN) ÷ (FA / LSN). ≥ 5: hepatocelular · ≤ 2: colestásico · entre 2 y 5: mixto.',
      '',
    )
  },
}
export default calc
