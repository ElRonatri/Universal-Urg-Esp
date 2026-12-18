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
it('una sola urea → avisa', () =>
  expect(ok(calc, { nap: 140, nau: 10, crp: 2, cru: 100, ureap: 60 }).valorTexto).toMatch('falta urea'))
// FENa exactamente 1 %: (14 × 1) / (140 × 10) × 100.
it('FENa = 1 % → renal', () =>
  expect(ok(calc, { nap: 140, nau: 14, crp: 1, cru: 10 }).tramo).toMatch('≥ 1 %'))
// FEUrea 35 %: (35 × 1) / (10 × 10) × 100.
it('FEUrea = 35 % → prerrenal', () =>
  expect(ok(calc, { nap: 140, nau: 14, crp: 1, cru: 10, ureap: 10, ureau: 35 }).valorTexto).toMatch('≤ 35 %'))
