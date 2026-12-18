import type { Calculadora } from './tipos'
import { bool, num, resultado } from './_util'
import { formatear } from '../lib/numero'

const calc: Calculadora = {
  id: 'years',
  nombre: 'Algoritmo YEARS (TEP)',
  categoria: 'adulto',
  tags: ['tep', 'years', 'dimero d', 'tromboembolismo pulmonar'],
  poblacion: 'Adultos con sospecha de TEP',
  fuentes: [
    {
      cita: 'van der Hulle T et al. Simplified diagnostic management of suspected pulmonary embolism (the YEARS study). Lancet 2017;390:289-297',
      año: 2017,
    },
  ],
  revisado: false,
  nota: 'Dímero D en ng/mL FEU (unidades equivalentes de fibrinógeno). Si su laboratorio informa en µg/mL, multiplique por 1000.',
  campos: [
    bool('tvp', 'Signos clínicos de TVP'),
    bool('hemoptisis', 'Hemoptisis'),
    bool('probable', 'TEP es el diagnóstico más probable'),
    num('dd', 'Dímero D', 'ng/mL FEU', 0, 100000),
  ],
  calcular(v) {
    const items = ['tvp', 'hemoptisis', 'probable'].filter((k) => v[k] === true).length
    const corte = items === 0 ? 1000 : 500
    const descarta = Number(v.dd) < corte
    return resultado(
      'YEARS',
      items,
      `${items} ítem(s) YEARS · corte de dímero D ${formatear(corte)} ng/mL`,
      descarta ? 'bajo' : 'alto',
      descarta ? 'TEP descartado por el algoritmo' : 'requiere angio-TC',
      '0 ítems: se descarta con dímero D < 1000 ng/mL · ≥ 1 ítem: se descarta con < 500 ng/mL.',
      descarta ? 'No requiere angio-TC según YEARS.' : 'Angio-TC de tórax.',
    )
  },
}
export default calc
