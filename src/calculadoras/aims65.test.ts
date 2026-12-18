import calc from './aims65'
import { ok } from './_test-utils'

it('suma los 5 ítems', () =>
  expect(ok(calc, { albumina: true, inr: true, mental: true, pas: true, edad: true })).toMatchObject({
    puntaje: 5,
    nivel: 'info',
  }))
it('0', () => expect(ok(calc, {}).puntaje).toBe(0))
