import calc from './ottawa-hsa'
import { ok } from './_test-utils'

it('sin criterios → descarta', () => expect(ok(calc, {}).nivel).toBe('bajo'))
it('cualquier criterio → estudiar', () =>
  expect(ok(calc, { edad: true }).tramo).toBe('no permite descartar HSA'))
