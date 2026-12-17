import calc from './regla-nueves'
import { ok } from './_test-utils'

it('todas las zonas suman 100 %', () =>
  expect(ok(calc, Object.fromEntries(calc.campos.map((c) => [c.id, true]))).puntaje).toBe(100))
it('brazo y tronco anterior → 27 %', () =>
  expect(ok(calc, { brazoD: true, troncoA: true }).valorTexto).toBe('27 % SCQ'))
