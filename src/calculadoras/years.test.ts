import calc from './years'
import { ok } from './_test-utils'

// Cortes publicados (van der Hulle 2017).
it('0 ítems y DD 900 → descarta', () => expect(ok(calc, { dd: 900 }).nivel).toBe('bajo'))
it('0 ítems y DD 1000 → angio-TC', () => expect(ok(calc, { dd: 1000 }).nivel).toBe('alto'))
it('1 ítem y DD 600 → angio-TC', () => expect(ok(calc, { hemoptisis: true, dd: 600 }).nivel).toBe('alto'))
it('1 ítem y DD 499 → descarta', () => expect(ok(calc, { hemoptisis: true, dd: 499 }).nivel).toBe('bajo'))
