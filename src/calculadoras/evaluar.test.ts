import { evaluar, prellenar, sumaPuntos } from './evaluar'
import type { Calculadora } from './tipos'
import { PACIENTE_VACIO } from '../paciente/modelo'

const prueba: Calculadora = {
  id: 'prueba',
  nombre: 'Prueba',
  categoria: 'general',
  tags: [],
  poblacion: 'Adultos',
  fuentes: [{ cita: 'Test', año: 2020 }],
  revisado: false,
  campos: [
    {
      id: 'a',
      tipo: 'opciones',
      etiqueta: 'A',
      opciones: [
        { valor: 'x', etiqueta: 'X', puntos: 2 },
        { valor: 'y', etiqueta: 'Y', puntos: 0 },
      ],
    },
    { id: 'b', tipo: 'booleano', etiqueta: 'B', puntos: 1 },
    { id: 'fc', tipo: 'numero', etiqueta: 'FC', unidad: 'lpm', min: 20, max: 300 },
    {
      id: 'edad',
      tipo: 'numero',
      etiqueta: 'Edad',
      unidad: 'años',
      min: 0,
      max: 120,
      desdeContexto: 'edadAños',
    },
    {
      id: 'peso',
      tipo: 'numero',
      etiqueta: 'Peso',
      unidad: 'kg',
      min: 0.3,
      max: 300,
      desdeContexto: 'pesoKg',
    },
  ],
  calcular: (v) => ({
    puntaje: sumaPuntos(prueba, v),
    valorTexto: String(sumaPuntos(prueba, v)),
    nivel: 'info',
    tramo: 't',
    interpretacion: '',
    conducta: '',
    textoFicha: '',
  }),
}

const completos = { a: 'x', b: true, fc: 80, edad: 30, peso: 70 }

describe('evaluar', () => {
  it('opción sin elegir → incompleto', () => {
    const r = evaluar(prueba, { ...completos, a: null })
    expect(r).toEqual({ estado: 'incompleto', faltan: ['a'] })
  })
  it('booleano ausente cuenta como falso', () => {
    const { b: _b, ...sinB } = completos
    void _b
    const r = evaluar(prueba, sinB)
    expect(r.estado).toBe('ok')
    if (r.estado === 'ok') expect(r.resultado.puntaje).toBe(2)
  })
  it('número fuera de rango → invalido', () => {
    const r = evaluar(prueba, { ...completos, fc: 1000 })
    expect(r.estado).toBe('invalido')
    if (r.estado === 'invalido') expect(r.errores.fc).toMatch(/Fuera de rango/)
  })
  it('todo válido → ok', () => {
    const r = evaluar(prueba, completos)
    expect(r.estado).toBe('ok')
    if (r.estado === 'ok') expect(r.resultado.puntaje).toBe(3)
  })
})

it('prellenar usa edad y peso del contexto', () => {
  const v = prellenar(prueba, {
    ...PACIENTE_VACIO,
    edad: { valor: 30, unidad: 'años' },
    pesoKg: 70,
    guardadoEn: 1,
  })
  expect(v).toEqual({ edad: 30, peso: 70 })
})
