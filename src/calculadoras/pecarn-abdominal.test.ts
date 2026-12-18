import calc from './pecarn-abdominal'
import { ok } from './_test-utils'

it('sin predictores → muy bajo riesgo', () => expect(ok(calc, {}).nivel).toBe('bajo'))
it('vómitos → no es de muy bajo riesgo', () => expect(ok(calc, { vomitos: true }).nivel).toBe('intermedio'))
