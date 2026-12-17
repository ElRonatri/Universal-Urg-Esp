import type { Calculadora } from './tipos'
import { resultado } from './_util'

/** Holliday-Segar: 100/50/20 mL/kg/día y 4/2/1 mL/kg/h por tramos de 10 kg. */
export function holliday(kg: number): { mlDia: number; mlHora: number } {
  const t1 = Math.min(kg, 10)
  const t2 = Math.min(Math.max(kg - 10, 0), 10)
  const t3 = Math.max(kg - 20, 0)
  return {
    mlDia: Math.round(t1 * 100 + t2 * 50 + t3 * 20),
    mlHora: Math.round(t1 * 4 + t2 * 2 + t3 * 1),
  }
}

const calc: Calculadora = {
  id: 'holliday-segar',
  nombre: 'Holliday-Segar (mantención)',
  categoria: 'pediatria',
  tags: ['fluidos', 'hidratacion', 'mantencion', 'sueroterapia', '4-2-1'],
  poblacion: 'Niños (cálculo por peso)',
  fuentes: [
    {
      cita: 'Holliday MA, Segar WE. The maintenance need for water in parenteral fluid therapy. Pediatrics',
      año: 1957,
    },
  ],
  revisado: false,
  campos: [
    {
      id: 'peso',
      tipo: 'numero',
      etiqueta: 'Peso',
      unidad: 'kg',
      min: 0.5,
      max: 150,
      desdeContexto: 'pesoKg',
    },
  ],
  calcular(v) {
    const { mlDia, mlHora } = holliday(Number(v.peso))
    return resultado(
      'Holliday-Segar',
      mlHora,
      `${mlHora} mL/h (${mlDia} mL/día)`,
      'info',
      'requerimiento de mantención',
      '100 mL/kg (primeros 10 kg) + 50 mL/kg (10–20 kg) + 20 mL/kg (>20 kg) por día.',
      'Ajustar a la condición clínica; no incluye déficit ni pérdidas.',
    )
  },
}
export default calc
