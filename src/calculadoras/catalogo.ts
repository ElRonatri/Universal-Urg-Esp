import type { Calculadora } from './tipos'

export const CATALOGO: Calculadora[] = []

export function calculadoraPorId(id: string): Calculadora | undefined {
  return CATALOGO.find((c) => c.id === id)
}
