import { describe, expect, it } from 'vitest'
import { buscarFarmacos, buscarInteracciones, idPorNombre, interaccionesDe, sinCobertura } from './motor'

const claves = (ids: string[]) => buscarInteracciones(ids).map((h) => h.clave)

describe('buscarInteracciones', () => {
  it('sin combinación conocida no hay hallazgos', () => {
    expect(buscarInteracciones(['ibuprofeno'])).toEqual([])
    expect(buscarInteracciones(['ibuprofeno', 'omeprazol'])).toEqual([])
  })

  it('opioide + benzodiazepina por grupos, sin duplicar el efecto aditivo', () => {
    const h = buscarInteracciones(['tramadol', 'diazepam'])
    expect(h.map((x) => x.clave)).toEqual(['opioide-benzodiazepina'])
    expect(h[0]).toMatchObject({ severidad: 'grave', titulo: 'Tramadol + Diazepam', revisado: false })
    expect(h[0].fuentes[0].año).toBe(2016)
  })

  it('si un tercer depresor no está cubierto por un par, se informa el efecto aditivo', () => {
    // tramadol + morfina: dos opioides, sin par curado → depresión aditiva
    expect(claves(['tramadol', 'morfina'])).toContain('aditivo-depresor-snc')
  })

  it('QT aditivo con fuentes de cada fármaco', () => {
    const h = buscarInteracciones(['azitromicina', 'ondansetron'])
    expect(h).toHaveLength(1)
    expect(h[0].clave).toBe('aditivo-qt')
    expect(h[0].fuentes.map((f) => f.año).sort()).toEqual([2012, 2013])
    expect(h[0].sinFuenteCombinacion).toBe(true)
  })

  it('no extrapola de warfarina a acenocumarol ni de AINE a aspirina, y lo informa como sin cobertura', () => {
    expect(buscarInteracciones(['acenocumarol', 'ibuprofeno'])).toEqual([])
    expect(buscarInteracciones(['warfarina', 'aspirina'])).toEqual([])
    expect(sinCobertura(['acenocumarol', 'aspirina', 'lovastatina', 'warfarina'])).toEqual([
      'acenocumarol',
      'aspirina',
      'lovastatina',
    ])
  })

  it('serotoninérgico: tramadol + sertralina', () => {
    expect(claves(['tramadol', 'sertralina'])).toEqual(['aditivo-serotoninergico'])
  })

  it('trío AINE + IECA/ARA-II + diurético exige tres fármacos distintos', () => {
    expect(claves(['ibuprofeno', 'enalapril'])).not.toContain('triple-whammy')
    expect(claves(['ibuprofeno', 'enalapril', 'furosemida'])).toContain('triple-whammy')
  })

  it('ordena por severidad: contraindicada primero', () => {
    const h = buscarInteracciones(['ceftriaxona', 'calcio-iv', 'warfarina', 'ibuprofeno'])
    expect(h.map((x) => x.severidad)).toEqual(['contraindicada', 'grave'])
  })

  it('ignora ids desconocidos y repetidos', () => {
    expect(claves(['tramadol', 'tramadol', 'no-existe', 'diazepam'])).toEqual(['opioide-benzodiazepina'])
  })
})

describe('auxiliares', () => {
  it('interaccionesDe filtra las del fármaco', () => {
    expect(interaccionesDe('ibuprofeno', ['warfarina', 'tramadol', 'diazepam']).map((h) => h.clave)).toEqual([
      'cumarinico-aine',
    ])
  })
  it('idPorNombre reconoce nombres de los esquemas', () => {
    expect(idPorNombre('Cotrimoxazol (trimetoprim/sulfametoxazol)')).toBe('cotrimoxazol')
    expect(idPorNombre('Ondansetrón')).toBe('ondansetron')
    expect(idPorNombre('Ibuprofeno')).toBe('ibuprofeno')
    expect(idPorNombre('Amoxicilina/ácido clavulánico')).toBeNull()
  })
  it('buscarFarmacos por nombre o sinónimo', () => {
    expect(buscarFarmacos('bactrim').map((f) => f.id)).toEqual(['cotrimoxazol'])
    expect(idPorNombre('Trimetoprim')).toBeNull()
    expect(buscarFarmacos('azep').map((f) => f.id)).toEqual(expect.arrayContaining(['diazepam', 'lorazepam']))
    expect(buscarFarmacos('')).toEqual([])
  })
})
