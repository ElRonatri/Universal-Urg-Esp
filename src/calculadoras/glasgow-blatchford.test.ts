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
