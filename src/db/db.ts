import Dexie, { type EntityTable } from 'dexie'
import { useLiveQuery } from 'dexie-react-hooks'
import type { Plantilla } from '../plantillas/esquema'

/** Base local: preferencias y plantillas del usuario (nunca datos del paciente). */
class BaseUrgencias extends Dexie {
  favoritos!: EntityTable<{ id: string }, 'id'>
  recientes!: EntityTable<{ id: string; en: number }, 'id'>
  plantillas!: EntityTable<Plantilla, 'id'>
  meta!: EntityTable<{ clave: string; valor: unknown }, 'clave'>
  constructor() {
    super('urgencias-molina')
    this.version(1).stores({ favoritos: 'id', recientes: 'id, en' })
    this.version(2).stores({ plantillas: 'id, categoria, titulo', meta: 'clave' })
  }
}

export const db = new BaseUrgencias()
const MAX_RECIENTES = 8

export async function alternarFavorito(id: string): Promise<void> {
  if (await db.favoritos.get(id)) await db.favoritos.delete(id)
  else await db.favoritos.put({ id })
}

export async function esFavorito(id: string): Promise<boolean> {
  return Boolean(await db.favoritos.get(id))
}

export async function registrarReciente(id: string, en = Date.now()): Promise<void> {
  await db.transaction('rw', db.recientes, async () => {
    await db.recientes.put({ id, en })
    const sobrantes = await db.recientes.orderBy('en').reverse().offset(MAX_RECIENTES).primaryKeys()
    await db.recientes.bulkDelete(sobrantes)
  })
}

export async function listarRecientes(): Promise<string[]> {
  return (await db.recientes.orderBy('en').reverse().toArray()).map((r) => r.id)
}

export function useFavoritos(): string[] {
  return useLiveQuery(async () => (await db.favoritos.toArray()).map((f) => f.id), [], [])
}

export function useRecientes(): string[] {
  return useLiveQuery(listarRecientes, [], [])
}
