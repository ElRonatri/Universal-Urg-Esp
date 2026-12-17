import { z } from 'zod'

const fuentePedMed = z.object({ label: z.string().min(1), url: z.string().url().optional() })

/** Esquema mínimo de un fármaco de PedMed. Los campos de dosis dependen de doseType y se dejan pasar. */
export const esquemaMedPed = z
  .object({
    id: z.string().min(1),
    name: z.string().min(1),
    category: z.string().min(1),
    doseType: z.enum([
      'standard',
      'weightDose',
      'azithromycin',
      'infusion',
      'ageTier',
      'weightTier',
      'fixed',
      'neonatalTier',
      'neonatalWeightTier',
    ]),
    venue: z.enum(['hospital', 'neonatal']).optional(),
    source: z.union([fuentePedMed, z.array(fuentePedMed).min(1)]),
    ageFlags: z
      .array(
        z.object({ maxMonths: z.number(), level: z.enum(['caution', 'contraindicated']), text: z.string() }),
      )
      .optional(),
    frequencyText: z.string().optional(),
    concentrationLabel: z.string().optional(),
    indication: z.string().optional(),
    generalWarning: z.string().optional(),
  })
  .passthrough()

export type MedPed = z.infer<typeof esquemaMedPed>
