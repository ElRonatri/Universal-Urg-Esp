import { describe, expect, it } from 'vitest'
import {
  FORMATO,
  MAX_NOMBRE,
  buscar,
  conflictos,
  estadoInicial,
  exportarEnfermedades,
  exportarPerfil,
  exportarTodo,
  importarEnfermedades,
  importarPerfiles,
  leerImportacion,
  limpiarNombre,
  nombreLibre,
  normalizar,
  nuevaEnfermedad,
  nuevoPerfil,
  validarEstado,
} from './logica.js'

const perfilCon = (...pares) =>
  nuevoPerfil(
    'Dr. A',
    pares.map(([n, t = '']) => nuevaEnfermedad(n, t)),
  )

describe('normalizar y nombres', () => {
  it('quita tildes, mayúsculas y espacios extra', () =>
    expect(normalizar('  Neumonía   AGUDA ')).toBe('neumonia aguda'))
  it('nombre vacío o muy largo es error', () => {
    expect(() => limpiarNombre('   ')).toThrow('vacío')
    expect(() => limpiarNombre('x'.repeat(MAX_NOMBRE + 1))).toThrow('supera')
  })
  it('nombre libre agrega (2), (3)', () => {
    const p = perfilCon(['Asma'], ['asma (2)'])
    expect(nombreLibre(p.enfermedades, 'Asma')).toBe('Asma (3)')
    expect(nombreLibre(p.enfermedades, 'Otitis')).toBe('Otitis')
  })
})

describe('estado inicial', () => {
  it('un perfil activo con la lista base sin texto', () => {
    const e = estadoInicial()
    expect(e.perfiles).toHaveLength(1)
    expect(e.perfilActivo).toBe(e.perfiles[0].id)
    expect(e.perfiles[0].enfermedades.length).toBeGreaterThan(10)
    expect(e.perfiles[0].enfermedades.every((x) => x.texto === '')).toBe(true)
  })
  it('se valida a sí mismo', () => expect(() => validarEstado(estadoInicial())).not.toThrow())
})

describe('buscar', () => {
  const p = perfilCon(
    ['Neumonía adquirida en la comunidad', 'Amoxicilina'],
    ['Otitis media aguda', 'amoxicilina'],
    ['Asma'],
  )
  it('sin consulta devuelve todo', () => expect(buscar(p.enfermedades, '  ')).toHaveLength(3))
  it('sin tildes y por palabras', () =>
    expect(buscar(p.enfermedades, 'neumonia comunidad').map((r) => r.e.nombre)).toEqual([
      'Neumonía adquirida en la comunidad',
    ]))
  it('coincidencia en el texto va después y se marca', () => {
    const r = buscar([...p.enfermedades, nuevaEnfermedad('Amigdalitis')], 'am')
    expect(r.map((x) => [x.e.nombre, x.enTexto])).toEqual([
      ['Amigdalitis', false],
      ['Neumonía adquirida en la comunidad', true],
      ['Otitis media aguda', true],
    ])
  })
  it('el nombre que empieza con la consulta va primero', () => {
    const lista = [nuevaEnfermedad('Crisis asmática'), nuevaEnfermedad('Asma')]
    expect(buscar(lista, 'asm').map((x) => x.e.nombre)).toEqual(['Asma', 'Crisis asmática'])
  })
})

describe('validarEstado', () => {
  it('rechaza otro formato', () => expect(() => validarEstado({ formato: 'x' })).toThrow('no es de'))
  it('perfil activo inexistente cae al primero', () => {
    const e = estadoInicial()
    expect(validarEstado({ ...e, perfilActivo: 'nada' }).perfilActivo).toBe(e.perfiles[0].id)
  })
  it('rechaza texto que no es texto', () => {
    const e = estadoInicial()
    e.perfiles[0].enfermedades[0].texto = 5
    expect(() => validarEstado(e)).toThrow('debe ser texto')
  })
})

describe('exportar e importar', () => {
  it('perfil: ida y vuelta, con ids nuevos', () => {
    const p = perfilCon(['Asma', 'Salbutamol'])
    const r = leerImportacion(exportarPerfil(p))
    expect(r.tipo).toBe('perfiles')
    expect(r.perfiles[0].nombre).toBe('Dr. A')
    expect(r.perfiles[0].enfermedades[0]).toMatchObject({ nombre: 'Asma', texto: 'Salbutamol' })
    expect(r.perfiles[0].id).not.toBe(p.id)
  })
  it('enfermedades: ida y vuelta', () => {
    const p = perfilCon(['Asma', 'A'], ['Otitis', 'B'])
    const r = leerImportacion(exportarEnfermedades([p.enfermedades[1]]))
    expect(r).toMatchObject({ tipo: 'enfermedades', enfermedades: [{ nombre: 'Otitis', texto: 'B' }] })
  })
  it('respaldo completo trae todos los perfiles', () => {
    const e = estadoInicial()
    e.perfiles.push(perfilCon(['Asma']))
    expect(leerImportacion(exportarTodo(e)).perfiles).toHaveLength(2)
  })
  it('el archivo exportado no incluye ids internos', () =>
    expect(exportarPerfil(perfilCon(['Asma']))).not.toMatch('"id"'))
  it('rechaza JSON inválido, otro formato y tipo desconocido', () => {
    expect(() => leerImportacion('{')).toThrow('JSON')
    expect(() => leerImportacion('{"formato":"otro"}')).toThrow('no es de')
    expect(() => leerImportacion(JSON.stringify({ formato: FORMATO, version: 1, tipo: 'x' }))).toThrow(
      'desconocido',
    )
  })
  it('un error en un ítem rechaza todo el archivo', () => {
    const malo = JSON.stringify({
      formato: FORMATO,
      version: 1,
      tipo: 'enfermedades',
      enfermedades: [{ nombre: 'A' }, { nombre: '' }],
    })
    expect(() => leerImportacion(malo)).toThrow('vacío')
  })
})

describe('importarEnfermedades', () => {
  const lista = () => [nuevaEnfermedad('asma', 'nuevo'), nuevaEnfermedad('Otitis', 'x')]
  it('detecta conflictos sin importar tildes ni mayúsculas', () =>
    expect(conflictos(perfilCon(['Asma', 'viejo']), lista())).toEqual(['asma']))
  it('reemplazar', () => {
    const p = perfilCon(['Asma', 'viejo'])
    expect(importarEnfermedades(p, lista(), 'reemplazar')).toEqual({
      agregadas: 1,
      reemplazadas: 1,
      omitidas: 0,
    })
    expect(p.enfermedades[0]).toMatchObject({ nombre: 'Asma', texto: 'nuevo' })
  })
  it('omitir', () => {
    const p = perfilCon(['Asma', 'viejo'])
    expect(importarEnfermedades(p, lista(), 'omitir')).toEqual({ agregadas: 1, reemplazadas: 0, omitidas: 1 })
    expect(p.enfermedades[0].texto).toBe('viejo')
  })
  it('duplicar', () => {
    const p = perfilCon(['Asma', 'viejo'])
    importarEnfermedades(p, lista(), 'duplicar')
    expect(p.enfermedades.map((e) => e.nombre)).toEqual(['Asma', 'asma (2)', 'Otitis'])
  })
})

it('importarPerfiles renombra si el nombre existe', () => {
  const e = estadoInicial()
  importarPerfiles(e, [nuevoPerfil('Mi perfil')])
  expect(e.perfiles.map((p) => p.nombre)).toEqual(['Mi perfil', 'Mi perfil (2)'])
})
