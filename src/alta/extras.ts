import { useSyncExternalStore } from 'react'

/** Fármaco agregado al alta desde "Fármacos por patología". Sin datos identificables. */
export type ExtraAlta = { id: string; diagnostico: string; linea: string }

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

/** Agrega la línea; devuelve false si ya estaba. */
export function agregarExtra(diagnostico: string, linea: string): boolean {
  const actual = cargar()
  if (actual.some((e) => e.linea === linea)) return false
  const id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`
  guardar([...actual, { id, diagnostico, linea }])
  return true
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
