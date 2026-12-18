import calc from './rass'
import { ok } from './_test-utils'

it('−3', () => expect(ok(calc, { nivel: '-3' })).toMatchObject({ puntaje: -3, valorTexto: 'RASS −3' }))
it('+2', () => expect(ok(calc, { nivel: '2' }).textoFicha).toMatch(/^RASS \+2: Agitado/))
