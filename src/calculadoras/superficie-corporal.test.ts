import calc from './superficie-corporal'
import { ok } from './_test-utils'

// Caso construido desde la fórmula de Mosteller 1987.
it('70 kg y 170 cm → 1,82 m²', () => expect(ok(calc, { peso: 70, talla: 170 }).valorTexto).toBe('1,82 m²'))
it('10 kg y 75 cm → 0,46 m²', () => expect(ok(calc, { peso: 10, talla: 75 }).puntaje).toBe(0.46))
