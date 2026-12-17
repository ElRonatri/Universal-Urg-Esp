import type { Calculadora } from './tipos'
import { resultado } from './_util'

const calc: Calculadora = {
  id: 'cockcroft-gault',
  nombre: 'Clearance de creatinina (Cockcroft-Gault)',
  categoria: 'general',
  tags: ['funcion renal', 'clearance', 'creatinina', 'ajuste de dosis', 'renal'],
  poblacion: 'Adultos',
  fuentes: [
    {
      cita: 'Cockcroft DW, Gault MH. Prediction of creatinine clearance from serum creatinine. Nephron',
      año: 1976,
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
    {
      id: 'peso',
      tipo: 'numero',
      etiqueta: 'Peso',
      unidad: 'kg',
      min: 20,
      max: 300,
      desdeContexto: 'pesoKg',
    },
    { id: 'cr', tipo: 'numero', etiqueta: 'Creatinina plasmática', unidad: 'mg/dL', min: 0.1, max: 20 },
    { id: 'sexo', tipo: 'sexo', etiqueta: 'Sexo', desdeContexto: 'sexo' },
  ],
  calcular(v) {
    const crcl =
      (((140 - Number(v.edad)) * Number(v.peso)) / (72 * Number(v.cr))) * (v.sexo === 'F' ? 0.85 : 1)
    const r = Math.round(crcl)
    return resultado(
      'ClCr Cockcroft-Gault',
      r,
      `${r} mL/min`,
      'info',
      'clearance estimado',
      'Usado habitualmente para ajustar dosis de fármacos.',
      'Ajustar dosis según ficha del fármaco.',
    )
  },
}
export default calc
