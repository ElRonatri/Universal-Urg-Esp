import type { Calculadora } from './tipos'
import { num, resultado } from './_util'
import { formatear } from '../lib/numero'

const calc: Calculadora = {
  id: 'fena',
  nombre: 'Fracción excretada de sodio (FENa) y de urea',
  categoria: 'general',
  tags: ['fena', 'feurea', 'lesion renal aguda', 'prerrenal', 'necrosis tubular'],
  poblacion: 'Adultos con lesión renal aguda oligúrica',
  fuentes: [
    {
      cita: 'Espinel CH. The FENa test. Use in the differential diagnosis of acute renal failure. JAMA 1976;236:579-581',
      año: 1976,
    },
    {
      cita: 'Carvounis CP et al. Significance of the fractional excretion of urea in the differential diagnosis of acute renal failure. Kidney Int 2002;62:2223-2229',
      año: 2002,
    },
  ],
  revisado: false,
  nota: 'Los diuréticos aumentan la FENa: en ese caso usar la FEUrea. Misma unidad para creatinina en plasma y orina.',
  campos: [
    num('nap', 'Na plasmático', 'mmol/L', 100, 180),
    num('nau', 'Na urinario', 'mmol/L', 1, 300),
    num('crp', 'Creatinina plasmática', 'mg/dL', 0.1, 30),
    num('cru', 'Creatinina urinaria', 'mg/dL', 1, 1000),
    num('ureap', 'Urea o BUN plasmático', 'mg/dL', 1, 500, { opcional: true }),
    num('ureau', 'Urea o BUN urinario (misma medida)', 'mg/dL', 1, 5000, { opcional: true }),
  ],
  calcular(v) {
    const fena = ((Number(v.nau) * Number(v.crp)) / (Number(v.nap) * Number(v.cru))) * 100
    const hayUrea = v.ureap != null && v.ureau != null && v.ureap !== '' && v.ureau !== ''
    const feurea = hayUrea
      ? ((Number(v.ureau) * Number(v.crp)) / (Number(v.ureap) * Number(v.cru))) * 100
      : null
    const pre = fena < 1
    const unaSola = !hayUrea && [v.ureap, v.ureau].some((x) => x != null && x !== '')
    const txtUrea = unaSola
      ? ' · FEUrea no calculada: falta urea plasmática o urinaria'
      : feurea === null
        ? ''
        : ` · FEUrea ${formatear(feurea, 1)} % (${feurea <= 35 ? '≤ 35 %: sugiere prerrenal' : '> 35 %: sugiere causa renal'})`
    return resultado(
      'FENa',
      fena,
      `FENa ${formatear(fena, 2)} %${txtUrea}`,
      'info',
      pre
        ? 'FENa < 1 %: sugiere causa prerrenal'
        : 'FENa ≥ 1 %: sugiere causa renal (p. ej., necrosis tubular aguda)',
      'FENa < 1 % sugiere prerrenal (Espinel 1976). Con diuréticos, FEUrea ≤ 35 % sugiere prerrenal (Carvounis 2002).',
      '',
    )
  },
}
export default calc
