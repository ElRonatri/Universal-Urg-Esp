import calc, { holliday } from './holliday-segar'
import { ok } from './_test-utils'

it.each([
  [8, 800, 32],
  [25, 1600, 65],
  [70, 2500, 110],
])('%i kg → %i mL/día, %i mL/h', (kg, dia, hora) =>
  expect(holliday(kg)).toEqual({ mlDia: dia, mlHora: hora }),
)
it('resultado muestra mL/h', () => expect(ok(calc, { peso: 25 }).valorTexto).toBe('65 mL/h (1600 mL/día)'))
