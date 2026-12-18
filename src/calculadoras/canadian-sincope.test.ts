import calc from './canadian-sincope'
import { ok } from './_test-utils'

// Categorías publicadas (CMAJ 2016, resumidas en AFP 2021).
it('−3 → muy bajo', () =>
  expect(ok(calc, { vasovagal: true, diagnostico: 'vasovagal' }).tramo).toMatch('muy bajo'))
it('0 → bajo', () => expect(ok(calc, { diagnostico: 'indeterminado' }).tramo).toMatch(/^riesgo bajo/))
it('1 → medio', () =>
  expect(ok(calc, { diagnostico: 'indeterminado', cardiopatia: true }).nivel).toBe('intermedio'))
it('4 → alto; 6 → muy alto', () => {
  expect(ok(calc, { diagnostico: 'cardiogenico', troponina: true }).tramo).toMatch(/^riesgo alto/)
  expect(ok(calc, { diagnostico: 'cardiogenico', troponina: true, qtc: true }).tramo).toMatch('muy alto')
})
