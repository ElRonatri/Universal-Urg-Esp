import calc from './spesi'
import { ok } from './_test-utils'

it('0 → bajo riesgo', () => expect(ok(calc, {}).nivel).toBe('bajo'))
it('1 → alto riesgo', () => expect(ok(calc, { fc: true }).tramo).toBe('alto riesgo'))
it('máximo 6', () =>
  expect(
    ok(calc, { edad: true, cancer: true, cardiopulmonar: true, fc: true, pas: true, sat: true }).puntaje,
  ).toBe(6))
