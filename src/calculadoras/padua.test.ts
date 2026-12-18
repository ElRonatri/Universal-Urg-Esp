import calc from './padua'
import { ok } from './_test-utils'

it('3 → bajo', () => expect(ok(calc, { cancer: true }).nivel).toBe('bajo'))
it('4 → alto', () => expect(ok(calc, { cancer: true, edad: true }).nivel).toBe('alto'))
it('máximo 20', () =>
  expect(
    ok(calc, {
      cancer: true,
      etv: true,
      movilidad: true,
      trombofilia: true,
      trauma: true,
      edad: true,
      icr: true,
      iam: true,
      infeccion: true,
      obesidad: true,
      hormonal: true,
    }).puntaje,
  ).toBe(20))
