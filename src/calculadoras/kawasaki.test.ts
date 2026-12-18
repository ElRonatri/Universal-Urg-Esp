import calc from './kawasaki'
import { ok } from './_test-utils'

const cuatro = { conjuntivas: true, boca: true, exantema: true, extremidades: true }
it('5 días y 4 criterios → clásico', () => expect(ok(calc, { dias: 5, ...cuatro }).tramo).toMatch('clásico'))
it('5 días y 2 criterios → incompleto', () =>
  expect(ok(calc, { dias: 5, boca: true, exantema: true }).nivel).toBe('intermedio'))
it('3 días → no cumple', () => expect(ok(calc, { dias: 3, ...cuatro }).nivel).toBe('info'))
it('4 días y 4 criterios → alto', () => expect(ok(calc, { dias: 4, ...cuatro }).nivel).toBe('alto'))
it('5 días y 3 criterios → incompleto; 1 criterio → no cumple', () => {
  expect(ok(calc, { dias: 5, boca: true, exantema: true, adenopatia: true }).nivel).toBe('intermedio')
  expect(ok(calc, { dias: 5, boca: true }).nivel).toBe('info')
})
