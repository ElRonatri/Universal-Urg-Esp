import { EJEMPLOS } from './ejemplos'
import { esquemaPlantilla } from './esquema'
import { medicamentos } from '../pedmed'

const idsPedMed = new Set(medicamentos().map((m) => m.id))

it('son 12 y cumplen el esquema', () => {
  expect(EJEMPLOS).toHaveLength(12)
  for (const p of EJEMPLOS) expect(esquemaPlantilla.safeParse(p).success, p.id).toBe(true)
})
it('ids únicos con prefijo ej-', () => {
  const ids = EJEMPLOS.map((p) => p.id)
  expect(new Set(ids).size).toBe(12)
  for (const id of ids) expect(id).toMatch(/^ej-/)
})
it('todas son ejemplo, no revisadas y con fuente con año', () => {
  for (const p of EJEMPLOS) {
    expect(p.ejemplo && !p.revisado, p.id).toBe(true)
    expect(
      p.fuentes.some((f) => f.año !== null),
      p.id,
    ).toBe(true)
    expect(p.signosAlarma.trim().length, p.id).toBeGreaterThan(0)
  }
})
it('las variables {dosis:x} apuntan a PedMed', () => {
  for (const p of EJEMPLOS)
    for (const [, id] of p.medicamentos.matchAll(/\{dosis:([a-z0-9-]+)\}/g))
      expect(idsPedMed.has(id), `${p.id}: ${id}`).toBe(true)
})
it('cubre los diagnósticos pedidos', () => {
  const t = EJEMPLOS.map((p) => p.titulo.toLowerCase()).join(' | ')
  for (const k of [
    'otitis',
    'faringo',
    'gastroenteritis',
    'urinaria',
    'lumbago',
    'asmática',
    'bronquiolitis',
    'encefalocraneano',
    'cólico renal',
    'migraña',
    'esguince',
    'fiebre sin foco',
  ])
    expect(t).toContain(k)
})
