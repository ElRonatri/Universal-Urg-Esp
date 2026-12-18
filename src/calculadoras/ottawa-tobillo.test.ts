import calc from './ottawa-tobillo'
import { ok } from './_test-utils'

it('sin criterios', () => expect(ok(calc, {}).valorTexto).toBe('no requiere radiografía'))
it('dolor maleolar sin dolor óseo ni falta de apoyo → no', () =>
  expect(ok(calc, { dolorMaleolar: true }).nivel).toBe('bajo'))
it('dolor maleolar + maléolo lateral → tobillo', () =>
  expect(ok(calc, { dolorMaleolar: true, lateral: true }).valorTexto).toBe('radiografía de tobillo'))
it('no apoya con dolor en ambas zonas → tobillo y pie', () =>
  expect(ok(calc, { dolorMaleolar: true, dolorMedio: true, apoyo: true }).valorTexto).toBe(
    'radiografía de tobillo y pie',
  ))
it('base del 5.º MT sin dolor de mediopié no basta', () =>
  expect(ok(calc, { quinto: true }).nivel).toBe('bajo'))
