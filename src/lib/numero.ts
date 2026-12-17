/** Interpreta un número escrito con coma o punto decimal. Devuelve null si no es un número completo. */
export function parseNumero(s: string): number | null {
  const t = s.trim().replace(',', '.')
  if (!/^-?\d+(\.\d+)?$|^-?\.\d+$/.test(t)) return null
  return Number(t)
}

export function redondear(valor: number, decimales = 1): number {
  const f = 10 ** decimales
  return Math.round(valor * f) / f
}

/** Formatea un número con coma decimal (es-CL). */
export function formatear(valor: number, maxDecimales = 2): string {
  return valor.toLocaleString('es-CL', { maximumFractionDigits: maxDecimales })
}

/** "100 – 150 mg" o "100 mg" si ambos extremos coinciden. */
export function formatearRango(a: number, b: number, unidad: string): string {
  return a === b ? `${formatear(a)} ${unidad}` : `${formatear(a)} – ${formatear(b)} ${unidad}`
}
