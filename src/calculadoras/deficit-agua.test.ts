import calc from './deficit-agua'
import { ok } from './_test-utils'

// Caso construido desde la fórmula de Adrogué y Madias 2000.
it('70 kg, Na 160, hombre: 42 × (160/140 − 1) = 6 L', () =>
  expect(ok(calc, { peso: 70, na: 160, fraccion: '0.6' })).toMatchObject({ puntaje: 6, valorTexto: '6 L' }))
it('mujer mayor usa 0,45', () => expect(ok(calc, { peso: 70, na: 154, fraccion: '0.45' }).puntaje).toBe(3.2))
