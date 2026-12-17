import type { Calculadora } from './tipos'
import { op, resultado, pts } from './_util'

/** Puntaje de FR según edad (corte a los 6 meses). */
export function puntosFR(fr: number, edadMeses: number): number {
  const [a, b, c] = edadMeses < 6 ? [40, 55, 70] : [30, 45, 60]
  if (fr <= a) return 0
  if (fr <= b) return 1
  if (fr <= c) return 2
  return 3
}

const calc: Calculadora = {
  id: 'tal',
  nombre: 'Score de Tal modificado',
  categoria: 'pediatria',
  tags: ['bronquiolitis', 'sbo', 'sindrome bronquial obstructivo', 'obstruccion', 'sibilancias', 'lactante'],
  poblacion: 'Lactantes y preescolares con obstrucción bronquial',
  fuentes: [
    {
      cita: 'Tal A et al. Dexamethasone and salbutamol in the treatment of acute wheezing in infants. Pediatrics',
      año: 1983,
    },
    {
      cita: 'Modificación de Bello O, Sepúlveda H, usada en las guías MINSAL de IRA (versión con cianosis)',
      año: null,
    },
  ],
  revisado: false,
  campos: [
    {
      id: 'edadMeses',
      tipo: 'numero',
      etiqueta: 'Edad',
      unidad: 'meses',
      min: 0,
      max: 72,
      desdeContexto: 'edadMeses',
    },
    {
      id: 'fr',
      tipo: 'numero',
      etiqueta: 'Frecuencia respiratoria',
      unidad: 'rpm',
      min: 5,
      max: 150,
      ayuda: '<6 m: ≤40/41–55/56–70/>70 · ≥6 m: ≤30/31–45/46–60/>60',
    },
    op('sibilancias', 'Sibilancias', [
      ['0', 'No', 0],
      ['1', 'Fin de espiración', 1],
      ['2', 'Inspiración y espiración', 2],
      ['3', 'Audibles sin fonendo', 3],
    ]),
    op('cianosis', 'Cianosis', [
      ['0', 'No', 0],
      ['1', 'Peribucal al llorar', 1],
      ['2', 'Peribucal en reposo', 2],
      ['3', 'Generalizada en reposo', 3],
    ]),
    op('retraccion', 'Retracción', [
      ['0', 'No', 0],
      ['1', 'Subcostal (+)', 1],
      ['2', 'Subcostal e intercostal (++)', 2],
      ['3', 'Supraesternal o aleteo nasal (+++)', 3],
    ]),
  ],
  calcular(v) {
    const total =
      puntosFR(Number(v.fr), Number(v.edadMeses)) +
      Number(v.sibilancias) +
      Number(v.cianosis) +
      Number(v.retraccion)
    const [nivel, tramo] =
      total <= 5
        ? (['bajo', 'obstrucción leve'] as const)
        : total <= 8
          ? (['intermedio', 'obstrucción moderada'] as const)
          : (['alto', 'obstrucción grave'] as const)
    return resultado(
      'Tal',
      total,
      pts(total),
      nivel,
      tramo,
      '≤5 leve · 6–8 moderada · ≥9 grave',
      'Manejo según guía MINSAL de IRA y respuesta al tratamiento.',
    )
  },
}
export default calc
