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
