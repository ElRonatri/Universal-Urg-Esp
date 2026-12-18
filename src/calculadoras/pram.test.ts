import calc from './pram'
import { ok } from './_test-utils'

const base = { sat: '>=95', supraesternal: 'no', escalenos: 'no', entrada: 'normal', sibilancias: 'no' }
it('3 → leve', () => expect(ok(calc, { ...base, entrada: 'bases', sibilancias: 'insp' }).nivel).toBe('bajo'))
it('4 → moderada', () =>
  expect(ok(calc, { ...base, supraesternal: 'si', sibilancias: 'insp' }).nivel).toBe('intermedio'))
it('8 → grave', () =>
  expect(
    ok(calc, { ...base, supraesternal: 'si', escalenos: 'si', sibilancias: 'audibles', sat: '92-94' }).nivel,
  ).toBe('alto'))
it('máximo 12', () =>
  expect(
    ok(calc, {
      sat: '<92',
      supraesternal: 'si',
      escalenos: 'si',
      entrada: 'ausente',
      sibilancias: 'audibles',
    }).puntaje,
  ).toBe(12))
it('7 → moderada', () =>
  expect(ok(calc, { ...base, supraesternal: 'si', escalenos: 'si', sibilancias: 'audibles' }).nivel).toBe(
    'intermedio',
  ))
