import calc from './parkland'
import { ok } from './_test-utils'

// Caso construido desde la fórmula de Parkland (Baxter 1968).
it('70 kg, 30 %: 8400 mL; 4.200 en 8 h (525 mL/h)', () => {
  const r = ok(calc, { peso: 70, scq: 30 })
  expect(r.puntaje).toBe(8400)
  expect(r.interpretacion).toMatch('4.200 mL (525 mL/h)')
  expect(r.interpretacion).toMatch('Siguientes 16 h: 4.200 mL (263 mL/h)')
})
