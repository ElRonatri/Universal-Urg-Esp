import type { Calculadora } from './tipos'
import glasgow from './glasgow'
import heart from './heart'
import wellsTep from './wells-tep'
import perc from './perc'
import curb65 from './curb65'
import qsofa from './qsofa'
import news2 from './news2'
import alvarado from './alvarado'

export const CATALOGO: Calculadora[] = [glasgow, heart, wellsTep, perc, curb65, qsofa, news2, alvarado]

export function calculadoraPorId(id: string): Calculadora | undefined {
  return CATALOGO.find((c) => c.id === id)
}
