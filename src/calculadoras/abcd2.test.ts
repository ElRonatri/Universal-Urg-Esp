import calc from './abcd2'
import { ok } from './_test-utils'

// Riesgos a 2 días publicados por Johnston 2007; límites de tramo.
const base = { clinica: 'otra', duracion: '<10' }
it('3 → bajo', () => expect(ok(calc, { ...base, edad: true, pa: true, dm: true }).nivel).toBe('bajo'))
it('4 → moderado', () =>
  expect(ok(calc, { clinica: 'debilidad', duracion: '<10', edad: true, pa: true }).tramo).toBe(
    'riesgo moderado',
  ))
it('6 → alto', () =>
  expect(ok(calc, { clinica: 'debilidad', duracion: '>=60', edad: true, pa: true })).toMatchObject({
    puntaje: 6,
    nivel: 'alto',
  }))
