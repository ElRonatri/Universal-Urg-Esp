import type { Calculadora } from './tipos'
import { bool, resultado } from './_util'

const CRIT = ['temp', 'fc', 'fr', 'leuco']

const calc: Calculadora = {
  id: 'sirs',
  nombre: 'Criterios SIRS',
  categoria: 'adulto',
  tags: ['sirs', 'sepsis', 'respuesta inflamatoria'],
  poblacion: 'Adultos',
  fuentes: [
    {
      cita: 'Bone RC et al. Definitions for sepsis and organ failure and guidelines for the use of innovative therapies in sepsis (ACCP/SCCM Consensus Conference). Chest 1992;101:1644-1655',
      año: 1992,
    },
  ],
  revisado: false,
  nota: 'Desde Sepsis-3 (2016) la sepsis se define por disfunción orgánica (SOFA), no por SIRS.',
  campos: [
    bool('temp', 'Temperatura > 38 °C o < 36 °C'),
    bool('fc', 'FC > 90 lpm'),
    bool('fr', 'FR > 20 rpm o PaCO₂ < 32 mmHg'),
    bool('leuco', 'Leucocitos > 12.000 o < 4.000/µL, o > 10 % baciliformes'),
  ],
  calcular(v) {
    const n = CRIT.filter((k) => v[k] === true).length
    return resultado(
      'SIRS',
      n,
      `${n} de 4 criterios`,
      n >= 2 ? 'alto' : 'bajo',
      n >= 2 ? 'cumple SIRS' : 'no cumple SIRS',
      '≥ 2 criterios definen SIRS (consenso 1992).',
      n >= 2 ? 'Buscar foco infeccioso y disfunción orgánica (SOFA/qSOFA).' : '',
    )
  },
}
export default calc
