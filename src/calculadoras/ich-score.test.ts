import calc from './ich-score'
import { ok } from './_test-utils'

// Mortalidades publicadas por Hemphill 2001.
it('0 → 0 %', () => expect(ok(calc, { gcs: '13-15' }).tramo).toBe('mortalidad a 30 días ≈ 0 %'))
it('3 → 72 %', () => expect(ok(calc, { gcs: '3-4', volumen: true }).tramo).toMatch('72 %'))
it('máximo 6', () =>
  expect(
    ok(calc, { gcs: '3-4', volumen: true, ventricular: true, infratentorial: true, edad: true }).puntaje,
  ).toBe(6))
it('6 → sin pacientes en la cohorte', () =>
  expect(
    ok(calc, { gcs: '3-4', volumen: true, ventricular: true, infratentorial: true, edad: true }).tramo,
  ).toMatch('sin pacientes'))
