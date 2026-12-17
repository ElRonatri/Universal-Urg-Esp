import calc from './eg-fur'
import { ok } from './_test-utils'
import { evaluar } from './evaluar'

// Casos construidos desde la regla FUR + 280 días (ACOG 2017).
it('FUR 01-01-2026 → FPP 08-10-2026', () =>
  expect(ok(calc, { fur: '2026-01-01', hoy: '2026-01-01' }).textoFicha).toBe(
    'EG por FUR: 0 + 0 semanas. FPP: 08-10-2026',
  ))
it('70 días → 10 + 0 semanas', () =>
  expect(ok(calc, { fur: '2026-01-01', hoy: '2026-03-12' }).valorTexto).toMatch(/^10 \+ 0 semanas/))
it('cruza años bisiestos', () =>
  expect(ok(calc, { fur: '2027-06-01', hoy: '2027-06-01' }).valorTexto).toBe(
    '0 + 0 semanas · FPP 07-03-2028',
  ))
it('FUR futura avisa', () => expect(ok(calc, { fur: '2026-02-01', hoy: '2026-01-01' }).nivel).toBe('alto'))
it('fecha inválida', () =>
  expect(evaluar(calc, { fur: '2026-02-30', hoy: '2026-03-01' }).estado).toBe('invalido'))
