import calc from './bishop'
import { ok } from './_test-utils'

// Cortes de ACOG 2009 sobre el índice de Bishop 1964.
const min = {
  dilatacion: '0',
  borramiento: '0-30',
  estacion: '-3',
  consistencia: 'firme',
  posicion: 'posterior',
}
it('0 → desfavorable', () => expect(ok(calc, min).tramo).toBe('cuello desfavorable'))
it('6 → desfavorable (límite)', () =>
  expect(ok(calc, { ...min, dilatacion: '>=5', borramiento: '>=80' }).tramo).toBe('cuello desfavorable'))
it('7 → intermedio', () =>
  expect(ok(calc, { ...min, dilatacion: '>=5', borramiento: '>=80', posicion: 'media' }).tramo).toBe(
    'intermedio',
  ))
it('9 → favorable', () =>
  expect(ok(calc, { ...min, dilatacion: '>=5', borramiento: '>=80', estacion: '+1/+2' }).tramo).toBe(
    'cuello favorable',
  ))
