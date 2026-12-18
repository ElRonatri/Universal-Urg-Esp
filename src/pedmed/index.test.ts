import { MEDICATIONS } from '@pedmed/data/medications.js'
import { esquemaMedPed } from './schema'
import { medicamentos, dosisPediatrica, fuentesDe, revisionDe, esRangoDiario } from './index'
import revision from '../data/revision-pedmed.json'

const med = (id: string) => {
  const m = medicamentos().find((x) => x.id === id)
  if (!m) throw new Error(`no existe ${id}`)
  return m
}

describe('adaptador PedMed', () => {
  it('todos los fármacos de PedMed pasan el esquema', () => {
    for (const m of MEDICATIONS) {
      const r = esquemaMedPed.safeParse(m)
      expect(r.success, `${m.id}: ${r.success ? '' : r.error.message}`).toBe(true)
    }
  })

  it('sin peso indica que falta el peso y no calcula', () => {
    const r = dosisPediatrica(med('paracetamol'), { pesoKg: null, edadMeses: 24 })
    expect(r.faltan).toContain('peso')
    expect(r.resultado).toBeNull()
  })

  it('calcula paracetamol 10 kg', () => {
    const r = dosisPediatrica(med('paracetamol'), { pesoKg: 10, edadMeses: 24 })
    expect((r.resultado as any).singleMax).toBe(150)
    expect(r.faltan).toEqual([])
  })

  it('ageTier sin edad indica que falta la edad', () => {
    const r = dosisPediatrica(med('dexclorfeniramina'), { pesoKg: 10, edadMeses: null })
    expect(r.faltan).toContain('edad')
    expect(r.resultado).toBeNull()
  })

  it('neonatalTier sin EG indica que falta la EG', () => {
    const r = dosisPediatrica(med('amikacina-neonatal'), { pesoKg: 2, edadMeses: 0, diasPostnatales: 3 })
    expect(r.faltan).toContain('eg')
  })

  it('fuentesDe normaliza arreglos y fuentes sin URL', () => {
    expect(fuentesDe(med('amoxicilina'))).toHaveLength(2)
    const iso = fuentesDe(med('isoniacida'))
    expect(iso.some((f) => f.url === undefined)).toBe(true)
    expect(iso[0].cita.length).toBeGreaterThan(0)
  })

  it('cada fármaco tiene entrada en revision-pedmed.json', () => {
    const rev = revision as Record<string, unknown>
    for (const m of medicamentos()) expect(rev[m.id], m.id).toBeDefined()
    expect(revisionDe('paracetamol')).toEqual({ año: null, revisado: false })
  })
})

it('identifica los weightDose con rango diario', () => {
  const ids = medicamentos()
    .filter(esRangoDiario)
    .map((m) => m.id)
  expect(ids).toHaveLength(28)
  expect(ids).toContain('cefotaxima')
  expect(esRangoDiario(med('paracetamol'))).toBe(false)
})
