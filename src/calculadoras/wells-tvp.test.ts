import calc from './wells-tvp'
import { ok } from './_test-utils'

// Casos construidos desde los criterios (Wells 2003).
it('0 → improbable', () => expect(ok(calc, {})).toMatchObject({ puntaje: 0, tramo: 'TVP improbable' }))
it('1 → improbable (límite)', () => expect(ok(calc, { cancer: true }).tramo).toBe('TVP improbable'))
it('2 → probable (límite)', () => expect(ok(calc, { cancer: true, pierna: true }).tramo).toBe('TVP probable'))
it('diagnóstico alternativo resta 2', () =>
  expect(ok(calc, { cancer: true, pierna: true, alternativo: true }).puntaje).toBe(0))
