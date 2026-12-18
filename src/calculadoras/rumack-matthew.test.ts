import calc from './rumack-matthew'
import { ok } from './_test-utils'

it('4 h, 150 → tratar', () => expect(ok(calc, { horas: 4, nivel: 150 }).nivel).toBe('alto'))
it('8 h: línea 75', () => {
  expect(ok(calc, { horas: 8, nivel: 74 }).nivel).toBe('bajo')
  expect(ok(calc, { horas: 8, nivel: 76 }).valorTexto).toMatch('línea 150: 75 µg/mL')
})
it('24 h: línea 4,7', () => expect(ok(calc, { horas: 24, nivel: 5 }).nivel).toBe('alto'))
it('4 h, 149 → bajo la línea', () => expect(ok(calc, { horas: 4, nivel: 149 }).nivel).toBe('bajo'))
