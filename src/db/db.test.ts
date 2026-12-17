import { db, alternarFavorito, registrarReciente, listarRecientes, esFavorito } from './db'

beforeEach(async () => {
  await db.favoritos.clear()
  await db.recientes.clear()
})

it('alterna favorito', async () => {
  await alternarFavorito('heart')
  expect(await esFavorito('heart')).toBe(true)
  await alternarFavorito('heart')
  expect(await esFavorito('heart')).toBe(false)
})

it('recientes: máximo 8 y el último primero', async () => {
  for (let n = 0; n < 10; n++) await registrarReciente(`c${n}`, 1000 + n)
  const r = await listarRecientes()
  expect(r).toHaveLength(8)
  expect(r[0]).toBe('c9')
})

it('reciente repetido sube al primer lugar sin duplicarse', async () => {
  await registrarReciente('a', 1)
  await registrarReciente('b', 2)
  await registrarReciente('a', 3)
  expect(await listarRecientes()).toEqual(['a', 'b'])
})
