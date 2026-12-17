import calc from './osmolaridad'
import { ok } from './_test-utils'

// Casos construidos desde la fórmula (Kraut y Kurtz 2008).
it('140 / 90 / 14 → 290', () => expect(ok(calc, { na: 140, glu: 90, bun: 14 }).puntaje).toBe(290))
it('gap osmolar 25: alto', () =>
  expect(ok(calc, { na: 140, glu: 90, bun: 14, medida: 315 })).toMatchObject({
    nivel: 'alto',
    valorTexto: '290 mOsm/L · gap osmolar 25',
  }))
it('gap 10 no es alto', () => expect(ok(calc, { na: 140, glu: 90, bun: 14, medida: 300 }).nivel).toBe('info'))
