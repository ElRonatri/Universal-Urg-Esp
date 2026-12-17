import calc from './pecarn-tec'
import { ok } from './_test-utils'
import { evaluar } from './evaluar'

it('<2 años con GCS 14 → TC recomendada', () =>
  expect(ok(calc, { edadMeses: 12, gcs14: true }).tramo).toMatch(/TC recomendada/))
it('<2 años con hematoma occipital → observación', () =>
  expect(ok(calc, { edadMeses: 12, hematoma: true }).tramo).toMatch(/Observación vs TC/))
it('<2 años sin criterios → no TC', () =>
  expect(ok(calc, { edadMeses: 12 }).tramo).toMatch(/TC no recomendada/))
it('≥2 años con vómitos → observación', () =>
  expect(ok(calc, { edadMeses: 60, vomitos: true }).tramo).toMatch(/Observación vs TC/))
it('≥2 años con fractura basilar → TC', () =>
  expect(ok(calc, { edadMeses: 60, basilar: true }).tramo).toMatch(/TC recomendada/))
it('≥2 años sin criterios → no TC', () =>
  expect(ok(calc, { edadMeses: 60 }).tramo).toMatch(/TC no recomendada/))
it('criterio de <2 años no cuenta en ≥2 años', () =>
  expect(ok(calc, { edadMeses: 60, hematoma: true }).tramo).toMatch(/TC no recomendada/))
it('sin edad → incompleto', () =>
  expect(evaluar(calc, {})).toEqual({ estado: 'incompleto', faltan: ['edadMeses'] }))
