import calc from './rcri'
import { ok } from './_test-utils'

// Tasas de la cohorte de validación de Lee 1999.
it('0 → 0,4 %', () => expect(ok(calc, {}).tramo).toMatch('0,4 %'))
it('1 → 0,9 %', () => expect(ok(calc, { ic: true }).tramo).toMatch('0,9 %'))
it('2 → 7 %', () => expect(ok(calc, { ic: true, acv: true }).tramo).toMatch('≈ 7 %'))
it('≥ 3 → 11 %', () =>
  expect(ok(calc, { ic: true, acv: true, insulina: true, creatinina: true }).tramo).toMatch('11 %'))
it('los 6 factores', () =>
  expect(
    ok(calc, { cirugia: true, isquemica: true, ic: true, acv: true, insulina: true, creatinina: true }),
  ).toMatchObject({ puntaje: 6, tramo: 'complicación cardiaca mayor ≈ 11 %' }))
