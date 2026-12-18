import calc from './maddrey'
import { ok } from './_test-utils'

// Caso construido: 4,6 × (20 − 12) + 5 = 41,8.
it('41,8 → grave', () =>
  expect(ok(calc, { tp: 20, control: 12, bili: 5 })).toMatchObject({ valorTexto: '41,8', nivel: 'alto' }))
it('31 → no grave', () => expect(ok(calc, { tp: 17, control: 12, bili: 8 }).nivel).toBe('bajo'))
