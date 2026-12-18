import calc from './na-corregido'
import { ok } from './_test-utils'

// Casos construidos desde los factores publicados (Katz 1973: 1,6; Hillier 1999: 2,4).
it('glicemia 600: +8 (Katz) y +12 (Hillier)', () =>
  expect(ok(calc, { na: 128, glu: 600 }).valorTexto).toBe('136 mEq/L (Katz) · 140 mEq/L (Hillier)'))
it('glicemia ≤ 100 no corrige', () => expect(ok(calc, { na: 140, glu: 90 }).puntaje).toBe(140))
