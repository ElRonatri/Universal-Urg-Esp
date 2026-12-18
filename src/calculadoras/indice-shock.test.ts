import calc from './indice-shock'
import { ok } from './_test-utils'

// Umbrales publicados por El Ayadi 2016.
it('80/120 → 0,67 bajo', () =>
  expect(ok(calc, { fc: 80, pas: 120 })).toMatchObject({ puntaje: 0.67, nivel: 'bajo' }))
it('90/100 → 0,9 derivación (límite)', () => expect(ok(calc, { fc: 90, pas: 100 }).nivel).toBe('intermedio'))
it('126/90 → 1,4 urgente', () => expect(ok(calc, { fc: 126, pas: 90 }).nivel).toBe('alto'))
it('136/80 → 1,7 crítico', () => expect(ok(calc, { fc: 136, pas: 80 }).nivel).toBe('critico'))
it('justo bajo cada umbral', () => {
  expect(ok(calc, { fc: 88, pas: 100 }).nivel).toBe('bajo')
  expect(ok(calc, { fc: 139, pas: 100 }).nivel).toBe('intermedio')
  expect(ok(calc, { fc: 169, pas: 100 }).nivel).toBe('alto')
})
