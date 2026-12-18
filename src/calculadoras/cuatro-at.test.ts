import calc from './cuatro-at'
import { ok } from './_test-utils'

// Cortes publicados del 4AT (Bellelli 2014).
const base = { alerta: 'normal', amt4: '0', atencion: '0', cambio: 'no' }
it('0 → improbable', () => expect(ok(calc, base).nivel).toBe('bajo'))
it('3 → deterioro cognitivo', () =>
  expect(ok(calc, { ...base, amt4: '2', atencion: '1' }).nivel).toBe('intermedio'))
it('4 → posible delirium', () => expect(ok(calc, { ...base, cambio: 'si' }).nivel).toBe('alto'))
