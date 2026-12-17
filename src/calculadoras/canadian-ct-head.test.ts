import calc from './canadian-ct-head'
import { ok } from './_test-utils'

it('sin criterios → no indica TC', () => expect(ok(calc, {}).nivel).toBe('bajo'))
it('edad ≥ 65 → alto riesgo', () => expect(ok(calc, { edad: true }).nivel).toBe('alto'))
it('mecanismo peligroso → riesgo medio', () => expect(ok(calc, { mecanismo: true }).nivel).toBe('intermedio'))
it('alto prevalece sobre medio', () =>
  expect(ok(calc, { mecanismo: true, vomitos: true }).nivel).toBe('alto'))
