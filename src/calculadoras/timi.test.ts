import calc from './timi'
import { ok } from './_test-utils'

// Riesgos a 14 días publicados por Antman 2000.
it('0 → 4,7 %', () => expect(ok(calc, {}).interpretacion).toMatch('4,7 %'))
it('3 → 13,2 %', () => expect(ok(calc, { edad: true, aas: true, st: true }).interpretacion).toMatch('13,2 %'))
it('7 → 40,9 %, alto', () =>
  expect(
    ok(calc, { edad: true, fr: true, ec: true, aas: true, angina: true, st: true, marcadores: true }),
  ).toMatchObject({ puntaje: 7, tramo: 'riesgo a 14 días ≈ 40,9 %' }))
