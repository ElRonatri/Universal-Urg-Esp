import type { Calculadora } from './tipos'
import { bool, resultado, pts } from './_util'
import { sumaPuntos } from './evaluar'

const MORTALIDAD = ['0,7 %', '2,1 %', '9,2 %', '14,5 %', '40 %', '57 %']

const calc: Calculadora = {
  id: 'curb65',
  nombre: 'CURB-65',
  categoria: 'adulto',
  tags: ['neumonia', 'nac', 'gravedad', 'hospitalizacion'],
  poblacion: 'Adultos con neumonía adquirida en la comunidad',
  fuentes: [
    {
      cita: 'Lim WS et al. Defining community acquired pneumonia severity on presentation to hospital. Thorax',
      año: 2003,
    },
  ],
  revisado: false,
  campos: [
    bool('confusion', 'Confusión'),
    bool('urea', 'Urea > 7 mmol/L', 1, '= urea > 42 mg/dL o BUN (nitrógeno ureico) > 19 mg/dL'),
    bool('fr', 'FR ≥ 30 rpm'),
    bool('pa', 'PAS < 90 o PAD ≤ 60 mmHg'),
    {
      id: 'edad',
      tipo: 'numero',
      etiqueta: 'Edad',
      unidad: 'años',
      min: 18,
      max: 120,
      desdeContexto: 'edadAños',
    },
  ],
  calcular(v) {
    const total = sumaPuntos(calc, v) + (Number(v.edad) >= 65 ? 1 : 0)
    const [nivel, tramo, conducta] =
      total <= 1
        ? (['bajo', 'gravedad baja', 'Considerar manejo ambulatorio.'] as const)
        : total === 2
          ? (['intermedio', 'gravedad moderada', 'Considerar hospitalización.'] as const)
          : ([
              'alto',
              'gravedad alta',
              total >= 4 ? 'Hospitalizar; evaluar ingreso a UCI.' : 'Hospitalizar.',
            ] as const)
    return resultado(
      'CURB-65',
      total,
      pts(total),
      nivel,
      tramo,
      `Mortalidad a 30 días ≈ ${MORTALIDAD[total]}`,
      conducta,
    )
  },
}
export default calc
