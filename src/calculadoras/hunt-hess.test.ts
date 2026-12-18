import calc from './hunt-hess'
import { ok } from './_test-utils'

it('grado 4', () =>
  expect(ok(calc, { grado: '4' })).toMatchObject({ puntaje: 4, textoFicha: 'Hunt y Hess grado 4' }))
