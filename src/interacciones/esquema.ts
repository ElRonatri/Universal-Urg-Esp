import { z } from 'zod'
import { esquemaFuente } from '../patologias/esquema'

export const EFECTOS = ['qt', 'serotoninergico', 'depresor-snc'] as const
export type Efecto = (typeof EFECTOS)[number]

export const SEVERIDADES = ['contraindicada', 'grave', 'moderada'] as const
export type Severidad = (typeof SEVERIDADES)[number]

export const CATEGORIAS = [
  'qt',
  'serotoninergico',
  'depresor-snc',
  'hiperkalemia',
  'sangrado',
  'nefrotoxicidad',
  'toxicidad',
  'absorcion',
  'hipotension',
  'precipitacion',
] as const

export const esquemaFarmacoInteraccion = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  nombre: z.string().min(1),
  sinonimos: z.array(z.string()).default([]),
  grupos: z.array(z.string().regex(/^[a-z0-9-]+$/)).default([]),
  efectos: z.array(z.object({ efecto: z.enum(EFECTOS), fuente: esquemaFuente })).default([]),
  nota: z.string().optional(),
})

export const esquemaInteraccion = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  /** Cada conjunto: ids de fármacos o "@grupo". Se activa si cada conjunto aporta un fármaco distinto. */
  participantes: z.array(z.array(z.string().min(1)).min(1)).min(2),
  severidad: z.enum(SEVERIDADES),
  categoria: z.enum(CATEGORIAS),
  efecto: z.string().min(1),
  mecanismo: z.string().min(1),
  conducta: z.string().min(1),
  fuente: esquemaFuente,
  revisado: z.boolean(),
})

export const esquemaEfectoAditivo = z.object({
  efecto: z.enum(EFECTOS),
  titulo: z.string().min(1),
  severidad: z.enum(SEVERIDADES),
  conducta: z.string().min(1),
  /** Fuente de la combinación (severidad y conducta). null = [TODO]: solo hay fuentes por fármaco. */
  fuente: esquemaFuente.nullable(),
  revisado: z.boolean(),
})

export type FarmacoInteraccion = z.infer<typeof esquemaFarmacoInteraccion>
export type Interaccion = z.infer<typeof esquemaInteraccion>
export type EfectoAditivo = z.infer<typeof esquemaEfectoAditivo>

export const ETIQUETA_SEVERIDAD: Record<Severidad, string> = {
  contraindicada: 'Contraindicada',
  grave: 'Grave',
  moderada: 'Moderada',
}

export const TEXTO_INCOMPLETA =
  'Base de interacciones incompleta: la ausencia de alerta no significa ausencia de interacción.'
