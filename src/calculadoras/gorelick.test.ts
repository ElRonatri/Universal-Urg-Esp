import calc from './gorelick'
import { ok } from './_test-utils'

// Corte publicado (Gorelick 1997): ≥ 3 signos para déficit ≥ 5 %.
it('2 signos → no sugiere', () => expect(ok(calc, { llene: true, lagrimas: true }).nivel).toBe('bajo'))
it('3 signos → sugiere ≥ 5 %', () =>
  expect(ok(calc, { llene: true, lagrimas: true, mucosas: true })).toMatchObject({
    puntaje: 3,
    nivel: 'alto',
  }))
