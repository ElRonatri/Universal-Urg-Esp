import type { Calculadora } from './tipos'
import { op, resultado } from './_util'

export const OCULAR = op('o', 'Apertura ocular', [
  ['4', 'Espontánea', 4],
  ['3', 'A la voz', 3],
  ['2', 'Al dolor', 2],
  ['1', 'No abre', 1],
])

export function tramoGlasgow(total: number) {
  if (total >= 13)
    return {
      tramo: 'leve',
      nivel: 'bajo' as const,
      conducta: 'TEC/compromiso de conciencia leve. Reevaluar seriadamente.',
    }
  if (total >= 9)
    return {
      tramo: 'moderado',
      nivel: 'alto' as const,
      conducta: 'Compromiso moderado. Monitorización y evaluación neurológica seriada.',
    }
  return {
    tramo: 'grave',
    nivel: 'critico' as const,
    conducta: 'GCS ≤8: considerar protección de la vía aérea.',
  }
}

const calc: Calculadora = {
  id: 'glasgow',
  nombre: 'Escala de coma de Glasgow',
  categoria: 'adulto',
  tags: ['gcs', 'conciencia', 'tec', 'coma', 'neurologico'],
  poblacion: 'Adultos y niños verbales',
  fuentes: [
    { cita: 'Teasdale G, Jennett B. Assessment of coma and impaired consciousness. Lancet', año: 1974 },
  ],
  revisado: false,
  campos: [
    OCULAR,
    op('v', 'Respuesta verbal', [
      ['5', 'Orientada', 5],
      ['4', 'Confusa', 4],
      ['3', 'Palabras inapropiadas', 3],
      ['2', 'Sonidos incomprensibles', 2],
      ['1', 'Sin respuesta', 1],
    ]),
    op('m', 'Respuesta motora', [
      ['6', 'Obedece órdenes', 6],
      ['5', 'Localiza el dolor', 5],
      ['4', 'Retira al dolor', 4],
      ['3', 'Flexión anormal', 3],
      ['2', 'Extensión', 2],
      ['1', 'Sin respuesta', 1],
    ]),
  ],
  calcular(v) {
    const total = Number(v.o) + Number(v.v) + Number(v.m)
    const t = tramoGlasgow(total)
    return resultado(
      'GCS',
      total,
      String(total),
      t.nivel,
      t.tramo,
      '13–15 leve · 9–12 moderado · 3–8 grave',
      t.conducta,
      `GCS ${total} (O${v.o} V${v.v} M${v.m}): ${t.tramo}`,
    )
  },
}
export default calc
