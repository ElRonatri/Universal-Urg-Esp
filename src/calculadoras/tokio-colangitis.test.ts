import calc from './tokio-colangitis'
import { ok } from './_test-utils'

it('sin criterios → I', () => expect(ok(calc, {}).valorTexto).toBe('grado I'))
it('1 criterio de grado II → I', () => expect(ok(calc, { fiebre: true }).valorTexto).toBe('grado I'))
it('2 criterios → II', () => expect(ok(calc, { fiebre: true, edad: true }).valorTexto).toBe('grado II'))
it('disfunción orgánica → III', () => expect(ok(calc, { hep: true }).valorTexto).toBe('grado III'))
it('II y III juntos → III', () =>
  expect(ok(calc, { fiebre: true, edad: true, renal: true }).valorTexto).toBe('grado III'))
