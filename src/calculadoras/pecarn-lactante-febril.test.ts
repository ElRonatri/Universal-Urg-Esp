import calc from './pecarn-lactante-febril'
import { ok } from './_test-utils'

it('sin criterios a los 40 días → bajo riesgo', () => {
  const r = ok(calc, { dias: 40 })
  expect(r.nivel).toBe('bajo')
  expect(r.conducta).toMatch('Puede evitar')
})
it('≤ 28 días no ofrece omitir el estudio', () =>
  expect(ok(calc, { dias: 28 }).conducta).toMatch('no usarla para omitir'))
it('procalcitonina alta → no bajo riesgo', () => expect(ok(calc, { dias: 40, pct: true }).nivel).toBe('alto'))
