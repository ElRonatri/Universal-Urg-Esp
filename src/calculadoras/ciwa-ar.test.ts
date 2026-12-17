import calc from './ciwa-ar'
import { ok } from './_test-utils'

// Casos construidos desde la escala (Sullivan 1989); tramos según el texto de la calculadora.
const ceros = Object.fromEntries(calc.campos.map((c) => [c.id, 0]))
it('0 → mínima', () => expect(ok(calc, ceros).nivel).toBe('bajo'))
it('9 → leve; 10 → moderada', () => {
  expect(ok(calc, { ...ceros, temblor: 4, ansiedad: 5 }).nivel).toBe('bajo')
  expect(ok(calc, { ...ceros, temblor: 5, ansiedad: 5 }).nivel).toBe('intermedio')
})
it('16 → grave', () => expect(ok(calc, { ...ceros, temblor: 7, ansiedad: 7, sudor: 2 }).nivel).toBe('alto'))
it('máximo 67', () =>
  expect(
    ok(calc, Object.fromEntries(calc.campos.map((c) => [c.id, c.tipo === 'numero' ? c.max : 0]))).puntaje,
  ).toBe(67))
it('rechaza valores fuera de rango', () => {
  expect(() => ok(calc, { ...ceros, orientacion: 5 })).toThrow()
})
