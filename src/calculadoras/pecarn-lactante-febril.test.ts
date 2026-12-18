import calc from './pecarn-lactante-febril'
import { ok } from './_test-utils'

it('sin criterios → bajo riesgo', () => expect(ok(calc, {}).nivel).toBe('bajo'))
it('procalcitonina alta → no bajo riesgo', () => expect(ok(calc, { pct: true }).nivel).toBe('alto'))
