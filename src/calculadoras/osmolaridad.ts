import type { Calculadora } from './tipos'
import { num, resultado } from './_util'
import { formatear } from '../lib/numero'

const calc: Calculadora = {
  id: 'osmolaridad',
  nombre: 'Osmolaridad plasmática calculada y gap osmolar',
  categoria: 'general',
  tags: ['osmolaridad', 'osmolalidad', 'gap osmolar', 'alcoholes toxicos', 'metanol', 'etilenglicol'],
  poblacion: 'Adultos y niños',
  fuentes: [
    {
      cita: 'Kraut JA, Kurtz I. Toxic alcohol ingestions: clinical features, diagnosis, and management. Clin J Am Soc Nephrol 2008;3:208-225',
      año: 2008,
    },
  ],
  revisado: false,
  campos: [
    num('na', 'Sodio', 'mEq/L', 90, 200),
    num('glu', 'Glicemia', 'mg/dL', 10, 3000),
    num('bun', 'Nitrógeno ureico (BUN)', 'mg/dL', 1, 300, { ayuda: 'Si tiene urea: BUN = urea ÷ 2,14' }),
    num('medida', 'Osmolalidad medida', 'mOsm/kg', 150, 500, {
      opcional: true,
      ayuda: 'Para el gap osmolar',
    }),
  ],
  calcular(v) {
    const calc_ = 2 * Number(v.na) + Number(v.glu) / 18 + Number(v.bun) / 2.8
    const osm = Math.round(calc_)
    const gap = typeof v.medida === 'number' ? Math.round(v.medida - calc_) : null
    const alto = gap !== null && gap > 10
    return resultado(
      'Osmolaridad calculada',
      osm,
      `${osm} mOsm/L${gap !== null ? ` · gap osmolar ${formatear(gap)}` : ''}`,
      alto ? 'alto' : 'info',
      alto ? 'gap osmolar > 10' : 'osmolaridad = 2·Na + glicemia/18 + BUN/2,8',
      'Un gap osmolar elevado (> 10) sugiere osmoles no medidos, como alcoholes tóxicos; un gap normal no los descarta.',
      alto ? 'Considerar intoxicación por alcoholes tóxicos según el contexto.' : '',
    )
  },
}
export default calc
