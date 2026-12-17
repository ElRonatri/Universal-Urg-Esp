import calc from './qsofa'
import { ok } from './_test-utils'

it('1 bajo', () => expect(ok(calc, { fr: true })).toMatchObject({ puntaje: 1, nivel: 'bajo' }))
it('2 alto', () => expect(ok(calc, { fr: true, pas: true })).toMatchObject({ puntaje: 2, nivel: 'alto' }))
