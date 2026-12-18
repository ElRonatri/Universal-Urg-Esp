import calc from './gps'
import { ok } from './_test-utils'

it('0, 1 y 2', () => {
  expect(ok(calc, {}).puntaje).toBe(0)
  expect(ok(calc, { albumina: true }).puntaje).toBe(1)
  expect(ok(calc, { pcr: true, albumina: true }).tramo).toBe('GPS 2')
})
