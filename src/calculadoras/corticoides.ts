import type { Calculadora } from './tipos'
import { num, op, resultado } from './_util'
import { formatear } from '../lib/numero'

/** Dosis equivalente aproximada (mg), Liu 2013, tabla 1. */
const EQUIV: [string, string, number][] = [
  ['hidrocortisona', 'Hidrocortisona', 20],
  ['cortisona', 'Cortisona', 25],
  ['prednisona', 'Prednisona', 5],
  ['prednisolona', 'Prednisolona', 5],
  ['metilprednisolona', 'Metilprednisolona', 4],
  ['triamcinolona', 'Triamcinolona', 4],
  ['dexametasona', 'Dexametasona', 0.75],
  ['betametasona', 'Betametasona', 0.6],
]
const opciones = EQUIV.map(([v, e, mg]): [string, string, number] => [v, `${e} (${formatear(mg, 2)} mg)`, 0])

const calc: Calculadora = {
  id: 'corticoides',
  nombre: 'Equivalencia de corticoides sistémicos',
  categoria: 'general',
  tags: ['corticoides', 'equivalencia', 'prednisona', 'dexametasona', 'hidrocortisona', 'metilprednisolona'],
  poblacion: 'Adultos y niños (equivalencia de actividad glucocorticoide)',
  fuentes: [
    {
      cita: 'Liu D et al. A practical guide to the monitoring and management of the complications of systemic corticosteroid therapy. Allergy Asthma Clin Immunol 2013;9:30 (tabla 1, adaptada de NICE 2012)',
      año: 2013,
    },
  ],
  revisado: false,
  nota: 'Equivalencia aproximada de actividad glucocorticoide; no considera la actividad mineralocorticoide (alta en hidrocortisona y cortisona, mínima en dexametasona y betametasona) ni la duración de acción.',
  campos: [
    op('desde', 'Corticoide actual', opciones),
    num('dosis', 'Dosis', 'mg', 0.1, 5000),
    op('hacia', 'Convertir a', opciones),
  ],
  calcular(v) {
    const a = EQUIV.find(([id]) => id === v.desde)!
    const b = EQUIV.find(([id]) => id === v.hacia)!
    const mg = (Number(v.dosis) / a[2]) * b[2]
    return resultado(
      'Corticoides',
      mg,
      `${formatear(Number(v.dosis), 2)} mg de ${a[1].toLowerCase()} ≈ ${formatear(mg, 2)} mg de ${b[1].toLowerCase()}`,
      'info',
      'equivalencia glucocorticoide aproximada',
      'Dosis equivalentes: hidrocortisona 20 · cortisona 25 · prednisona y prednisolona 5 · metilprednisolona y triamcinolona 4 · dexametasona 0,75 · betametasona 0,6 mg.',
      'Verificar la dosis final según la indicación y la vía.',
    )
  },
}
export default calc
