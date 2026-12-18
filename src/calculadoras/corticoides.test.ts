import calc from './corticoides'
import { ok } from './_test-utils'

it('40 mg prednisona ≈ 6 mg dexametasona', () =>
  expect(ok(calc, { desde: 'prednisona', dosis: 40, hacia: 'dexametasona' }).puntaje).toBeCloseTo(6))
it('100 mg hidrocortisona ≈ 25 mg prednisona', () =>
  expect(ok(calc, { desde: 'hidrocortisona', dosis: 100, hacia: 'prednisona' }).puntaje).toBeCloseTo(25))
it('metilprednisolona 4 → betametasona 0,6', () =>
  expect(ok(calc, { desde: 'metilprednisolona', dosis: 4, hacia: 'betametasona' }).valorTexto).toBe(
    '4 mg de metilprednisolona ≈ 0,6 mg de betametasona',
  ))
