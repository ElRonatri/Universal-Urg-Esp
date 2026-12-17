import { beforeEach, describe, expect, it } from 'vitest'
import {
  CLAVE_EXTRAS,
  _reiniciarCache,
  agregarExtra,
  farmacosRepetidosExtras,
  leerExtras,
  limpiarExtras,
  quitarExtra,
} from './extras'

beforeEach(() => {
  localStorage.clear()
  _reiniciarCache()
})

describe('extras del alta', () => {
  it('agrega, persiste, evita duplicados y quita', () => {
    expect(agregarExtra('OMA', 'Amoxicilina: 400 mg')).toBe('agregado')
    expect(agregarExtra('OMA', 'Amoxicilina: 400 mg')).toBe('igual')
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

it('el mismo ítem reemplaza su línea y detecta fármacos repetidos entre ítems', () => {
  localStorage.clear()
  _reiniciarCache()
  expect(
    agregarExtra('OMA', 'Amoxicilina: 400 mg', { itemId: 'a', farmaco: 'Amoxicilina', firma: '1' }),
  ).toBe('agregado')
  expect(
    agregarExtra('OMA', 'Amoxicilina: 480 mg', { itemId: 'a', farmaco: 'Amoxicilina', firma: '2' }),
  ).toBe('actualizado')
  expect(leerExtras().map((e) => e.linea)).toEqual(['Amoxicilina: 480 mg'])
  agregarExtra('NAC', 'Amoxicilina: 900 mg', { itemId: 'b', farmaco: 'Amoxicilina', firma: '2' })
  expect(farmacosRepetidosExtras(leerExtras())).toEqual(['Amoxicilina'])
})
