import calc from './anion-gap'
import { ok } from './_test-utils'

// Casos construidos desde la fórmula (Kraut 2007; corrección de Figge 1998).
it('sin albúmina', () =>
  expect(ok(calc, { na: 140, cl: 104, hco3: 24 })).toMatchObject({ puntaje: 12, valorTexto: '12 mEq/L' }))
it('corrige por albúmina 2 g/dL: + 5', () =>
  expect(ok(calc, { na: 140, cl: 104, hco3: 24, alb: 2 }).valorTexto).toBe(
    '12 mEq/L (corregido por albúmina: 17)',
  ))
