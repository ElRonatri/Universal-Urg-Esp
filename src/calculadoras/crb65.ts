import type { Calculadora } from './tipos'
import { bool, resultado, pts } from './_util'
import { sumaPuntos } from './evaluar'

const calc: Calculadora = {
  id: 'crb65',
  nombre: 'CRB-65 (sin urea)',
  categoria: 'adulto',
  tags: ['neumonia', 'nac', 'crb65', 'gravedad', 'atencion primaria'],
  poblacion: 'Adultos con neumonía adquirida en la comunidad, cuando no se dispone de urea',
  fuentes: [
    {
      cita: 'Lim WS et al. Defining community acquired pneumonia severity on presentation to hospital: an international derivation and validation study. Thorax 2003;58:377-382',
      año: 2003,
    },
    {
      cita: 'Lim WS et al. BTS guidelines for the management of community acquired pneumonia in adults: update 2009. Thorax 2009;64 Suppl 3:iii1-55',
      año: 2009,
    },
  ],
  revisado: false,
  campos: [
    bool('confusion', 'Confusión de inicio reciente'),
    bool('fr', 'FR ≥ 30 rpm'),
    bool('pa', 'PAS < 90 o PAD ≤ 60 mmHg'),
    bool('edad', 'Edad ≥ 65 años'),
  ],
  calcular(v) {
    const total = sumaPuntos(calc, v)
    const [nivel, tramo, conducta] =
      total === 0
        ? (['bajo', 'riesgo bajo', 'Probable manejo ambulatorio (BTS 2009).'] as const)
        : total <= 2
          ? ([
              'intermedio',
              'riesgo intermedio',
              'Considerar derivación y evaluación hospitalaria (BTS 2009).',
            ] as const)
          : (['alto', 'riesgo alto', 'Hospitalización urgente (BTS 2009).'] as const)
    return resultado(
      'CRB-65',
      total,
      pts(total),
      nivel,
      tramo,
      '0: bajo · 1–2: intermedio · 3–4: alto',
      conducta,
    )
  },
}
export default calc
