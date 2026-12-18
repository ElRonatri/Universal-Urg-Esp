import calc from './factor-r'
import { ok } from './_test-utils'

it('hepatocelular', () =>
  expect(ok(calc, { alt: 400, altLsn: 40, fa: 120, faLsn: 120 }).tramo).toMatch('hepatocelular'))
it('colestásico', () =>
  expect(ok(calc, { alt: 80, altLsn: 40, fa: 360, faLsn: 120 }).tramo).toMatch('colestásico'))
it('mixto y límites', () => {
  expect(ok(calc, { alt: 120, altLsn: 40, fa: 120, faLsn: 120 }).tramo).toMatch('mixto')
  expect(ok(calc, { alt: 200, altLsn: 40, fa: 120, faLsn: 120 }).tramo).toMatch('hepatocelular')
  expect(ok(calc, { alt: 80, altLsn: 40, fa: 120, faLsn: 120 }).tramo).toMatch('colestásico')
})
