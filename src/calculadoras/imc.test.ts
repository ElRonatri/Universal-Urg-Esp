import calc from './imc'
import { ok } from './_test-utils'

// 70 / 1,75² = 22,9.
it('normal', () =>
  expect(ok(calc, { peso: 70, talla: 175 })).toMatchObject({ valorTexto: '22,9 kg/m²', nivel: 'bajo' }))
it('límites OMS', () => {
  expect(ok(calc, { peso: 56.6, talla: 175 }).tramo).toMatch('bajo peso')
  expect(ok(calc, { peso: 76.6, talla: 175 }).tramo).toMatch('sobrepeso')
  expect(ok(calc, { peso: 92, talla: 175 }).tramo).toMatch('clase I')
  expect(ok(calc, { peso: 110, talla: 175 }).tramo).toMatch('clase II')
  expect(ok(calc, { peso: 123, talla: 175 }).tramo).toMatch('clase III')
})
