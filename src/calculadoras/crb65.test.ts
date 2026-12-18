import calc from './crb65'
import { ok } from './_test-utils'

it('0 → bajo', () => expect(ok(calc, {}).nivel).toBe('bajo'))
it('2 → intermedio', () => expect(ok(calc, { edad: true, fr: true }).nivel).toBe('intermedio'))
it('3 → alto', () => expect(ok(calc, { edad: true, fr: true, pa: true }).nivel).toBe('alto'))
it('1 → intermedio; 4 → alto', () => {
  expect(ok(calc, { edad: true }).nivel).toBe('intermedio')
  expect(ok(calc, { edad: true, fr: true, pa: true, confusion: true }).puntaje).toBe(4)
})
