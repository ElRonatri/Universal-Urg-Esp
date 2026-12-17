import { useSyncExternalStore } from 'react'

/** Fármaco agregado al alta desde "Fármacos por patología". Sin datos identificables. */
export type ExtraAlta = {
  id: string
  /** Ítem del esquema; agregar de nuevo el mismo ítem reemplaza la línea anterior. */
  itemId?: string
  farmaco?: string
  diagnostico: string
  linea: string
  /** Huella de los datos del paciente usados para la línea (sin datos identificables). */
  firma?: string
}

export const CLAVE_EXTRAS = 'urg:alta-extra:v1'

let cache: ExtraAlta[] | null = null
const oyentes = new Set<() => void>()

function cargar(): ExtraAlta[] {
  if (cache) return cache
  try {
    const crudo = localStorage.getItem(CLAVE_EXTRAS)
    const v = crudo ? JSON.parse(crudo) : []
    cache = Array.isArray(v) ? v : []
  } catch {
    cache = []
  }
  return cache
}

function guardar(lista: ExtraAlta[]) {
  cache = lista
  try {
    if (lista.length) localStorage.setItem(CLAVE_EXTRAS, JSON.stringify(lista))
    else localStorage.removeItem(CLAVE_EXTRAS)
  } catch {
    /* almacenamiento no disponible: queda en memoria */
  }
  for (const f of oyentes) f()
}

export function leerExtras(): ExtraAlta[] {
  return cargar()
}

export type ResultadoAgregar = 'agregado' | 'actualizado' | 'igual'

/**
 * Agrega la línea al alta. Si el mismo ítem ya estaba, reemplaza su línea (p. ej. tras cambiar el peso).
 */
export function agregarExtra(
  diagnostico: string,
  linea: string,
  meta: { itemId?: string; farmaco?: string; firma?: string } = {},
): ResultadoAgregar {
  const actual = cargar()
  const previo = actual.find((e) => (meta.itemId ? e.itemId === meta.itemId : e.linea === linea))
  if (previo && previo.linea === linea && previo.firma === meta.firma) return 'igual'
  const id = previo?.id ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`
  const nuevo: ExtraAlta = { id, diagnostico, linea, ...meta }
  guardar(previo ? actual.map((e) => (e.id === previo.id ? nuevo : e)) : [...actual, nuevo])
  return previo ? 'actualizado' : 'agregado'
}

/** Huella de los datos del paciente que cambian la dosis o las alertas. */
export function firmaPaciente(
  p: {
    edad: unknown
    pesoKg: unknown
    pesoEstimado: unknown
    sexo: unknown
    embarazo: unknown
    lactancia: unknown
    alergias: unknown
    creatininaMgDl: unknown
  },
  medicacion: string[] = [],
): string {
  const { edad, pesoKg, pesoEstimado, sexo, embarazo, lactancia, alergias, creatininaMgDl } = p
  return JSON.stringify([
    edad,
    pesoKg,
    pesoEstimado,
    sexo,
    embarazo,
    lactancia,
    alergias,
    creatininaMgDl,
    [...medicacion].sort(),
  ])
}

/** Fármacos (por nombre) que aparecen más de una vez entre los agregados. */
export function farmacosRepetidosExtras(extras: ExtraAlta[]): string[] {
  const cuenta = new Map<string, number>()
  for (const e of extras) if (e.farmaco) cuenta.set(e.farmaco, (cuenta.get(e.farmaco) ?? 0) + 1)
  return [...cuenta].filter(([, n]) => n > 1).map(([f]) => f)
}

export function quitarExtra(id: string) {
  guardar(cargar().filter((e) => e.id !== id))
}

export function limpiarExtras() {
  guardar([])
}

function suscribir(f: () => void) {
  oyentes.add(f)
  return () => oyentes.delete(f)
}

export function useExtrasAlta(): ExtraAlta[] {
  return useSyncExternalStore(suscribir, cargar, cargar)
}

/** Solo para tests: olvida la caché en memoria. */
export function _reiniciarCache() {
  cache = null
}
