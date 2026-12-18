import calc from './curb65'
import { ok } from './_test-utils'

it('0 bajo', () => expect(ok(calc, { edad: 40 })).toMatchObject({ puntaje: 0, nivel: 'bajo' }))
it('2 moderado', () =>
  expect(ok(calc, { edad: 70, confusion: true })).toMatchObject({ puntaje: 2, nivel: 'intermedio' }))
it('3 grave', () =>
  expect(ok(calc, { edad: 70, confusion: true, fr: true })).toMatchObject({ puntaje: 3, nivel: 'alto' }))
it('4 menciona UCI', () =>
  expect(ok(calc, { edad: 70, confusion: true, fr: true, urea: true }).conducta).toMatch(/UCI/))
