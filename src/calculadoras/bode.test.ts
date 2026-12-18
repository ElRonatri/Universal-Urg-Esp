import calc from './bode'
import { ok } from './_test-utils'

const base = { vef1: '>=65', caminata: '>=350', mmrc: '0-1', imc: '>21' }
it('0 → cuartil 1', () => expect(ok(calc, base).tramo).toMatch('cuartil 1'))
it('límites de cuartil', () => {
  expect(ok(calc, { ...base, vef1: '36-49' }).tramo).toMatch('cuartil 1')
  expect(ok(calc, { ...base, vef1: '<=35' }).tramo).toMatch('cuartil 2')
  expect(ok(calc, { ...base, vef1: '<=35', caminata: '150-249' }).tramo).toMatch('cuartil 3')
  expect(ok(calc, { ...base, vef1: '<=35', caminata: '<=149', imc: '<=21' }).tramo).toMatch('cuartil 4')
})
it('máximo 10', () =>
  expect(ok(calc, { vef1: '<=35', caminata: '<=149', mmrc: '4', imc: '<=21' }).puntaje).toBe(10))
