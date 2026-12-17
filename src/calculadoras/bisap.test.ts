import calc from './bisap'
import { ok } from './_test-utils'

// Casos construidos desde los criterios (Wu 2008); corte en 3.
it('2 → menor riesgo', () => expect(ok(calc, { bun: true, edad: true }).nivel).toBe('bajo'))
it('3 → mayor riesgo', () =>
  expect(ok(calc, { bun: true, edad: true, sirs: true })).toMatchObject({ puntaje: 3, nivel: 'alto' }))
