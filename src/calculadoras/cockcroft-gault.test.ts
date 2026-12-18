import calc from './cockcroft-gault'
import { ok } from './_test-utils'

it('hombre 60 a, 72 kg, Cr 1 → 80', () =>
  expect(ok(calc, { edad: 60, peso: 72, cr: 1, sexo: 'M' }).puntaje).toBe(80))
it('mujer → 68', () => expect(ok(calc, { edad: 60, peso: 72, cr: 1, sexo: 'F' }).puntaje).toBe(68))
it('texto de ficha en mL/min', () =>
  expect(ok(calc, { edad: 60, peso: 72, cr: 1, sexo: 'M' }).textoFicha).toMatch(/80 mL\/min/))
