import { beforeEach, describe, expect, it } from 'vitest'
import { CLAVE_EXTRAS, _reiniciarCache, agregarExtra, leerExtras, limpiarExtras, quitarExtra } from './extras'

beforeEach(() => {
  localStorage.clear()
  _reiniciarCache()
})

describe('extras del alta', () => {
  it('agrega, persiste, evita duplicados y quita', () => {
    expect(agregarExtra('OMA', 'Amoxicilina: 400 mg')).toBe(true)
    expect(agregarExtra('OMA', 'Amoxicilina: 400 mg')).toBe(false)
    expect(leerExtras()).toHaveLength(1)
    expect(JSON.parse(localStorage.getItem(CLAVE_EXTRAS)!)).toHaveLength(1)
    _reiniciarCache()
    const [e] = leerExtras()
    expect(e.linea).toBe('Amoxicilina: 400 mg')
    quitarExtra(e.id)
    expect(leerExtras()).toEqual([])
    expect(localStorage.getItem(CLAVE_EXTRAS)).toBeNull()
  })
  it('limpiar borra todo', () => {
    agregarExtra('a', 'b')
    limpiarExtras()
    expect(leerExtras()).toEqual([])
  })
})
