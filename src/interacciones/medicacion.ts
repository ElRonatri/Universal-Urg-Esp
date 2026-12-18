import { useSyncExternalStore } from 'react'

/** Medicación actual del paciente (ids del catálogo de interacciones). Sin datos identificables. */
export const CLAVE_MEDICACION = 'urg:medicacion:v1'

let cache: string[] | null = null
const oyentes = new Set<() => void>()

function cargar(): string[] {
  if (cache) return cache
  try {
    const v = JSON.parse(localStorage.getItem(CLAVE_MEDICACION) ?? '[]')
    cache = Array.isArray(v) ? v.filter((x) => typeof x === 'string') : []
  } catch {
    cache = []
  }
  return cache
}

function guardar(lista: string[]) {
  cache = lista
  try {
    if (lista.length) localStorage.setItem(CLAVE_MEDICACION, JSON.stringify(lista))
    else localStorage.removeItem(CLAVE_MEDICACION)
  } catch {
    /* almacenamiento no disponible: queda en memoria */
  }
  for (const f of oyentes) f()
}

export function leerMedicacion(): string[] {
  return cargar()
}
export function agregarMedicamento(id: string) {
  if (!cargar().includes(id)) guardar([...cargar(), id])
}
export function quitarMedicamento(id: string) {
  guardar(cargar().filter((x) => x !== id))
}
export function limpiarMedicacion() {
  guardar([])
}

function suscribir(f: () => void) {
  oyentes.add(f)
  return () => oyentes.delete(f)
}
export function useMedicacion(): string[] {
  return useSyncExternalStore(suscribir, cargar, cargar)
}

/** Solo para tests. */
export function _reiniciarMedicacion() {
  cache = null
}
