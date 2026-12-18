import calc from './ckd-epi-2021'
import { ok } from './_test-utils'

it('hombre 50 a Cr 1,0 → 92 G1', () =>
  expect(ok(calc, { edad: 50, cr: 1.0, sexo: 'M' })).toMatchObject({ puntaje: 92, tramo: 'G1' }))
it('mujer 50 a Cr 0,7 → 105', () => expect(ok(calc, { edad: 50, cr: 0.7, sexo: 'F' }).puntaje).toBe(105))
it('hombre 70 a Cr 2,0 → G3b', () => expect(ok(calc, { edad: 70, cr: 2.0, sexo: 'M' }).tramo).toBe('G3b'))
