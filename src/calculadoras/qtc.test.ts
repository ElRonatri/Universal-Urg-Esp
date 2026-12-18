import calc from './qtc'
import { ok } from './_test-utils'

// Con FC 60 (RR = 1 s) las tres fórmulas dan el QT medido.
it('FC 60 → QTc = QT', () =>
  expect(ok(calc, { qt: 440, fc: 60, sexo: 'M' }).valorTexto).toBe(
    'Bazett 440 · Fridericia 440 · Framingham 440 ms',
  ))
it('455 ms: prolongado en hombre, no en mujer', () => {
  expect(ok(calc, { qt: 455, fc: 60, sexo: 'M' }).nivel).toBe('intermedio')
  expect(ok(calc, { qt: 455, fc: 60, sexo: 'F' }).nivel).toBe('bajo')
})
it('> 500 → alto', () => expect(ok(calc, { qt: 510, fc: 60, sexo: 'F' }).nivel).toBe('alto'))
// FC 100: RR 0,6 → Bazett 400/√0,6 = 516; Fridericia 400/∛0,6 = 474; Framingham 400 + 61,6 = 462.
it('FC 100', () =>
  expect(ok(calc, { qt: 400, fc: 100, sexo: 'M' }).valorTexto).toBe(
    'Bazett 516 · Fridericia 474 · Framingham 462 ms',
  ))
it('límites 450 (hombre), 460 (mujer), 500/501', () => {
  expect(ok(calc, { qt: 450, fc: 60, sexo: 'M' }).nivel).toBe('intermedio')
  expect(ok(calc, { qt: 449, fc: 60, sexo: 'M' }).nivel).toBe('bajo')
  expect(ok(calc, { qt: 460, fc: 60, sexo: 'F' }).nivel).toBe('intermedio')
  expect(ok(calc, { qt: 500, fc: 60, sexo: 'F' }).nivel).toBe('intermedio')
  expect(ok(calc, { qt: 501, fc: 60, sexo: 'F' }).nivel).toBe('alto')
})
