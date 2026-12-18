import calc from './apri'
import { ok } from './_test-utils'

// (80/40) / 100 × 100 = 2,0.
it('2,0', () =>
  expect(ok(calc, { ast: 80, astLsn: 40, plaq: 100 })).toMatchObject({
    valorTexto: '2',
    nivel: 'intermedio',
  }))
it('> 2 → cirrosis probable', () =>
  expect(ok(calc, { ast: 120, astLsn: 40, plaq: 100 }).tramo).toMatch('cirrosis probable'))
it('< 0,5', () => expect(ok(calc, { ast: 30, astLsn: 40, plaq: 250 }).nivel).toBe('bajo'))
