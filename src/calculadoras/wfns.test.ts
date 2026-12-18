import calc from './wfns'
import { ok } from './_test-utils'

// Grados definidos por la WFNS (1988).
it('15 → I', () => expect(ok(calc, { gcs: 15 }).valorTexto).toBe('grado I'))
it('14 con déficit → III; sin déficit → II', () => {
  expect(ok(calc, { gcs: 14, motor: true }).valorTexto).toBe('grado III')
  expect(ok(calc, { gcs: 13 }).valorTexto).toBe('grado II')
})
it('12 → IV; 6 → V', () => {
  expect(ok(calc, { gcs: 12 }).valorTexto).toBe('grado IV')
  expect(ok(calc, { gcs: 6 }).valorTexto).toBe('grado V')
})
it('15 con déficit no está definido', () => expect(ok(calc, { gcs: 15, motor: true }).puntaje).toBeNull())
it('7 → IV; 3 → V', () => {
  expect(ok(calc, { gcs: 7 }).valorTexto).toBe('grado IV')
  expect(ok(calc, { gcs: 3 }).valorTexto).toBe('grado V')
})
