import calc from './winter'
import { ok } from './_test-utils'

// HCO₃ 12 → 26 ± 2.
it('compensada', () =>
  expect(ok(calc, { hco3: 12, paco2: 27 })).toMatchObject({
    valorTexto: 'PaCO₂ esperada 24–28 mmHg',
    nivel: 'bajo',
  }))
it('acidosis respiratoria', () =>
  expect(ok(calc, { hco3: 12, paco2: 29 }).tramo).toMatch('acidosis respiratoria'))
it('alcalosis respiratoria', () =>
  expect(ok(calc, { hco3: 12, paco2: 23 }).tramo).toMatch('alcalosis respiratoria'))
it('HCO₃⁻ ≥ 22 → no corresponde', () => expect(ok(calc, { hco3: 24, paco2: 40 }).puntaje).toBeNull())
