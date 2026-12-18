import calc from './sirs'
import { ok } from './_test-utils'

it('1 → no cumple', () => expect(ok(calc, { fc: true }).nivel).toBe('bajo'))
it('2 → SIRS', () => expect(ok(calc, { fc: true, temp: true }).nivel).toBe('alto'))
