import calc from './factor-r'
import { ok } from './_test-utils'

it('hepatocelular', () =>
  expect(ok(calc, { alt: 400, altLsn: 40, fa: 120, faLsn: 120 }).tramo).toMatch('hepatocelular'))
it('colestásico', () =>
  expect(ok(calc, { alt: 80, altLsn: 40, fa: 360, faLsn: 120 }).tramo).toMatch('colestásico'))
it('mixto y límites', () => {
  expect(ok(calc, { alt: 120, altLsn: 40, fa: 120, faLsn: 120 }).tramo).toMatch('mixto')
  expect(ok(calc, { alt: 200, altLsn: 40, fa: 120, faLsn: 120 }).tramo).toMatch('hepatocelular')
  expect(ok(calc, { alt: 200, altLsn: 40, fa: 300, faLsn: 120 }).tramo).toMatch('colestásico')
})
it('sin criterio de lesión', () =>
  expect(ok(calc, { alt: 70, altLsn: 40, fa: 120, faLsn: 120 }).tramo).toMatch('no cumple'))
it('R 4,96 se redondea a 5,0 → hepatocelular', () =>
  expect(ok(calc, { alt: 198.4, altLsn: 40, fa: 120, faLsn: 120 })).toMatchObject({
    valorTexto: 'R = 5',
    tramo: 'hepatocelular (R ≥ 5)',
  }))
