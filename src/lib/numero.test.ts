import { parseNumero } from './numero'

describe('parseNumero', () => {
  it('acepta coma decimal', () => expect(parseNumero('3,5')).toBe(3.5))
  it('acepta espacios', () => expect(parseNumero(' 12 ')).toBe(12))
  it('vacío es null', () => expect(parseNumero('')).toBeNull())
  it('texto es null', () => expect(parseNumero('abc')).toBeNull())
  it('rechaza números parciales', () => expect(parseNumero('12kg')).toBeNull())
})
