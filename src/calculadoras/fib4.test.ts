import calc from './fib4'
import { ok } from './_test-utils'

// 50 × 40 / (200 × √25) = 2,0.
it('indeterminado', () =>
  expect(ok(calc, { edad: 50, ast: 40, alt: 25, plaq: 200 })).toMatchObject({
    valorTexto: '2',
    nivel: 'intermedio',
  }))
it('< 1,45', () => expect(ok(calc, { edad: 40, ast: 20, alt: 25, plaq: 250 }).nivel).toBe('bajo'))
it('> 3,25', () => expect(ok(calc, { edad: 60, ast: 80, alt: 36, plaq: 100 }).nivel).toBe('alto'))
