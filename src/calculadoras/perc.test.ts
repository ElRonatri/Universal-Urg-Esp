import calc from './perc'
import { ok } from './_test-utils'

it('todo negativo con 49 años → negativo', () =>
  expect(ok(calc, { edad: 49 })).toMatchObject({ nivel: 'bajo', valorTexto: 'negativo' }))
it('50 años → positivo', () => expect(ok(calc, { edad: 50 }).valorTexto).toBe('positivo'))
it('SpO2 <95 → positivo', () => expect(ok(calc, { edad: 30, spo2: true }).valorTexto).toBe('positivo'))
