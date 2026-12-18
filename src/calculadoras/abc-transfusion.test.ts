import calc from './abc-transfusion'
import { ok } from './_test-utils'

it('1 → bajo', () => expect(ok(calc, { fast: true }).nivel).toBe('bajo'))
it('2 → transfusión masiva', () => expect(ok(calc, { fast: true, fc: true }).nivel).toBe('alto'))
