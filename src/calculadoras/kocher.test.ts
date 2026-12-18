import calc from './kocher'
import { ok } from './_test-utils'

it('0 → < 0,2 %', () => expect(ok(calc, {}).tramo).toMatch('< 0,2 %'))
it('3 → 93,1 %', () =>
  expect(ok(calc, { carga: true, fiebre: true, vhs: true })).toMatchObject({
    nivel: 'info',
    tramo: 'probabilidad de artritis séptica ≈ 93,1 %',
  }))
it('1, 2 y 4', () => {
  expect(ok(calc, { fiebre: true }).tramo).toMatch('3,0 %')
  expect(ok(calc, { fiebre: true, vhs: true }).tramo).toMatch('40,0 %')
  expect(ok(calc, { carga: true, fiebre: true, vhs: true, leuco: true }).tramo).toMatch('99,6 %')
})
