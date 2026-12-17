import calc from './westley'
import { ok } from './_test-utils'

const v = (estridor: string, retraccion: string, aire: string, cianosis: string, conciencia: string) => ({
  estridor,
  retraccion,
  aire,
  cianosis,
  conciencia,
})
it('2 leve', () => expect(ok(calc, v('1', '1', '0', '0', '0'))).toMatchObject({ puntaje: 2, tramo: 'leve' }))
it('3 moderado', () =>
  expect(ok(calc, v('1', '2', '0', '0', '0'))).toMatchObject({ puntaje: 3, tramo: 'moderado' }))
it('6 grave', () =>
  expect(ok(calc, v('2', '3', '1', '0', '0'))).toMatchObject({ puntaje: 6, tramo: 'grave' }))
it('12 falla inminente', () =>
  expect(ok(calc, v('2', '0', '0', '5', '5'))).toMatchObject({
    puntaje: 12,
    tramo: 'falla respiratoria inminente',
    nivel: 'critico',
  }))
