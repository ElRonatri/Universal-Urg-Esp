import type { Calculadora } from './tipos'
import { bool, num, resultado } from './_util'

const CRIT = ['conjuntivas', 'boca', 'exantema', 'extremidades', 'adenopatia']

const calc: Calculadora = {
  id: 'kawasaki',
  nombre: 'Criterios de enfermedad de Kawasaki (AHA 2017)',
  categoria: 'pediatria',
  tags: ['kawasaki', 'fiebre prolongada', 'vasculitis', 'aneurisma coronario'],
  poblacion: 'Niños con fiebre',
  fuentes: [
    {
      cita: 'McCrindle BW et al. Diagnosis, treatment, and long-term management of Kawasaki disease: a scientific statement for health professionals from the American Heart Association. Circulation 2017;135:e927-e999',
      año: 2017,
    },
  ],
  revisado: false,
  nota: 'Excluir otras causas con hallazgos similares. Los lactantes pequeños suelen presentarse con formas incompletas.',
  campos: [
    num('dias', 'Días de fiebre', 'días', 0, 60),
    bool('conjuntivas', 'Inyección conjuntival bulbar bilateral sin exudado'),
    bool(
      'boca',
      'Cambios en labios y mucosa oral (labios rojos o fisurados, lengua aframbuesada, eritema faríngeo)',
    ),
    bool('exantema', 'Exantema polimorfo'),
    bool(
      'extremidades',
      'Cambios en extremidades (eritema o edema de manos y pies; descamación periungueal después)',
    ),
    bool('adenopatia', 'Adenopatía cervical ≥ 1,5 cm, habitualmente unilateral'),
  ],
  calcular(v) {
    const n = CRIT.filter((k) => v[k] === true).length
    const d = Number(v.dias)
    const [nivel, tramo, conducta] =
      d >= 5 && n >= 4
        ? ([
            'alto',
            'cumple criterios de Kawasaki clásico',
            'Evaluación pediátrica urgente, ecocardiograma e inmunoglobulina según protocolo.',
          ] as const)
        : d >= 4 && n >= 4
          ? ([
              'alto',
              '≥ 4 criterios con 4 días de fiebre: el diagnóstico puede hacerse con experiencia',
              'Evaluación pediátrica urgente.',
            ] as const)
          : d >= 5 && n >= 2
            ? ([
                'intermedio',
                'posible Kawasaki incompleto',
                'Aplicar el algoritmo de Kawasaki incompleto (PCR, VHS, laboratorio y ecocardiograma).',
              ] as const)
            : ([
                'info',
                'no cumple criterios',
                'Lactantes con fiebre ≥ 7 días sin causa: considerar Kawasaki incompleto.',
              ] as const)
    return resultado(
      'Kawasaki',
      n,
      `${n} de 5 criterios · ${d} días de fiebre`,
      nivel,
      tramo,
      'Clásico: fiebre ≥ 5 días y ≥ 4 de 5 criterios. Incompleto: fiebre ≥ 5 días con 2–3 criterios (AHA 2017).',
      conducta,
    )
  },
}
export default calc
