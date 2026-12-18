import calc from './centor-mcisaac'
import { ok } from './_test-utils'

// Conductas por puntaje de McIsaac 2000.
it('adulto 50 años con fiebre → 0', () =>
  expect(ok(calc, { edad: '45+', fiebre: true })).toMatchObject({ puntaje: 0, nivel: 'bajo' }))
it('niño con fiebre y exudado → 3', () =>
  expect(ok(calc, { edad: '3-14', fiebre: true, exudado: true })).toMatchObject({
    puntaje: 3,
    nivel: 'intermedio',
  }))
it('≥ 4 → alto', () =>
  expect(ok(calc, { edad: '15-44', fiebre: true, exudado: true, tos: true, adenopatias: true }).nivel).toBe(
    'alto',
  ))
it('1 → bajo; 2 → intermedio; −1', () => {
  expect(ok(calc, { edad: '15-44', fiebre: true }).nivel).toBe('bajo')
  expect(ok(calc, { edad: '15-44', fiebre: true, tos: true }).nivel).toBe('intermedio')
  expect(ok(calc, { edad: '45+' }).puntaje).toBe(-1)
})
