import calc from './mdrd'
import { ok } from './_test-utils'

// Caso construido: 175 × 1 × 50^−0,203 = 79,1; mujer × 0,742 = 58,7.
it('hombre 50 años, Cr 1', () =>
  expect(ok(calc, { cr: 1, edad: 50, sexo: 'M' }).puntaje).toBeCloseTo(79.1, 1))
it('mujer 50 años, Cr 1', () => expect(ok(calc, { cr: 1, edad: 50, sexo: 'F' }).puntaje).toBeCloseTo(58.7, 1))
it('> 60 se informa como > 60', () =>
  expect(ok(calc, { cr: 1, edad: 50, sexo: 'M' }).valorTexto).toBe('> 60 mL/min/1,73 m²'))
it('≤ 60 muestra el valor', () =>
  expect(ok(calc, { cr: 2, edad: 50, sexo: 'M' }).valorTexto).toBe('36 mL/min/1,73 m²'))
