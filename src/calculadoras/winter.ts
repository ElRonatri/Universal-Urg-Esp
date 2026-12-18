import type { Calculadora } from './tipos'
import { num, resultado } from './_util'
import { formatear } from '../lib/numero'

const calc: Calculadora = {
  id: 'winter',
  nombre: 'Fórmula de Winter (compensación de acidosis metabólica)',
  categoria: 'general',
  tags: ['winter', 'acidosis metabolica', 'gases', 'compensacion respiratoria', 'pco2 esperada'],
  poblacion: 'Pacientes con acidosis metabólica',
  fuentes: [
    {
      cita: 'Albert MS, Dell RB, Winters RW. Quantitative displacement of acid-base equilibrium in metabolic acidosis. Ann Intern Med 1967;66:312-322',
      año: 1967,
    },
  ],
  revisado: false,
  campos: [num('hco3', 'HCO₃⁻', 'mmol/L', 1, 40), num('paco2', 'PaCO₂ medida', 'mmHg', 5, 150)],
  calcular(v) {
    if (Number(v.hco3) >= 22)
      return resultado(
        'Winter',
        null,
        'no corresponde',
        'info',
        'HCO₃⁻ no está bajo: la fórmula de Winter solo se aplica en acidosis metabólica',
        '',
        '',
      )
    const esp = 1.5 * Number(v.hco3) + 8
    const pc = Number(v.paco2)
    const [nivel, tramo] =
      pc > esp + 2
        ? (['alto', 'PaCO₂ mayor a la esperada: acidosis respiratoria concomitante'] as const)
        : pc < esp - 2
          ? (['alto', 'PaCO₂ menor a la esperada: alcalosis respiratoria concomitante'] as const)
          : (['bajo', 'compensación respiratoria adecuada'] as const)
    return resultado(
      'Winter',
      esp,
      `PaCO₂ esperada ${formatear(esp - 2, 1)}–${formatear(esp + 2, 1)} mmHg`,
      nivel,
      tramo,
      'PaCO₂ esperada = 1,5 × HCO₃⁻ + 8 ± 2.',
      '',
    )
  },
}
export default calc
