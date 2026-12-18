import calc from './bms'
import { ok } from './_test-utils'

it('0 → muy bajo riesgo', () => expect(ok(calc, {}).nivel).toBe('bajo'))
it('Gram positivo vale 2', () =>
  expect(ok(calc, { gram: true })).toMatchObject({ puntaje: 2, nivel: 'alto' }))
it('máximo 6', () =>
  expect(ok(calc, { gram: true, ranLcr: true, prot: true, ranSangre: true, convulsion: true }).puntaje).toBe(
    6,
  ))
