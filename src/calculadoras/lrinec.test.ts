import calc from './lrinec'
import { ok } from './_test-utils'

const base = { pcr: '<150', leucocitos: '<15', hb: '>13.5', na: '>=135', cr: '<=1.6', glucosa: '<=180' }
it('5 → bajo', () => expect(ok(calc, { ...base, pcr: '>=150', glucosa: '>180' }).nivel).toBe('bajo'))
it('6 → intermedio', () =>
  expect(ok(calc, { ...base, pcr: '>=150', leucocitos: '>25' }).nivel).toBe('intermedio'))
it('8 → alto', () =>
  expect(ok(calc, { ...base, pcr: '>=150', leucocitos: '>25', na: '<135' }).nivel).toBe('alto'))
it('máximo 13', () =>
  expect(
    ok(calc, { pcr: '>=150', leucocitos: '>25', hb: '<11', na: '<135', cr: '>1.6', glucosa: '>180' }).puntaje,
  ).toBe(13))
