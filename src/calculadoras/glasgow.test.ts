import calc from './glasgow'
import { ok } from './_test-utils'

it('15 leve', () =>
  expect(ok(calc, { o: '4', v: '5', m: '6' })).toMatchObject({ puntaje: 15, tramo: 'leve' }))
it('12 moderado con texto de ficha', () => {
  const r = ok(calc, { o: '3', v: '4', m: '5' })
  expect(r).toMatchObject({ puntaje: 12, tramo: 'moderado' })
  expect(r.textoFicha).toBe('GCS 12 (O3 V4 M5): moderado')
})
it('8 grave', () =>
  expect(ok(calc, { o: '2', v: '2', m: '4' })).toMatchObject({
    puntaje: 8,
    tramo: 'grave',
    nivel: 'critico',
  }))
