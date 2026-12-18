import calc from './apri'
import { ok } from './_test-utils'

// (80/40) / 100 × 100 = 2,0.
it('2,0', () =>
  expect(ok(calc, { ast: 80, astLsn: 40, plaq: 100 })).toMatchObject({
    valorTexto: '2',
    nivel: 'alto',
  }))
it('> 2 → cirrosis probable', () =>
  expect(ok(calc, { ast: 120, astLsn: 40, plaq: 100 }).tramo).toMatch('cirrosis probable'))
it('< 0,5', () => expect(ok(calc, { ast: 30, astLsn: 40, plaq: 250 }).nivel).toBe('bajo'))
it('cortes exactos', () => {
  expect(ok(calc, { ast: 50, astLsn: 40, plaq: 250 }).nivel).toBe('bajo')
  expect(ok(calc, { ast: 40, astLsn: 40, plaq: 100 }).tramo).toMatch('cirrosis poco probable')
  expect(ok(calc, { ast: 60, astLsn: 40, plaq: 100 }).tramo).toMatch('fibrosis significativa indeterminada')
  expect(ok(calc, { ast: 64, astLsn: 40, plaq: 100 }).nivel).toBe('alto')
})
