import type { Calculadora } from './tipos'
import glasgow from './glasgow'
import heart from './heart'
import wellsTep from './wells-tep'
import perc from './perc'
import curb65 from './curb65'
import qsofa from './qsofa'
import news2 from './news2'
import alvarado from './alvarado'
import glasgowPed from './glasgow-ped'
import pecarnTec from './pecarn-tec'
import tal from './tal'
import westley from './westley'
import cockcroftGault from './cockcroft-gault'
import ckdEpi2021 from './ckd-epi-2021'
import hollidaySegar from './holliday-segar'

export const CATALOGO: Calculadora[] = [
  glasgow,
  heart,
  wellsTep,
  perc,
  curb65,
  qsofa,
  news2,
  alvarado,
  glasgowPed,
  pecarnTec,
  tal,
  westley,
  hollidaySegar,
  cockcroftGault,
  ckdEpi2021,
]

export function calculadoraPorId(id: string): Calculadora | undefined {
  return CATALOGO.find((c) => c.id === id)
}
