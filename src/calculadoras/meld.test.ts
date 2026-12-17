import calc from './meld'
import { ok } from './_test-utils'

// Casos construidos desde las fórmulas (Kamath 2001; Kim 2008).
it('valores normales → MELD 6', () =>
  expect(ok(calc, { bili: 1, inr: 1, cr: 1, na: 140 }).valorTexto).toBe('MELD 6 · MELD-Na 6'))
it('bili 3, INR 1,5, Cr 1,5, Na 130 → MELD 19, MELD-Na 24', () =>
  expect(ok(calc, { bili: 3, inr: 1.5, cr: 1.5, na: 130 }).valorTexto).toBe('MELD 19 · MELD-Na 24'))
it('diálisis fija la creatinina en 4', () =>
  expect(ok(calc, { bili: 1, inr: 1, cr: 1, na: 137, dialisis: true }).valorTexto).toBe(
    'MELD 20 · MELD-Na 20',
  ))
it('valores bajo 1 se llevan a 1', () =>
  expect(ok(calc, { bili: 0.4, inr: 0.9, cr: 0.5, na: 140 }).valorTexto).toBe('MELD 6 · MELD-Na 6'))
