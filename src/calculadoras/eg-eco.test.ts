import calc from './eg-eco'
import { ok } from './_test-utils'

// Casos aritméticos: EG actual = EG de la eco + días transcurridos; FPP = fecha eco − EG eco + 280.
it('eco 8+0 el 26-02-2026, hoy 12-03-2026 → 10+0', () =>
  expect(ok(calc, { fechaEco: '2026-02-26', sem: 8, dias: 0, hoy: '2026-03-12' }).valorTexto).toBe(
    '10 + 0 semanas · FPP 08-10-2026',
  ))
it('ecografía posterior a la fecha de cálculo avisa', () =>
  expect(ok(calc, { fechaEco: '2026-03-20', sem: 8, dias: 0, hoy: '2026-03-12' }).nivel).toBe('alto'))
