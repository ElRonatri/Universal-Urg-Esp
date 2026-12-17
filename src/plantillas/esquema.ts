import { z } from 'zod'

export const esquemaFuente = z.object({
  cita: z.string().min(1),
  año: z.number().int().min(1900).max(2100).nullable(),
  url: z.string().optional(),
})

export const CATEGORIAS_PLANTILLA = ['adulto', 'pediatria', 'gineco'] as const

export const esquemaPlantilla = z.object({
  id: z.string().min(1),
  titulo: z.string().trim().min(1, 'El título es obligatorio'),
  categoria: z.enum(CATEGORIAS_PLANTILLA),
  diagnostico: z.string().trim().min(1, 'El diagnóstico es obligatorio'),
  cie10: z.string().nullable(),
  indicaciones: z.string(),
  medicamentos: z.string(),
  signosAlarma: z.string(),
  controles: z.string(),
  derivacion: z.string(),
  licenciaDias: z.number().int().min(0).max(365).nullable(),
  fuentes: z.array(esquemaFuente),
  ejemplo: z.boolean(),
  revisado: z.boolean(),
  actualizadoEn: z.number(),
})

export type Plantilla = z.infer<typeof esquemaPlantilla>

export const ETIQUETA_CATEGORIA_PLANTILLA: Record<Plantilla['categoria'], string> = {
  adulto: 'Adultos',
  pediatria: 'Pediatría',
  gineco: 'Gineco-obstetricia',
}
