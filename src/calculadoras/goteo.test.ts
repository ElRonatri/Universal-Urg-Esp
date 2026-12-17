import calc from './goteo'
import { ok } from './_test-utils'

// Casos aritméticos.
it('100 mL/h con 20 gotas/mL → 33,3 gotas/min', () =>
  expect(ok(calc, { sentido: 'mlh', valor: 100, factor: '20' }).valorTexto).toBe('33,3 gotas/min'))
it('microgotero: gotas/min = mL/h', () =>
  expect(ok(calc, { sentido: 'gotas', valor: 42, factor: '60' }).puntaje).toBe(42))
it('20 gotas/min con 20 gotas/mL → 60 mL/h', () =>
  expect(ok(calc, { sentido: 'gotas', valor: 20, factor: '20' }).puntaje).toBe(60))
