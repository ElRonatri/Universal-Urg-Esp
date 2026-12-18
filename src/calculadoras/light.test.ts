import calc from './light'
import { ok } from './_test-utils'

const tras = { protPl: 2, protS: 7, ldhPl: 100, ldhS: 200, ldhLsn: 250 }
it('trasudado', () => expect(ok(calc, tras).tramo).toBe('trasudado (ningún criterio)'))
it('proteínas > 0,5 → exudado', () =>
  expect(ok(calc, { ...tras, protPl: 3.6 }).tramo).toBe('exudado (1 de 3 criterios)'))
it('límite exacto 0,5 no cuenta', () => expect(ok(calc, { ...tras, protPl: 3.5 }).puntaje).toBe(0))
it('LDH pleural > 2/3 del LSN', () => expect(ok(calc, { ...tras, ldhPl: 170, ldhS: 300 }).puntaje).toBe(1))
it('LDH P/S exactamente 0,6 y LDH pleural = 2/3 del LSN no cuentan', () =>
  expect(ok(calc, { ...tras, ldhPl: 120, ldhS: 200, ldhLsn: 180 }).puntaje).toBe(0))
it('razón 0,504 se redondea a 0,50 y no cuenta', () =>
  expect(ok(calc, { ...tras, protPl: 3.528 }).puntaje).toBe(0))
