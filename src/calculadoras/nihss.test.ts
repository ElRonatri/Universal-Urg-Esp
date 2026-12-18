import calc from './nihss'
import { ok } from './_test-utils'

// Casos construidos desde la escala (Brott 1989).
const normal = Object.fromEntries(calc.campos.map((c) => [c.id, '0']))
it('normal → 0', () => expect(ok(calc, normal).puntaje).toBe(0))
it('máximo 42', () => {
  const max = Object.fromEntries(
    calc.campos.map((c) => [
      c.id,
      c.tipo === 'opciones' ? c.opciones.filter((o) => o.valor !== 'UN').at(-1)!.valor : '0',
    ]),
  )
  expect(ok(calc, max).puntaje).toBe(42)
})
it('no evaluable no suma y queda registrado', () => {
  const r = ok(calc, { ...normal, '5a': 'UN', '9': '2' })
  expect(r.puntaje).toBe(2)
  expect(r.textoFicha).toBe('NIHSS 2 puntos (no evaluables: 5a)')
})
