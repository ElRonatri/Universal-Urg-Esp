import calc from './gradiente-aa'
import { ok } from './_test-utils'

// Caso construido: 0,21 × 713 − 40/0,8 = 99,73; − 90 = 9,7.
it('aire ambiente normal', () =>
  expect(ok(calc, { fio2: 21, pao2: 90, paco2: 40, patm: 760, edad: 40 })).toMatchObject({
    valorTexto: '9,7 mmHg (PAO₂ 99,7)',
    nivel: 'bajo',
  }))
it('aumentado', () =>
  expect(ok(calc, { fio2: 21, pao2: 60, paco2: 30, patm: 760, edad: 40 }).nivel).toBe('alto'))
it('FiO₂ alta → info', () =>
  expect(ok(calc, { fio2: 50, pao2: 100, paco2: 40, patm: 760, edad: 40 }).nivel).toBe('info'))
