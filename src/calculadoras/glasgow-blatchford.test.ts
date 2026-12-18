import calc from './glasgow-blatchford'
import { ok } from './_test-utils'

// Casos construidos desde los criterios (Blatchford 2000) y el corte ≤ 1 de la ESGE 2021.
const base = { urea: '<6.5', hb: 14, sexo: 'M', pas: '>=110' }
it('0 → muy bajo riesgo', () => expect(ok(calc, base)).toMatchObject({ puntaje: 0, nivel: 'bajo' }))
it('1 → muy bajo riesgo (límite)', () => expect(ok(calc, { ...base, melena: true }).nivel).toBe('bajo'))
it('2 → no es bajo', () => expect(ok(calc, { ...base, sincope: true }).nivel).toBe('intermedio'))
it('Hb por sexo: 11 g/dL suma 3 en hombre y 1 en mujer', () => {
  expect(ok(calc, { ...base, hb: 11 }).puntaje).toBe(3)
  expect(ok(calc, { ...base, hb: 11, sexo: 'F' }).puntaje).toBe(1)
})
it('máximo 23', () =>
  expect(
    ok(calc, {
      urea: '>=25',
      hb: 8,
      sexo: 'M',
      pas: '<90',
      fc: true,
      melena: true,
      sincope: true,
      hepatica: true,
      ic: true,
    }).puntaje,
  ).toBe(23))

it('límites de Hb en hombre: 13 → 0, 12 → 1, 10 → 3, 9,9 → 6', () => {
  expect(ok(calc, { ...base, hb: 13 }).puntaje).toBe(0)
  expect(ok(calc, { ...base, hb: 12 }).puntaje).toBe(1)
  expect(ok(calc, { ...base, hb: 10 }).puntaje).toBe(3)
  expect(ok(calc, { ...base, hb: 9.9 }).puntaje).toBe(6)
})
it('límites de Hb en mujer: 12 → 0, 10 → 1, 9,9 → 6', () => {
  expect(ok(calc, { ...base, sexo: 'F', hb: 12 }).puntaje).toBe(0)
  expect(ok(calc, { ...base, sexo: 'F', hb: 10 }).puntaje).toBe(1)
  expect(ok(calc, { ...base, sexo: 'F', hb: 9.9 }).puntaje).toBe(6)
})
it('puntos por banda de urea', () =>
  expect(
    ['<6.5', '6.5-8', '8-10', '10-25', '>=25'].map((u) => ok(calc, { ...base, urea: u }).puntaje),
  ).toEqual([0, 2, 3, 4, 6]))
