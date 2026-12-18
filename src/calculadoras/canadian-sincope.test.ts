import calc from './canadian-sincope'
import { ok } from './_test-utils'

// Categorías de CMAJ 2016: muy bajo ≤ −2, bajo −1 a 0, medio 1–3, alto 4–5, muy alto ≥ 6.
const i = { diagnostico: 'indeterminado' }
it('mínimo −3 → muy bajo', () =>
  expect(ok(calc, { vasovagal: true, diagnostico: 'vasovagal' })).toMatchObject({
    puntaje: -3,
    nivel: 'bajo',
  }))
it('−2 → muy bajo; −1 → bajo', () => {
  expect(ok(calc, { diagnostico: 'vasovagal' }).tramo).toMatch(/^riesgo muy bajo/)
  expect(ok(calc, { ...i, vasovagal: true }).tramo).toMatch(/^riesgo bajo/)
})
it('0 → bajo; 1 → medio', () => {
  expect(ok(calc, i).tramo).toMatch(/^riesgo bajo/)
  expect(ok(calc, { ...i, cardiopatia: true }).nivel).toBe('intermedio')
})
it('3 → medio; 4 → alto', () => {
  expect(ok(calc, { ...i, cardiopatia: true, pas: true }).tramo).toMatch(/^riesgo medio/)
  expect(ok(calc, { diagnostico: 'cardiogenico', troponina: true }).tramo).toMatch(/^riesgo alto/)
})
it('5 → alto; 6 → muy alto', () => {
  expect(ok(calc, { diagnostico: 'cardiogenico', troponina: true, eje: true }).tramo).toMatch(/^riesgo alto/)
  expect(ok(calc, { diagnostico: 'cardiogenico', troponina: true, qtc: true }).tramo).toMatch(
    /^riesgo muy alto/,
  )
})
it('el riesgo por categoría queda como TODO', () => expect(ok(calc, i).tramo).toMatch('[TODO]'))
