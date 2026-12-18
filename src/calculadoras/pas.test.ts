import calc from './pas'
import { ok } from './_test-utils'

// Puntajes de los ítems según Samuel 2002 (signos físicos 2 puntos, el resto 1).
it('0', () => expect(ok(calc, {}).puntaje).toBe(0))
it('máximo 10', () =>
  expect(
    ok(calc, {
      tos: true,
      fid: true,
      anorexia: true,
      fiebre: true,
      vomitos: true,
      migracion: true,
      leucocitos: true,
      neutrofilia: true,
    }).puntaje,
  ).toBe(10))
