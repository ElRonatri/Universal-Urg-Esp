import calc, { puntosFR } from './tal'
import { ok } from './_test-utils'

it('FR 50 a los 4 meses → 1', () => expect(puntosFR(50, 4)).toBe(1))
it('FR 50 a los 8 meses → 2', () => expect(puntosFR(50, 8)).toBe(2))
it('FR 40 a los 4 meses → 0', () => expect(puntosFR(40, 4)).toBe(0))
it('FR 71 a los 4 meses → 3', () => expect(puntosFR(71, 4)).toBe(3))
it('FR 61 a los 8 meses → 3', () => expect(puntosFR(61, 8)).toBe(3))
const v = (fr: number, sib: string, cia: string, ret: string) => ({
  edadMeses: 8,
  fr,
  sibilancias: sib,
  cianosis: cia,
  retraccion: ret,
})
it('5 leve', () =>
  expect(ok(calc, v(50, '1', '0', '2'))).toMatchObject({ puntaje: 5, tramo: 'obstrucción leve' }))
it('6 moderada', () =>
  expect(ok(calc, v(50, '2', '0', '2'))).toMatchObject({ puntaje: 6, tramo: 'obstrucción moderada' }))
it('9 grave', () =>
  expect(ok(calc, v(50, '3', '1', '3'))).toMatchObject({ puntaje: 9, tramo: 'obstrucción grave' }))
