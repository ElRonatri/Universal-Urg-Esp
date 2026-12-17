import { validarCatalogo, validarRevisionPedmed } from './validar'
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
