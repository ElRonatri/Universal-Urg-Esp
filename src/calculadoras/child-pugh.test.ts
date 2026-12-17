import calc from './child-pugh'
import { ok } from './_test-utils'

// Casos construidos desde los criterios (Pugh 1973); límites de clase.
const A = { bili: '<2', alb: '>3.5', inr: '<1.7', ascitis: 'no', encefalopatia: 'no' }
it('5 → A', () => expect(ok(calc, A)).toMatchObject({ puntaje: 5, tramo: 'clase A' }))
it('6 → A', () => expect(ok(calc, { ...A, bili: '2-3' }).tramo).toBe('clase A'))
it('7 → B', () => expect(ok(calc, { ...A, bili: '>3' }).tramo).toBe('clase B'))
it('11 → C', () =>
  expect(ok(calc, { ...A, bili: '>3', alb: '<2.8', inr: '>2.3' })).toMatchObject({
    puntaje: 11,
    tramo: 'clase C',
  }))
