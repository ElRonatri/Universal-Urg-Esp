import { z } from 'zod'
import datosPatologias from '../data/patologias.json'
import datosPresentaciones from '../data/presentaciones-cl.json'
import {
  esquemaPatologia,
  esquemaPresentacion,
  type ItemEsquema,
  type Patologia,
  type Presentacion,
} from './esquema'

const PATOLOGIAS: Patologia[] = z.array(esquemaPatologia).parse(datosPatologias)
const PRESENTACIONES: Presentacion[] = z.array(esquemaPresentacion).parse(datosPresentaciones)

export function patologias(): Patologia[] {
  return PATOLOGIAS
}

export function patologia(id: string): Patologia | undefined {
  return PATOLOGIAS.find((p) => p.id === id)
}

export function presentaciones(): Presentacion[] {
  return PRESENTACIONES
}

export function presentacionesDe(pedmedId: string): Presentacion[] {
  return PRESENTACIONES.filter((p) => p.pedmedId === pedmedId)
}

/** Presentación por defecto del ítem: la indicada en el esquema o la primera chilena del fármaco. */
export function presentacionPorDefecto(item: ItemEsquema): Presentacion | null {
  if (item.dosis.tipo !== 'peso') return null
  const { presentacionId, pedmedId } = item.dosis
  if (presentacionId) return PRESENTACIONES.find((p) => p.id === presentacionId) ?? null
  return presentacionesDe(pedmedId)[0] ?? null
}
