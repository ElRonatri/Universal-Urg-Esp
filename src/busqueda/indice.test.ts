import { buscar, construirIndice } from './indice'
import { normalizar } from '../lib/texto'

const i = construirIndice()

it('glasgow encuentra adulto y pediátrico', () => {
  const ids = buscar(i, 'glasgow').map((x) => x.id)
  expect(ids).toEqual(expect.arrayContaining(['glasgow', 'glasgow-ped']))
})
it('tobillo no lanza error', () => expect(() => buscar(i, 'tobillo')).not.toThrow())
it('paracetamol incluye el fármaco', () => {
  const r = buscar(i, 'paracetamol')
  expect(r.some((x) => x.tipo === 'farmaco' && x.id === 'paracetamol')).toBe(true)
})
it('curb encuentra CURB-65', () => expect(buscar(i, 'curb')[0].id).toBe('curb65'))
it('busca por tag sin tildes', () => expect(buscar(i, 'dolor toracico').map((x) => x.id)).toContain('heart'))
it('varias palabras deben aparecer todas', () =>
  expect(buscar(i, 'glasgow lactante').map((x) => x.id)).toEqual(['glasgow-ped']))
it('consulta vacía devuelve []', () => expect(buscar(i, '  ')).toEqual([]))
it('normalizar quita tildes', () => expect(normalizar('Fármaco')).toBe('farmaco'))

it('incluye plantillas', async () => {
  const { EJEMPLOS } = await import('../plantillas/ejemplos')
  const r = buscar(construirIndice(EJEMPLOS), 'otitis')
  expect(r.some((x) => x.tipo === 'plantilla' && x.ruta === '#/alta/ej-oma')).toBe(true)
})
