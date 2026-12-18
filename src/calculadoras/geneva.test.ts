import calc from './geneva'
import { ok } from './_test-utils'

// Casos construidos desde los criterios (Le Gal 2006); límites de cada tramo.
it('3 → baja', () => expect(ok(calc, { fc: '<75', previo: true }).tramo).toBe('probabilidad baja'))
it('4 → intermedia', () =>
  expect(ok(calc, { fc: '<75', palpacion: true }).tramo).toBe('probabilidad intermedia'))
it('10 → intermedia', () => expect(ok(calc, { fc: '>=95', palpacion: true, edad: true }).puntaje).toBe(10))
it('11 → alta', () =>
  expect(ok(calc, { fc: '>=95', palpacion: true, hemoptisis: true })).toMatchObject({
    puntaje: 11,
    tramo: 'probabilidad alta',
  }))
