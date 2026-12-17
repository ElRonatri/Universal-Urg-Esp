import { db } from '../db/db'
import {
  sembrarEjemplos,
  guardarPlantilla,
  duplicarPlantilla,
  eliminarPlantilla,
  exportarJSON,
  importarJSON,
} from './repositorio'
import { plantilla } from './_fixtures'

beforeEach(async () => {
  await db.plantillas.clear()
  await db.meta.clear()
})

it('la semilla carga 12 una sola vez', async () => {
  await sembrarEjemplos()
  await sembrarEjemplos()
  expect(await db.plantillas.count()).toBe(12)
})

it('un ejemplo borrado no reaparece', async () => {
  await sembrarEjemplos()
  await eliminarPlantilla('ej-oma')
  await sembrarEjemplos()
  expect(await db.plantillas.get('ej-oma')).toBeUndefined()
})

it('duplicar crea una copia que no es ejemplo', async () => {
  await sembrarEjemplos()
  const id = await duplicarPlantilla('ej-oma')
  const copia = await db.plantillas.get(id)
  expect(copia?.titulo).toBe('Otitis media aguda (copia)')
  expect(copia?.ejemplo).toBe(false)
  expect(id).not.toBe('ej-oma')
})

it('guardar valida y rechaza sin título', async () => {
  await expect(guardarPlantilla(plantilla({ titulo: ' ' }))).rejects.toThrow(/título/)
  expect(await db.plantillas.count()).toBe(0)
})

it('exportar e importar en base vacía restaura', async () => {
  await guardarPlantilla(plantilla({ id: 'x1', titulo: 'Mía' }))
  const json = await exportarJSON()
  await db.plantillas.clear()
  expect(await importarJSON(json)).toEqual({ agregadas: 1, copias: 0 })
  expect((await db.plantillas.get('x1'))?.titulo).toBe('Mía')
})

it('importar con id existente agrega copia sin pisar', async () => {
  await guardarPlantilla(plantilla({ id: 'x1', titulo: 'Mía' }))
  const json = JSON.stringify({
    formato: 'urgencias-plantillas',
    version: 1,
    plantillas: [plantilla({ id: 'x1', titulo: 'De colega' })],
  })
  expect(await importarJSON(json)).toEqual({ agregadas: 0, copias: 1 })
  expect((await db.plantillas.get('x1'))?.titulo).toBe('Mía')
  const titulos = (await db.plantillas.toArray()).map((p) => p.titulo)
  expect(titulos).toContain('De colega (importada)')
})

it.each([
  ['no es JSON', '{malo'],
  ['otro formato', JSON.stringify({ hola: 1 })],
  [
    'plantilla inválida',
    JSON.stringify({ formato: 'urgencias-plantillas', version: 1, plantillas: [{ id: 'z' }] }),
  ],
])('importar %s → error sin cambios', async (_n, json) => {
  await guardarPlantilla(plantilla({ id: 'x1' }))
  await expect(importarJSON(json)).rejects.toThrow()
  expect(await db.plantillas.count()).toBe(1)
})
