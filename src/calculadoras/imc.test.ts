import calc from './imc'
import { ok } from './_test-utils'

// 70 / 1,75² = 22,9.
it('normal', () =>
  expect(ok(calc, { peso: 70, talla: 175 })).toMatchObject({ valorTexto: '22,9 kg/m²', nivel: 'bajo' }))
it('límites OMS', () => {
  expect(ok(calc, { peso: 56.4, talla: 175 }).tramo).toMatch('bajo peso')
  expect(ok(calc, { peso: 76.6, talla: 175 }).tramo).toMatch('sobrepeso')
  expect(ok(calc, { peso: 92, talla: 175 }).tramo).toMatch('clase I')
  expect(ok(calc, { peso: 110, talla: 175 }).tramo).toMatch('clase II')
  expect(ok(calc, { peso: 123, talla: 175 }).tramo).toMatch('clase III')
})
it('valores exactos de corte', () => {
  // talla 200 cm: IMC = peso / 4.
  expect(ok(calc, { peso: 74, talla: 200 }).tramo).toMatch('normal')
  expect(ok(calc, { peso: 100, talla: 200 }).tramo).toMatch('sobrepeso')
  expect(ok(calc, { peso: 120, talla: 200 }).tramo).toMatch('clase I ')
  expect(ok(calc, { peso: 140, talla: 200 }).tramo).toMatch('clase II ')
  expect(ok(calc, { peso: 160, talla: 200 }).tramo).toMatch('clase III')
  expect(ok(calc, { peso: 99.84, talla: 200 }).tramo).toMatch('sobrepeso')
})
