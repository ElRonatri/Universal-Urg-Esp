import calc from './canadian-c-spine'
import { ok } from './_test-utils'

it('alto riesgo → imagen aunque rote', () =>
  expect(ok(calc, { edad: true, sentado: true, rota: true }).valorTexto).toBe('requiere imagen'))
it('sin factores de bajo riesgo → imagen', () => expect(ok(calc, { rota: true }).nivel).toBe('alto'))
it('bajo riesgo y no rota → imagen', () => expect(ok(calc, { sentado: true }).nivel).toBe('alto'))
it('bajo riesgo y rota → no requiere imagen', () =>
  expect(ok(calc, { sentado: true, rota: true })).toMatchObject({
    nivel: 'bajo',
    valorTexto: 'no requiere imagen',
  }))
