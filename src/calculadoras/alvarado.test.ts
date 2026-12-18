import calc from './alvarado'
import { ok } from './_test-utils'

it('todos = 10 muy probable', () =>
  expect(
    ok(calc, {
      migracion: true,
      anorexia: true,
      nauseas: true,
      fid: true,
      rebote: true,
      fiebre: true,
      leucocitosis: true,
      desviacion: true,
    }),
  ).toMatchObject({ puntaje: 10, tramo: 'apendicitis muy probable' }))
it('5 posible', () =>
  expect(ok(calc, { migracion: true, fid: true, leucocitosis: true })).toMatchObject({
    puntaje: 5,
    tramo: 'apendicitis posible',
  }))
it('4 poco probable', () =>
  expect(ok(calc, { fid: true, leucocitosis: true })).toMatchObject({
    puntaje: 4,
    tramo: 'apendicitis poco probable',
  }))
