import calc from './news2'
import { ok } from './_test-utils'

const normal = { fr: 18, escala: '1', spo2: 97, o2: 'aire', pas: 120, fc: 80, conciencia: 'A', temp: 37 }
it('normal = 0 bajo', () => expect(ok(calc, normal)).toMatchObject({ puntaje: 0, nivel: 'bajo' }))
it('caso alto = 9', () =>
  expect(
    ok(calc, { fr: 22, escala: '1', spo2: 95, o2: 'o2', pas: 105, fc: 115, conciencia: 'A', temp: 38.5 }),
  ).toMatchObject({ puntaje: 9, nivel: 'alto' }))
it('un parámetro en 3 → bajo-medio', () => {
  const r = ok(calc, { ...normal, fr: 26 })
  expect(r).toMatchObject({ puntaje: 3, nivel: 'intermedio' })
  expect(r.tramo).toMatch(/bajo-medio/)
})
it.each([
  [8, 3],
  [9, 1],
  [12, 0],
  [20, 0],
  [21, 2],
  [25, 3],
])('FR %i → %i', (fr, pts) => expect(ok(calc, { ...normal, fr }).puntaje).toBe(pts))
it.each([
  [90, 'o2', 2],
  [94, 'o2', 3],
  [97, 'o2', 5],
  [95, 'aire', 0],
])('escala 2: SpO2 %i con %s → total %i (incluye 2 por O2)', (spo2, o2, total) =>
  expect(ok(calc, { ...normal, escala: '2', spo2, o2 }).puntaje).toBe(total),
)
