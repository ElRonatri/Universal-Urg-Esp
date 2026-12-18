import type { Calculadora } from './tipos'
import { op, resultado, pts } from './_util'
import { sumaPuntos } from './evaluar'

const calc: Calculadora = {
  id: 'pram',
  nombre: 'PRAM (gravedad de crisis asmática)',
  categoria: 'pediatria',
  tags: ['asma', 'crisis asmatica', 'pram', 'broncoespasmo'],
  poblacion: 'Niños con crisis asmática (validado de 3 a 17 años)',
  fuentes: [
    {
      cita: 'Chalut DS, Ducharme FM, Davis GM. The Preschool Respiratory Assessment Measure (PRAM): a responsive index of acute asthma severity. J Pediatr 2000;137:762-768',
      año: 2000,
    },
    {
      cita: 'Ducharme FM et al. The Pediatric Respiratory Assessment Measure: a valid clinical score for assessing acute asthma severity from toddlers to teenagers. J Pediatr 2008;152:476-480',
      año: 2008,
    },
  ],
  revisado: false,
  campos: [
    op('sat', 'SatO₂ (aire ambiente)', [
      ['>=95', '≥ 95 %', 0],
      ['92-94', '92–94 %', 1],
      ['<92', '< 92 %', 2],
    ]),
    op('supraesternal', 'Retracción supraesternal', [
      ['no', 'Ausente', 0],
      ['si', 'Presente', 2],
    ]),
    op('escalenos', 'Contracción de escalenos', [
      ['no', 'Ausente', 0],
      ['si', 'Presente', 2],
    ]),
    op('entrada', 'Entrada de aire', [
      ['normal', 'Normal', 0],
      ['bases', 'Disminuida en las bases', 1],
      ['difusa', 'Disminuida en forma difusa', 2],
      ['ausente', 'Ausente o mínima', 3],
    ]),
    op('sibilancias', 'Sibilancias', [
      ['no', 'Ausentes', 0],
      ['esp', 'Solo espiratorias', 1],
      ['insp', 'Inspiratorias y espiratorias', 2],
      ['audibles', 'Audibles sin estetoscopio, o tórax silente', 3],
    ]),
  ],
  calcular(v) {
    const t = sumaPuntos(calc, v)
    const [nivel, tramo] =
      t <= 3
        ? (['bajo', 'crisis leve'] as const)
        : t <= 7
          ? (['intermedio', 'crisis moderada'] as const)
          : (['alto', 'crisis grave'] as const)
    return resultado('PRAM', t, pts(t), nivel, tramo, '0–3: leve · 4–7: moderada · 8–12: grave.', '')
  },
}
export default calc
