import { rellenar, textoDosis } from './variables'
import { pac } from './_fixtures'

const hoy = new Date(2026, 11, 17)

it('{peso} con peso', () => expect(rellenar('Peso: {peso}', pac({ pesoKg: 12 }))).toBe('Peso: 12 kg'))
it('{peso} sin peso', () => expect(rellenar('Peso: {peso}', pac())).toBe('Peso: [falta peso]'))
it('{edad}', () => expect(rellenar('{edad}', pac({ edad: { valor: 4, unidad: 'años' } }))).toBe('4 años'))
it('{edad} sin edad', () => expect(rellenar('{edad}', pac())).toBe('[falta edad]'))
it('{fecha}', () => expect(rellenar('{fecha}', pac(), hoy)).toBe('17-12-2026'))
it('{dosis:paracetamol} 10 kg', () => {
  const t = rellenar('{dosis:paracetamol}', pac({ pesoKg: 10, edad: { valor: 2, unidad: 'años' } }))
  expect(t).toContain('100 – 150 mg')
  expect(t).toContain('3,1 – 4,7 mL')
})
it('peso estimado se indica', () =>
  expect(
    textoDosis('paracetamol', pac({ pesoKg: 12, pesoEstimado: true, edad: { valor: 2, unidad: 'años' } })),
  ).toContain('(peso estimado)'))
it('fármaco inexistente', () =>
  expect(rellenar('{dosis:noexiste}', pac({ pesoKg: 10 }))).toBe('[fármaco desconocido: noexiste]'))
it('dosis sin peso', () =>
  expect(rellenar('{dosis:paracetamol}', pac())).toBe('[falta peso para paracetamol]'))
it('rango diario', () =>
  expect(textoDosis('cefotaxima', pac({ pesoKg: 20, edad: { valor: 5, unidad: 'años' } }))).toContain(
    'mg al día',
  ))
it('variable desconocida queda igual', () => expect(rellenar('{otra}', pac())).toBe('{otra}'))
it('nunca NaN', () =>
  expect(rellenar('{dosis:ibuprofeno} {peso} {edad}', pac({ pesoKg: 15 }))).not.toMatch(/NaN|undefined/))

describe('seguridad y frecuencia en el alta', () => {
  const lactante = pac({ pesoKg: 5, edad: { valor: 2, unidad: 'meses' } })
  it('contraindicado por edad → marcador, sin dosis', () => {
    const t = textoDosis('ibuprofeno', lactante)
    expect(t).toMatch(/^\[contraindicado: ibuprofeno/)
    expect(t).not.toMatch(/mg por toma/)
  })
  it('precaución por edad → nota visible', () =>
    expect(textoDosis('paracetamol', lactante)).toMatch(/\[precaución:/))
  it('incluye marcador de frecuencia y máximo diario', () => {
    const t = textoDosis('paracetamol', pac({ pesoKg: 16, edad: { valor: 4, unidad: 'años' } }))
    expect(t).toContain('[completar frecuencia]')
    expect(t).toContain('máximo 960 mg al día')
  })
})
