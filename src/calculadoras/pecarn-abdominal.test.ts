import calc from './pecarn-abdominal'
import { ok } from './_test-utils'

it('sin predictores → muy bajo riesgo', () => expect(ok(calc, {}).nivel).toBe('bajo'))
it('vómitos → no es de muy bajo riesgo', () => expect(ok(calc, { vomitos: true }).nivel).toBe('intermedio'))
it('varios predictores', () =>
  expect(ok(calc, { pared: true, gcs: true, sensibilidad: true }).valorTexto).toBe(
    '3 predictor(es) presente(s)',
  ))
