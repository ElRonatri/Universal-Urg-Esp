import type { Calculadora } from './tipos'
import { num, resultado } from './_util'
import { formatear } from '../lib/numero'

const calc: Calculadora = {
  id: 'anion-gap',
  nombre: 'Anion gap (corregido por albúmina)',
  categoria: 'general',
  tags: ['anion gap', 'brecha anionica', 'acidosis metabolica', 'acido base', 'albumina'],
  poblacion: 'Adultos y niños',
  fuentes: [
    {
      cita: 'Kraut JA, Madias NE. Serum anion gap: its uses and limitations in clinical medicine. Clin J Am Soc Nephrol 2007;2:162-174',
      año: 2007,
    },
    {
      cita: 'Figge J, Jabor A, Kazda A, Fencl V. Anion gap and hypoalbuminemia. Crit Care Med 1998;26:1807-1810',
      año: 1998,
    },
  ],
  revisado: false,
  nota: 'El rango normal depende del laboratorio y del analizador: compárelo con el valor de referencia local.',
  campos: [
    num('na', 'Sodio', 'mEq/L', 90, 200),
    num('cl', 'Cloro', 'mEq/L', 50, 160),
    num('hco3', 'Bicarbonato', 'mEq/L', 1, 60),
    num('alb', 'Albúmina', 'g/dL', 0.5, 6, { opcional: true, ayuda: 'Para corregir por hipoalbuminemia' }),
  ],
  calcular(v) {
    const ag = Number(v.na) - (Number(v.cl) + Number(v.hco3))
    const corr = typeof v.alb === 'number' ? ag + 2.5 * (4 - v.alb) : null
    const texto = `${formatear(ag, 1)} mEq/L${corr !== null ? ` (corregido por albúmina: ${formatear(corr, 1)})` : ''}`
    return resultado(
      'Anion gap',
      Math.round(ag * 10) / 10,
      texto,
      'info',
      'anion gap = Na − (Cl + HCO₃)',
      'Corrección por albúmina: + 2,5 mEq/L por cada 1 g/dL de albúmina bajo 4 g/dL.',
      'Interpretar con el rango de referencia del laboratorio y el contexto ácido-base.',
      `Anion gap ${texto}`,
    )
  },
}
export default calc
