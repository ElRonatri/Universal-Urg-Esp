import type { Calculadora } from './tipos'
import { resultado } from './_util'

function etapa(g: number) {
  if (g >= 90) return 'G1'
  if (g >= 60) return 'G2'
  if (g >= 45) return 'G3a'
  if (g >= 30) return 'G3b'
  if (g >= 15) return 'G4'
  return 'G5'
}

const calc: Calculadora = {
  id: 'ckd-epi-2021',
  nombre: 'VFG estimada (CKD-EPI 2021)',
  categoria: 'general',
  tags: ['funcion renal', 'vfg', 'tfg', 'egfr', 'creatinina', 'renal'],
  poblacion: 'Adultos',
  fuentes: [
    {
      cita: 'Inker LA et al. New creatinine- and cystatin C-based equations to estimate GFR without race. N Engl J Med',
      año: 2021,
    },
    {
      cita: 'KDIGO 2012 Clinical Practice Guideline for the Evaluation and Management of CKD (etapas G)',
      año: 2013,
    },
  ],
  revisado: false,
  campos: [
    {
      id: 'edad',
      tipo: 'numero',
      etiqueta: 'Edad',
      unidad: 'años',
      min: 18,
      max: 120,
      desdeContexto: 'edadAños',
    },
    { id: 'cr', tipo: 'numero', etiqueta: 'Creatinina plasmática', unidad: 'mg/dL', min: 0.1, max: 20 },
    { id: 'sexo', tipo: 'sexo', etiqueta: 'Sexo', desdeContexto: 'sexo' },
  ],
  calcular(v) {
    const mujer = v.sexo === 'F'
    const k = mujer ? 0.7 : 0.9
    const a = mujer ? -0.241 : -0.302
    const r = Number(v.cr) / k
    const g =
      142 * Math.min(r, 1) ** a * Math.max(r, 1) ** -1.2 * 0.9938 ** Number(v.edad) * (mujer ? 1.012 : 1)
    const vfg = Math.round(g)
    const e = etapa(vfg)
    return resultado(
      'VFGe CKD-EPI 2021',
      vfg,
      `${vfg} mL/min/1,73 m²`,
      vfg < 30 ? 'alto' : vfg < 60 ? 'intermedio' : 'bajo',
      e,
      'G1 ≥90 · G2 60–89 · G3a 45–59 · G3b 30–44 · G4 15–29 · G5 <15',
      'Interpretar junto a albuminuria y cronicidad (>3 meses).',
    )
  },
}
export default calc
