import {
  validarInteracciones,
  contarTodo,
  validarCatalogo,
  validarPatologias,
  validarRevisionPedmed,
  validarMotivos,
} from './validar'
import motivos from '../src/data/motivos.json'
import patologias from '../src/data/patologias.json'
import farmacosInter from '../src/data/farmacos-interaccion.json'
import interacciones from '../src/data/interacciones.json'
import aditivos from '../src/data/efectos-aditivos.json'
import presentaciones from '../src/data/presentaciones-cl.json'
import { CATALOGO } from '../src/calculadoras/catalogo'
import type { Calculadora } from '../src/calculadoras/tipos'
import revision from '../src/data/revision-pedmed.json'
import { medicamentos } from '../src/pedmed'

const base = CATALOGO[0]

it('el catálogo real no tiene errores', () => expect(validarCatalogo(CATALOGO)).toEqual([]))

it('detecta id duplicado', () => {
  expect(validarCatalogo([base, base]).join('\n')).toContain(base.id)
})

it('exige al menos una fuente con año', () => {
  const sinAño: Calculadora = { ...base, id: 'x', fuentes: [{ cita: 'algo', año: null }] }
  expect(validarCatalogo([sinAño]).join('\n')).toMatch(/año/)
})

it('detecta campo numérico con min >= max', () => {
  const malo: Calculadora = {
    ...base,
    id: 'y',
    campos: [{ id: 'n', tipo: 'numero', etiqueta: 'N', unidad: 'x', min: 5, max: 5 }],
  }
  expect(validarCatalogo([malo]).join('\n')).toMatch(/min/)
})

it('la revisión de PedMed calza con los ids', () => {
  const ids = medicamentos().map((m) => m.id)
  expect(validarRevisionPedmed(ids, revision)).toEqual([])
  expect(
    validarRevisionPedmed(ids, { ...revision, huerfano: { año: null, revisado: false } }).join('\n'),
  ).toContain('huerfano')
  const { paracetamol: _p, ...falta } = revision as Record<string, unknown>
  void _p
  expect(validarRevisionPedmed(ids, falta).join('\n')).toContain('paracetamol')
})

it('valida plantillas de ejemplo y detecta {dosis:x} inexistente', async () => {
  const { validarPlantillas } = await import('./validar')
  const { EJEMPLOS } = await import('../src/plantillas/ejemplos')
  const ids = medicamentos().map((m) => m.id)
  expect(validarPlantillas(EJEMPLOS, ids)).toEqual([])
  const mala = { ...EJEMPLOS[0], id: 'mala', medicamentos: '{dosis:inventado}' }
  expect(validarPlantillas([mala], ids).join('\n')).toContain('inventado')
  expect(validarPlantillas([EJEMPLOS[0], EJEMPLOS[0]], ids).join('\n')).toMatch(/duplicad/)
})

describe('validarPatologias', () => {
  const meds = medicamentos() as any
  it('los datos reales no tienen errores', () => {
    expect(validarPatologias(patologias, presentaciones, meds)).toEqual([])
  })
  it('detecta id de PedMed inexistente y presentación de otro fármaco', () => {
    const mal = structuredClone(patologias) as any[]
    mal[0].items[0].dosis.pedmedId = 'no-existe'
    expect(validarPatologias(mal, presentaciones, meds).join('\n')).toMatch(/no-existe no existe en PedMed/)
    const mal2 = structuredClone(patologias) as any[]
    mal2[0].items[0].dosis.presentacionId = 'ibuprofeno-100-5'
    expect(validarPatologias(mal2, presentaciones, meds).join('\n')).toMatch(/es de ibuprofeno/)
  })
  it('exige "indicacion" para fármacos con rango diario en PedMed', () => {
    const mal = structuredClone(patologias) as any[]
    const it0 = mal
      .find((p) => p.id === 'infeccion-urinaria')
      .items.find((i: any) => i.id === 'itu-cefix-ped')
    delete it0.dosis.indicacion
    expect(validarPatologias(mal, presentaciones, meds).join('\n')).toMatch(/rango diario/)
  })
  it('cuenta los TODO', () => expect(contarTodo({ a: '[TODO x]', b: ['[TODO y]'] })).toBe(2))
})

describe('validarInteracciones', () => {
  it('los datos reales no tienen errores', () => {
    expect(validarInteracciones(farmacosInter, interacciones, aditivos)).toEqual([])
  })
  it('detecta referencias inexistentes', () => {
    const mal = structuredClone(interacciones) as any[]
    mal[0].participantes[0] = ['@no-existe']
    expect(validarInteracciones(farmacosInter, mal, aditivos).join('\n')).toMatch(/@no-existe no existe/)
  })
})

describe('validarMotivos', () => {
  const calcs = CATALOGO.map((c) => c.id)
  const pats = patologias.map((p) => p.id)
  it('los datos reales no tienen errores', () => {
    expect(validarMotivos(motivos, calcs, pats)).toEqual([])
  })
  it('detecta fuentes, calculadoras y patologías inexistentes', () => {
    const mal = structuredClone(motivos) as any[]
    mal[0].diferenciales[0].fuente = 'no-existe'
    mal[0].calculadoras.push({ id: 'calc-x' })
    mal[0].patologias.push('pat-x')
    const e = validarMotivos(mal, calcs, pats).join('\n')
    expect(e).toMatch(/fuente "no-existe" no está/)
    expect(e).toMatch(/calculadora calc-x no existe/)
    expect(e).toMatch(/patología pat-x no existe/)
  })
})
