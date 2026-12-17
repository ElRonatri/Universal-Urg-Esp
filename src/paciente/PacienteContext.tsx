import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import { PACIENTE_VACIO, type Paciente } from './modelo'

export const CLAVE_PACIENTE = 'urg:paciente:v1'

type Api = {
  paciente: Paciente
  actualizar(parcial: Partial<Paciente>): void
  nuevoPaciente(): void
}

const Ctx = createContext<Api | null>(null)

function leer(): Paciente {
  try {
    const crudo = localStorage.getItem(CLAVE_PACIENTE)
    if (!crudo) return PACIENTE_VACIO
    const p = JSON.parse(crudo)
    return { ...PACIENTE_VACIO, ...p }
  } catch {
    return PACIENTE_VACIO
  }
}

export function PacienteProvider({ children }: { children: ReactNode }) {
  const [paciente, setPaciente] = useState<Paciente>(leer)

  const actualizar = useCallback((parcial: Partial<Paciente>) => {
    setPaciente((prev) => {
      const sig = { ...prev, ...parcial, guardadoEn: Date.now() }
      try {
        localStorage.setItem(CLAVE_PACIENTE, JSON.stringify(sig))
      } catch {
        /* almacenamiento no disponible: se mantiene en memoria */
      }
      return sig
    })
  }, [])

  const nuevoPaciente = useCallback(() => {
    localStorage.removeItem(CLAVE_PACIENTE)
    setPaciente(PACIENTE_VACIO)
  }, [])

  const api = useMemo(() => ({ paciente, actualizar, nuevoPaciente }), [paciente, actualizar, nuevoPaciente])
  return <Ctx.Provider value={api}>{children}</Ctx.Provider>
}

export function usePaciente(): Api {
  const api = useContext(Ctx)
  if (!api) throw new Error('usePaciente fuera de PacienteProvider')
  return api
}
