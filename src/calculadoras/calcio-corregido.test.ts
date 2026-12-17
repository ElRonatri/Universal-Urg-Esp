import calc from './calcio-corregido'
import { ok } from './_test-utils'

// Casos construidos desde la fórmula (Payne 1973).
it('Ca 8, albúmina 2 → 9,6', () => expect(ok(calc, { ca: 8, alb: 2 }).valorTexto).toBe('9,6 mg/dL'))
it('albúmina 4 no corrige', () => expect(ok(calc, { ca: 9, alb: 4 }).puntaje).toBe(9))
