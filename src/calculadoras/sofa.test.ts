import calc from './sofa'
import { ok } from './_test-utils'

// Casos construidos desde la tabla de Vincent 1996.
const normal = { resp: '>=400', plaq: '>=150', bili: '<1.2', cv: 'pam>=70', snc: '15', renal: '<1.2' }
it('normal → 0', () => expect(ok(calc, normal).puntaje).toBe(0))
it('2 puntos: total, sin semáforo', () =>
  expect(ok(calc, { ...normal, plaq: '<100' }).tramo).toMatch(/no es el cambio/))
it('máximo 24', () =>
  expect(
    ok(calc, { resp: '<100', plaq: '<20', bili: '>=12', cv: 'dopa>15', snc: '<6', renal: '>=5' }).puntaje,
  ).toBe(24))
