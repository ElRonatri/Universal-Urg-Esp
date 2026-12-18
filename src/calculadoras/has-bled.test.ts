import calc from './has-bled'
import { ok } from './_test-utils'

// Casos construidos desde los criterios (Pisters 2010); límite en 3.
it('2 → bajo', () => expect(ok(calc, { edad: true, hta: true }).nivel).toBe('bajo'))
it('3 → alto, no contraindica', () => {
  const r = ok(calc, { edad: true, hta: true, alcohol: true })
  expect(r).toMatchObject({ puntaje: 3, nivel: 'alto' })
  expect(r.conducta).toMatch(/no contraindica/)
})
