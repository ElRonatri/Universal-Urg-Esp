import calc from './spesi'
import { ok } from './_test-utils'

it('0 → bajo riesgo', () => expect(ok(calc, {}).nivel).toBe('bajo'))
it('1 → alto riesgo', () => expect(ok(calc, { fc: true }).tramo).toBe('alto riesgo'))
