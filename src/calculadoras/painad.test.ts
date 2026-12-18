import calc from './painad'
import { ok } from './_test-utils'

const cero = { respiracion: '0', vocalizacion: '0', facial: '0', corporal: '0', consuelo: '0' }
it('0', () => expect(ok(calc, cero).tramo).toMatch('sin conductas'))
it('máximo 10', () =>
  expect(
    ok(calc, { respiracion: '2', vocalizacion: '2', facial: '2', corporal: '2', consuelo: '2' }).valorTexto,
  ).toBe('10 puntos de 10'))
