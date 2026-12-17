import calc from './ottawa-rodilla'
import { ok } from './_test-utils'

it('sin criterios', () => expect(ok(calc, {}).nivel).toBe('bajo'))
it('edad ≥ 55 → radiografía', () =>
  expect(ok(calc, { edad: true }).valorTexto).toBe('radiografía de rodilla'))
