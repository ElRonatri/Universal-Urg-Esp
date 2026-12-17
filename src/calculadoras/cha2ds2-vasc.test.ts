import calc from './cha2ds2-vasc'
import { ok } from './_test-utils'

// Casos construidos desde los criterios (Lip 2010) y los umbrales de la ESC 2020.
it('mujer sin otros factores: 1 punto, riesgo bajo', () =>
  expect(ok(calc, { edad: '<65', sexo: 'F' })).toMatchObject({ puntaje: 1, nivel: 'bajo' }))
it('hombre con HTA: considerar', () =>
  expect(ok(calc, { edad: '<65', sexo: 'M', hta: true })).toMatchObject({ puntaje: 1, nivel: 'intermedio' }))
it('mujer con HTA: 2, considerar', () =>
  expect(ok(calc, { edad: '<65', sexo: 'F', hta: true })).toMatchObject({ puntaje: 2, nivel: 'intermedio' }))
it('hombre ≥ 75: 2, anticoagular', () =>
  expect(ok(calc, { edad: '>=75', sexo: 'M' })).toMatchObject({ puntaje: 2, nivel: 'alto' }))
it('máximo 9', () =>
  expect(
    ok(calc, { edad: '>=75', sexo: 'F', ic: true, hta: true, dm: true, acv: true, vascular: true }).puntaje,
  ).toBe(9))
