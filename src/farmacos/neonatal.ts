import { useSyncExternalStore } from 'react'

/** EG y días postnatales: solo en memoria durante la sesión (no forman parte del paciente). */
type Neo = { egSemanas: number | null; diasPostnatales: number | null }
let estado: Neo = { egSemanas: null, diasPostnatales: null }
const oyentes = new Set<() => void>()

export function setNeonatal(parcial: Partial<Neo>) {
  estado = { ...estado, ...parcial }
  oyentes.forEach((f) => f())
}

export function leerNeonatal(): Neo {
  return estado
}

export function reiniciarNeonatal() {
  setNeonatal({ egSemanas: null, diasPostnatales: null })
}

export function useNeonatal(): Neo {
  return useSyncExternalStore(
    (f) => {
      oyentes.add(f)
      return () => oyentes.delete(f)
    },
    () => estado,
  )
}
