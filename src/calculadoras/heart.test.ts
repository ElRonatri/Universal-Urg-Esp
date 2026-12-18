import calc from './heart'
import { ok } from './_test-utils'

const base = { historia: '0', ecg: '0', edad: 30, riesgo: '0', troponina: '0' }
it('0 bajo', () => expect(ok(calc, base)).toMatchObject({ puntaje: 0, nivel: 'bajo' }))
it('5 intermedio', () =>
  expect(ok(calc, { historia: '2', ecg: '1', edad: 55, riesgo: '1', troponina: '0' })).toMatchObject({
    puntaje: 5,
    nivel: 'intermedio',
  }))
it('9 alto', () =>
  expect(ok(calc, { historia: '2', ecg: '2', edad: 70, riesgo: '2', troponina: '1' })).toMatchObject({
    puntaje: 9,
    nivel: 'alto',
  }))
it.each([
  [44, 0],
  [45, 1],
  [64, 1],
  [65, 2],
])('edad %i → %i punto(s)', (edad, pts) => expect(ok(calc, { ...base, edad }).puntaje).toBe(pts))
it('texto de ficha', () =>
  expect(ok(calc, { historia: '2', ecg: '1', edad: 55, riesgo: '1', troponina: '0' }).textoFicha).toBe(
    'HEART 5 puntos: riesgo intermedio',
  ))
