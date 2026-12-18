import calc from './kawasaki'
import { ok } from './_test-utils'

const cuatro = { conjuntivas: true, boca: true, exantema: true, extremidades: true }
it('5 días y 4 criterios → clásico', () => expect(ok(calc, { dias: 5, ...cuatro }).tramo).toMatch('clásico'))
it('5 días y 2 criterios → incompleto', () =>
  expect(ok(calc, { dias: 5, boca: true, exantema: true }).nivel).toBe('intermedio'))
it('3 días → no cumple', () => expect(ok(calc, { dias: 3, ...cuatro }).nivel).toBe('info'))
