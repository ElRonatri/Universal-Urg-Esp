import calc from './fena'
import { ok } from './_test-utils'

// Caso construido: (10 × 2) / (140 × 100) × 100 = 0,14 %.
it('prerrenal', () =>
  expect(ok(calc, { nap: 140, nau: 10, crp: 2, cru: 100 })).toMatchObject({ valorTexto: 'FENa 0,14 %' }))
it('renal', () => expect(ok(calc, { nap: 140, nau: 70, crp: 4, cru: 50 }).tramo).toMatch('≥ 1 %'))
// FEUrea: (300 × 2) / (60 × 100) × 100 = 10 %.
it('con urea', () =>
  expect(ok(calc, { nap: 140, nau: 10, crp: 2, cru: 100, ureap: 60, ureau: 300 }).valorTexto).toMatch(
    'FEUrea 10 %',
  ))
