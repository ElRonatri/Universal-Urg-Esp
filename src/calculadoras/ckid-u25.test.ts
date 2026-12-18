import calc, { kappa } from './ckid-u25'
import { ok } from './_test-utils'

it('κ según la tabla de NIDDK', () => {
  expect(kappa('M', 12)).toBeCloseTo(39.0)
  expect(kappa('F', 12)).toBeCloseTo(36.1)
  expect(kappa('M', 18)).toBe(50.8)
  expect(kappa('F', 20)).toBe(41.4)
  expect(kappa('M', 15)).toBeCloseTo(39.0 * 1.045 ** 3)
  expect(kappa('F', 6)).toBeCloseTo(36.1 * 1.008 ** -6)
})
// Hombre de 12 años, 150 cm, creatinina 0,6: 39 × 1,5 / 0,6 = 97,5.
it('caso construido', () =>
  expect(ok(calc, { edad: 12, sexo: 'M', talla: 150, cr: 0.6 }).puntaje).toBeCloseTo(97.5))
it('κ en los cambios de tramo', () => {
  expect(kappa('M', 11.99)).toBeCloseTo(39.0, 1)
  expect(kappa('F', 11.99)).toBeCloseTo(36.1, 1)
  expect(kappa('M', 17.99)).toBeCloseTo(39.0 * 1.045 ** 5.99)
  expect(kappa('F', 17.99)).toBeCloseTo(36.1 * 1.023 ** 5.99)
})
