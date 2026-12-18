import {
  pesoAPLS,
  edadEnMeses,
  edadEnAños,
  advertenciasPeso,
  antiguedadHoras,
  PACIENTE_VACIO,
} from './modelo'

describe('pesoAPLS', () => {
  it.each([
    [6, 7],
    [12, 10],
    [36, 14],
    [96, 31],
  ])('%i meses → %i kg', (m, kg) => expect(pesoAPLS(m)).toBe(kg))
  it('mayor de 12 años → null', () => expect(pesoAPLS(160)).toBeNull())
})

describe('edad', () => {
  it('días a meses', () => expect(edadEnMeses({ valor: 15, unidad: 'días' })).toBeCloseTo(0.49, 2))
  it('años a meses', () => expect(edadEnMeses({ valor: 2, unidad: 'años' })).toBe(24))
  it('meses a años', () => expect(edadEnAños({ valor: 30, unidad: 'meses' })).toBe(2.5))
  it('null', () => expect(edadEnMeses(null)).toBeNull())
})

describe('advertenciasPeso', () => {
  it('sospecha gramos', () => expect(advertenciasPeso(3200, 2).join(' ')).toMatch(/gramos/))
  it('improbable para la edad', () => expect(advertenciasPeso(2, 96).join(' ')).toMatch(/improbable/))
  it('peso razonable sin advertencias', () => expect(advertenciasPeso(25, 96)).toEqual([]))
  it('adulto sin APLS y peso normal', () => expect(advertenciasPeso(70, 480)).toEqual([]))
})

it('antiguedadHoras', () => {
  const ahora = Date.now()
  expect(antiguedadHoras({ ...PACIENTE_VACIO, guardadoEn: ahora - 3 * 3600_000 }, ahora)).toBe(3)
})
