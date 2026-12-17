import { describe, expect, it } from 'vitest'
import { alertasItem, gruposAlergicos } from './alertas'
import { PACIENTE_VACIO, type Paciente } from '../paciente/modelo'
import type { ItemEsquema } from './esquema'

const fuente = { cita: 'Caso construido para test', año: 2024 }
const pac = (p: Partial<Paciente>): Paciente => ({ ...PACIENTE_VACIO, ...p })
const item = (d: Partial<ItemEsquema>): ItemEsquema => ({
  id: 'x',
  farmaco: 'X',
  poblacion: 'adulto',
  linea: 'primera',
  grupos: [],
  dosis: { tipo: 'fija', texto: '1 g' },
  via: 'oral',
  frecuencia: 'cada 8 horas',
  duracion: '7 días',
  fuente,
  ...d,
})

describe('gruposAlergicos', () => {
  it('reconoce abreviaturas, nombres de fármacos y tildes', () => {
    expect(gruposAlergicos('PNC')).toContain('penicilina')
    expect(gruposAlergicos('alergia a la Amoxicilina (rash)')).toContain('penicilina')
    expect(gruposAlergicos('AINEs, sulfas')).toEqual(new Set(['aine', 'sulfonamida']))
    expect(gruposAlergicos('cefalosporinas')).toContain('cefalosporina')
    expect(gruposAlergicos('azitromicina')).toContain('macrolido')
    expect(gruposAlergicos('')).toEqual(new Set())
    expect(gruposAlergicos('niega')).toEqual(new Set())
    expect(gruposAlergicos('Clavulin, Bactrim, cipro')).toEqual(
      new Set(['penicilina', 'sulfonamida', 'quinolona']),
    )
    expect(gruposAlergicos('antiinflamatorios; ASA')).toEqual(new Set(['aine']))
    expect(gruposAlergicos('cefaclor')).toContain('cefalosporina')
    expect(gruposAlergicos('Zitromax')).toContain('macrolido')
    // sulfato ferroso no es una sulfonamida
    expect(gruposAlergicos('sulfato ferroso')).toEqual(new Set())
  })
})

describe('alertasItem', () => {
  it('alergia directa al grupo: rojo', () => {
    const a = alertasItem(item({ grupos: ['penicilina'] }), pac({ alergias: 'penicilina' }))
    expect(a).toHaveLength(1)
    expect(a[0].nivel).toBe('rojo')
  })
  it('alergia a penicilina y cefalosporina: amarillo por reactividad cruzada', () => {
    const a = alertasItem(item({ grupos: ['cefalosporina'] }), pac({ alergias: 'PNC' }))
    expect(a.map((x) => x.nivel)).toEqual(['amarillo'])
    expect(a[0].texto).toMatch(/cruzada/)
    expect(a[0].fuente).toBeDefined()
  })
  it('sin alergias no hay alertas', () => {
    expect(alertasItem(item({ grupos: ['penicilina'] }), pac({}))).toEqual([])
  })
  it('alergia no reconocida: aviso amarillo para revisar a mano', () => {
    const a = alertasItem(item({ grupos: ['penicilina'] }), pac({ alergias: 'mariscos' }))
    expect(a).toEqual([
      expect.objectContaining({ nivel: 'amarillo', texto: expect.stringMatching(/no reconocidas/) }),
    ])
  })
  it('embarazo: aplica el tramo de semanas', () => {
    const aine = item({
      grupos: ['aine'],
      embarazo: { nivel: 'evitar', desdeSemana: 20, texto: 'Evitar desde las 20 semanas', fuente },
    })
    const emb = (semanas: number | null) => pac({ sexo: 'F', embarazo: { estado: 'si', semanas } })
    expect(alertasItem(aine, emb(24))[0].nivel).toBe('rojo')
    expect(alertasItem(aine, emb(12))[0]).toMatchObject({
      nivel: 'amarillo',
      texto: expect.stringMatching(/sin información para esta edad gestacional/),
    })
    // semanas desconocidas: se avisa igual
    expect(alertasItem(aine, emb(null))[0].nivel).toBe('rojo')
  })
  it('embarazo sin dato cargado: amarillo, no se inventa', () => {
    const a = alertasItem(item({}), pac({ sexo: 'F', embarazo: { estado: 'si', semanas: 10 } }))
    expect(a).toHaveLength(1)
    expect(a[0].nivel).toBe('amarillo')
    expect(a[0].texto).toMatch(/Sin información de embarazo/)
  })
  it('lactancia', () => {
    const conDato = item({ lactancia: { nivel: 'precaucion', texto: 'Vigilar al lactante', fuente } })
    expect(alertasItem(conDato, pac({ sexo: 'F', lactancia: true }))[0]).toMatchObject({
      nivel: 'amarillo',
      texto: expect.stringMatching(/Vigilar/),
    })
    expect(alertasItem(item({}), pac({ sexo: 'F', lactancia: true }))[0].texto).toMatch(
      /Sin información de lactancia/,
    )
  })
})
