import { z } from 'zod'

const AÑO_MAX = new Date().getFullYear()

export const esquemaFuente = z.object({
  cita: z.string().min(1),
  año: z.number().int().min(1900).max(AÑO_MAX).nullable(),
  url: z.string().url().optional(),
})

export const GRUPOS = [
  'penicilina',
  'cefalosporina',
  'macrolido',
  'aine',
  'sulfonamida',
  'quinolona',
  'nitrofurantoina',
  'paracetamol',
  'tetraciclina',
  'corticoide',
  'antiemetico',
  'fosfomicina',
  'adrenergico',
] as const
export type Grupo = (typeof GRUPOS)[number]

export const ETIQUETA_GRUPO: Record<Grupo, string> = {
  penicilina: 'penicilinas',
  cefalosporina: 'cefalosporinas',
  macrolido: 'macrólidos',
  aine: 'AINE',
  sulfonamida: 'sulfonamidas',
  quinolona: 'quinolonas',
  nitrofurantoina: 'nitrofurantoína',
  paracetamol: 'paracetamol',
  tetraciclina: 'tetraciclinas',
  corticoide: 'corticoides',
  antiemetico: 'antieméticos',
  fosfomicina: 'fosfomicina',
  adrenergico: 'adrenérgicos',
}

const esquemaIndicacion = z
  .object({
    base: z.enum(['dia', 'dosis']),
    mgKgMin: z.number().positive(),
    mgKgMax: z.number().positive(),
    tomasDia: z.number().int().positive().nullable(),
    topeDosisMg: z.number().positive().optional(),
    topeDiaMg: z.number().positive().optional(),
  })
  .refine((i) => i.mgKgMin <= i.mgKgMax, 'mgKgMin debe ser ≤ mgKgMax')
  .refine((i) => i.base === 'dosis' || i.tomasDia !== null, 'Con base "dia" se requieren tomasDia')

const esquemaTramoRenal = z.object({
  clcrMenorQue: z.number().positive(),
  texto: z.string().min(1),
  evitar: z.boolean().default(false),
})

const esquemaAlertaGestacion = z.object({
  nivel: z.enum(['evitar', 'precaucion', 'compatible']),
  desdeSemana: z.number().int().min(0).max(42).optional(),
  hastaSemana: z.number().int().min(0).max(42).optional(),
  texto: z.string().min(1),
  fuente: esquemaFuente,
})

const esquemaDosisPeso = z.object({
  tipo: z.literal('peso'),
  pedmedId: z.string().min(1),
  indicacion: esquemaIndicacion.optional(),
  presentacionId: z.string().optional(),
})

const esquemaDosisFija = z.object({
  tipo: z.literal('fija'),
  texto: z.string().min(1),
  pedmedId: z.string().optional(),
})

export const esquemaItem = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  farmaco: z.string().min(1),
  poblacion: z.enum(['adulto', 'pediatrico']),
  linea: z.enum(['primera', 'alternativa', 'alergia']),
  grupos: z.array(z.enum(GRUPOS)),
  dosis: z.discriminatedUnion('tipo', [esquemaDosisPeso, esquemaDosisFija]),
  via: z.string().min(1),
  frecuencia: z.string().min(1),
  duracion: z.string().min(1),
  edadMinMeses: z.number().min(0).optional(),
  edadMaxMeses: z.number().positive().optional(),
  ajusteRenal: z.array(esquemaTramoRenal).optional(),
  fuenteRenal: esquemaFuente.optional(),
  embarazo: esquemaAlertaGestacion.optional(),
  lactancia: esquemaAlertaGestacion.omit({ desdeSemana: true, hastaSemana: true }).optional(),
  nota: z.string().optional(),
  fuente: esquemaFuente,
})

export const esquemaPatologia = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  nombre: z.string().min(1),
  tags: z.array(z.string()),
  notas: z.array(z.string()).default([]),
  items: z.array(esquemaItem).min(1),
  revisado: z.boolean(),
})

export const esquemaPresentacion = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  pedmedId: z.string().min(1),
  texto: z.string().min(1),
  forma: z.string().min(1),
  mgPorMl: z.number().positive(),
  fuente: esquemaFuente,
  revisado: z.boolean(),
})

export type Fuente = z.infer<typeof esquemaFuente>
export type Indicacion = z.infer<typeof esquemaIndicacion>
export type TramoRenal = z.infer<typeof esquemaTramoRenal>
export type ItemEsquema = z.infer<typeof esquemaItem>
export type Patologia = z.infer<typeof esquemaPatologia>
export type Presentacion = z.infer<typeof esquemaPresentacion>

export const ETIQUETA_LINEA: Record<ItemEsquema['linea'], string> = {
  primera: 'Primera línea',
  alternativa: 'Alternativa',
  alergia: 'Alergia a penicilina u otra contraindicación',
}
