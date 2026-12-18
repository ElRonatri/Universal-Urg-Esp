import calc from './san-francisco-sincope'
import { ok } from './_test-utils'

it('sin criterios → bajo riesgo', () => expect(ok(calc, {}).nivel).toBe('bajo'))
it('hematocrito < 30 → no es bajo riesgo', () => expect(ok(calc, { hto: true }).nivel).toBe('alto'))
it('todos → 5', () =>
  expect(ok(calc, { ic: true, hto: true, ecg: true, disnea: true, pas: true }).puntaje).toBe(5))
