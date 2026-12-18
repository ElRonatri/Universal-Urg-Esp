import { useLiveQuery } from 'dexie-react-hooks'
import { z } from 'zod'
import { db } from '../db/db'
import { esquemaPlantilla, type Plantilla } from './esquema'
import { EJEMPLOS } from './ejemplos'

const CLAVE_SEMILLA = 'semilla-v1'
export const FORMATO = 'urgencias-plantillas'

const nuevoId = () => `p-${crypto.randomUUID()}`

/** Carga las plantillas de ejemplo una sola vez (si el usuario borra una, no reaparece). */
export async function sembrarEjemplos(): Promise<void> {
  await db.transaction('rw', db.plantillas, db.meta, async () => {
    if (await db.meta.get(CLAVE_SEMILLA)) return
    await db.plantillas.bulkPut(EJEMPLOS)
    await db.meta.put({ clave: CLAVE_SEMILLA, valor: Date.now() })
  })
}

function validar(p: unknown): Plantilla {
  const r = esquemaPlantilla.safeParse(p)
  if (!r.success) throw new Error(r.error.issues.map((i) => i.message).join('; '))
  return r.data
}

export async function guardarPlantilla(p: Plantilla): Promise<void> {
  await db.plantillas.put(validar({ ...p, actualizadoEn: Date.now() }))
}

export async function duplicarPlantilla(id: string): Promise<string> {
  const p = await db.plantillas.get(id)
  if (!p) throw new Error('Plantilla no encontrada')
  const copia = {
    ...p,
    id: nuevoId(),
    titulo: `${p.titulo} (copia)`,
    ejemplo: false,
    actualizadoEn: Date.now(),
  }
  await db.plantillas.put(copia)
  return copia.id
}

export async function eliminarPlantilla(id: string): Promise<void> {
  await db.plantillas.delete(id)
}

export function usePlantillas(): Plantilla[] {
  return useLiveQuery(() => db.plantillas.orderBy('titulo').toArray(), [], [])
}

export function usePlantilla(id: string | undefined): Plantilla | undefined | null {
  // null = cargando; undefined = no existe
  return useLiveQuery(async () => (id ? ((await db.plantillas.get(id)) ?? undefined) : undefined), [id], null)
}

export async function exportarJSON(): Promise<string> {
  const plantillas = await db.plantillas.toArray()
  return JSON.stringify(
    { formato: FORMATO, version: 1, exportadoEn: new Date().toISOString(), plantillas },
    null,
    2,
  )
}

const esquemaArchivo = z.object({
  formato: z.literal(FORMATO),
  version: z.literal(1),
  plantillas: z.array(z.unknown()),
})

/** Valida todo el archivo antes de escribir. Un id existente se agrega como copia. */
export async function importarJSON(texto: string): Promise<{ agregadas: number; copias: number }> {
  let crudo: unknown
  try {
    crudo = JSON.parse(texto)
  } catch {
    throw new Error('El archivo no es un JSON válido.')
  }
  const archivo = esquemaArchivo.safeParse(crudo)
  if (!archivo.success) throw new Error('El archivo no es una exportación de plantillas de esta app.')
  const plantillas = archivo.data.plantillas.map((p, i) => {
    try {
      return validar(p)
    } catch (e) {
      throw new Error(`Plantilla ${i + 1} inválida: ${(e as Error).message}`, { cause: e })
    }
  })
  let agregadas = 0
  let copias = 0
  await db.transaction('rw', db.plantillas, async () => {
    for (const p of plantillas) {
      if (await db.plantillas.get(p.id)) {
        await db.plantillas.put({ ...p, id: nuevoId(), titulo: `${p.titulo} (importada)` })
        copias++
      } else {
        await db.plantillas.put(p)
        agregadas++
      }
    }
  })
  return { agregadas, copias }
}
