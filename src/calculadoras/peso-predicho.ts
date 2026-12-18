import type { Calculadora } from './tipos'
import { num, resultado } from './_util'
import { formatear } from '../lib/numero'

const calc: Calculadora = {
  id: 'peso-predicho',
  nombre: 'Peso corporal predicho y volumen corriente (ARDSNet)',
  categoria: 'adulto',
  tags: ['peso ideal', 'peso predicho', 'volumen corriente', 'ventilacion mecanica', 'ardsnet', 'sdra'],
  poblacion: 'Adultos en ventilación mecánica',
  fuentes: [
    {
      cita: 'ARDS Network. Ventilation with lower tidal volumes as compared with traditional tidal volumes for acute lung injury and the acute respiratory distress syndrome. N Engl J Med 2000;342:1301-1308',
      año: 2000,
    },
  ],
  revisado: false,
  nota: 'Peso ajustado (obesidad): [TODO] sin fuente verificada, no incluido.',
  campos: [
    { id: 'sexo', tipo: 'sexo', etiqueta: 'Sexo', desdeContexto: 'sexo' },
    num('talla', 'Talla', 'cm', 130, 230),
  ],
  calcular(v) {
    const ppc = (v.sexo === 'F' ? 45.5 : 50) + 0.91 * (Number(v.talla) - 152.4)
    const vt = (k: number) => formatear(Math.round(ppc * k), 0)
    return resultado(
      'Peso predicho',
      ppc,
      `${formatear(ppc, 1)} kg`,
      'info',
      `Vt 6 mL/kg: ${vt(6)} mL (rango 4–8 mL/kg: ${vt(4)}–${vt(8)} mL)`,
      'Hombres 50 + 0,91 × (talla − 152,4); mujeres 45,5 + 0,91 × (talla − 152,4). Vt inicial 6 mL/kg de peso predicho (ARDSNet).',
      'Ajustar según presión meseta (objetivo ≤ 30 cmH₂O en ARDSNet).',
    )
  },
}
export default calc
