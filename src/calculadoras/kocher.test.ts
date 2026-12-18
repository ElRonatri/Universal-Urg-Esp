import calc from './kocher'
import { ok } from './_test-utils'

it('0 → < 0,2 %', () => expect(ok(calc, {}).tramo).toMatch('< 0,2 %'))
it('3 → 93,1 %', () =>
  expect(ok(calc, { carga: true, fiebre: true, vhs: true })).toMatchObject({
    nivel: 'alto',
    tramo: 'probabilidad de artritis séptica ≈ 93,1 %',
  }))
