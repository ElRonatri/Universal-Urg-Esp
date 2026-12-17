import { z } from 'zod'
import { esquemaFuente } from '../patologias/esquema'

export const GRAVEDADES = ['riesgo-vital', 'urgente', 'no-urgente'] as const
export type Gravedad = (typeof GRAVEDADES)[number]
export const ETIQUETA_GRAVEDAD: Record<Gravedad, string> = {
  'riesgo-vital': 'Riesgo vital o tiempo-dependiente: descartar primero',
  urgente: 'Urgente',
  'no-urgente': 'No urgente (diagnóstico tras descartar lo grave)',
}

export const AMBITOS = ['adulto', 'pediatrico', 'gineco-obstetrico'] as const
export type Ambito = (typeof AMBITOS)[number]
export const ETIQUETA_AMBITO: Record<Ambito, string> = {
  adulto: 'Adulto',
  pediatrico: 'Pediatría',
  'gineco-obstetrico': 'Gineco-obstetricia',
}

/** Población de un ítem: si falta, aplica a todas. */
const poblacion = z.enum(['adulto', 'pediatrico']).optional()

/** `fuente` es la clave de `motivo.fuentes`; null = sin fuente: la UI lo marca [TODO]. */
const fuenteRef = z.string().min(1).nullable()

export const esquemaDiferencial = z.object({
  nombre: z.string().min(1),
  gravedad: z.enum(GRAVEDADES),
  claves: z.string().min(1).optional(),
  poblacion,
  fuente: fuenteRef,
})

export const esquemaRedFlag = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  texto: z.string().min(1),
  sugiere: z.string().min(1).optional(),
  poblacion,
  fuente: fuenteRef,
})

export const esquemaExamen = z.object({
  texto: z.string().min(1),
  cuando: z.string().min(1).optional(),
  poblacion,
  fuente: fuenteRef,
})

export const esquemaMotivo = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  nombre: z.string().min(1),
  sinonimos: z.array(z.string().min(1)),
  ambito: z.array(z.enum(AMBITOS)).min(1),
  alcance: z.string().min(1),
  /** Rango de edad en días en que aplica la guía del motivo; fuera de él la UI muestra `aviso`. */
  edadDias: z
    .object({
      min: z.number().int().min(0),
      max: z.number().int().positive(),
      fuente: z.string().min(1),
      aviso: z.string().min(1),
    })
    .optional(),
  fuentes: z.record(z.string(), esquemaFuente),
  diferenciales: z.array(esquemaDiferencial).min(1),
  redFlags: z.array(esquemaRedFlag).min(1),
  examenes: z.array(esquemaExamen).min(1),
  calculadoras: z.array(z.object({ id: z.string().min(1), poblacion, para: z.string().min(1).optional() })),
  patologias: z.array(z.string().min(1)),
  nota: z.string().min(1).optional(),
  revisado: z.boolean(),
})

export type Motivo = z.infer<typeof esquemaMotivo>
export type Diferencial = z.infer<typeof esquemaDiferencial>
export type RedFlag = z.infer<typeof esquemaRedFlag>
export type Examen = z.infer<typeof esquemaExamen>
