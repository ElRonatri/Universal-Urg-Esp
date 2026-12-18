import type { Campo, CalcResultado, Nivel } from './tipos'
import { formatear } from '../lib/numero'

export const op = (
  id: string,
  etiqueta: string,
  opciones: [string, string, number][],
  ayuda?: string,
): Campo => ({
  id,
  tipo: 'opciones',
  etiqueta,
  opciones: opciones.map(([valor, et, puntos]) => ({ valor, etiqueta: et, puntos })),
  ...(ayuda ? { ayuda } : {}),
})

export const bool = (id: string, etiqueta: string, puntos = 1, ayuda?: string): Campo => ({
  id,
  tipo: 'booleano',
  etiqueta,
  puntos,
  ...(ayuda ? { ayuda } : {}),
})

export function resultado(
  nombre: string,
  puntaje: number | null,
  valorTexto: string,
  nivel: Nivel,
  tramo: string,
  interpretacion: string,
  conducta: string,
  textoFicha?: string,
): CalcResultado {
  return {
    puntaje,
    valorTexto,
    nivel,
    tramo,
    interpretacion,
    conducta,
    textoFicha: textoFicha ?? `${nombre} ${valorTexto}: ${tramo}`,
  }
}

export const pts = (n: number) => `${formatear(n, 1)} ${n === 1 ? 'punto' : 'puntos'}`

export const num = (
  id: string,
  etiqueta: string,
  unidad: string,
  min: number,
  max: number,
  extra: Partial<Extract<Campo, { tipo: 'numero' }>> = {},
): Campo => ({ id, tipo: 'numero', etiqueta, unidad, min, max, ...extra })

/** Fecha 'AAAA-MM-DD' → días desde la época (UTC), para restar fechas sin husos horarios. */
export function diaUTC(s: string): number {
  const [a, m, d] = s.split('-').map(Number)
  return Date.UTC(a, m - 1, d) / 86_400_000
}

/** Días (época UTC) → 'DD-MM-AAAA'. */
export function fechaChile(dias: number): string {
  const d = new Date(dias * 86_400_000)
  const p = (n: number) => String(n).padStart(2, '0')
  return `${p(d.getUTCDate())}-${p(d.getUTCMonth() + 1)}-${d.getUTCFullYear()}`
}

/** Días → '12 + 3 semanas'. */
export const semanasDias = (dias: number) => `${Math.floor(dias / 7)} + ${dias % 7} semanas`
