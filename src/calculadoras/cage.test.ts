import calc from './cage'
import { ok } from './_test-utils'

it('1 → negativo', () => expect(ok(calc, { culpa: true }).nivel).toBe('bajo'))
it('2 → positivo', () => expect(ok(calc, { culpa: true, manana: true }).nivel).toBe('alto'))
