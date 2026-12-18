import calc from './peso-predicho'
import { ok } from './_test-utils'

// Hombre 175 cm: 50 + 0,91 × 22,6 = 70,6 kg; Vt 6 mL/kg = 423 mL.
it('hombre 175 cm', () =>
  expect(ok(calc, { sexo: 'M', talla: 175 })).toMatchObject({
    valorTexto: '70,6 kg',
    tramo: 'Vt 6 mL/kg: 423 mL (rango 4–8 mL/kg: 282–565 mL)',
  }))
it('mujer 160 cm', () => expect(ok(calc, { sexo: 'F', talla: 160 }).valorTexto).toBe('52,4 kg'))
