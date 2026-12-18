import calc from './nexus'
import { ok } from './_test-utils'

it('ningún criterio → no requiere imagen', () => expect(ok(calc, {}).nivel).toBe('bajo'))
it('cualquier criterio → imagen', () =>
  expect(ok(calc, { intoxicacion: true }).tramo).toBe('requiere imagen'))
