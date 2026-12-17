import calc from './wells-tep'
import { ok } from './_test-utils'

it('FC + hemoptisis = 2,5 moderada / improbable', () => {
  const r = ok(calc, { fc: true, hemoptisis: true })
  expect(r.puntaje).toBe(2.5)
  expect(r.tramo).toBe('probabilidad moderada · TEP improbable')
})
it('TVP + TEP más probable = 6 moderada / probable', () => {
  const r = ok(calc, { tvp: true, tepProbable: true })
  expect(r.puntaje).toBe(6)
  expect(r.tramo).toBe('probabilidad moderada · TEP probable')
})
it('todos = 12,5 alta', () => {
  const r = ok(calc, {
    tvp: true,
    tepProbable: true,
    fc: true,
    inmovilizacion: true,
    previo: true,
    hemoptisis: true,
    cancer: true,
  })
  expect(r.puntaje).toBe(12.5)
  expect(r.tramo).toBe('probabilidad alta · TEP probable')
})
it('0 baja', () => expect(ok(calc, {}).tramo).toBe('probabilidad baja · TEP improbable'))
