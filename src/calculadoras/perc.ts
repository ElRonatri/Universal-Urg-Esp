import type { Calculadora } from './tipos'
import { bool, resultado } from './_util'

const calc: Calculadora = {
  id: 'perc',
  nombre: 'PERC',
  categoria: 'adulto',
  tags: ['tep', 'tromboembolismo pulmonar', 'regla de exclusion'],
  poblacion: 'Adultos con baja probabilidad clínica de TEP (<15 %)',
  nota: 'Aplicar solo si la probabilidad clínica pretest de TEP es baja (<15 %).',
  fuentes: [
    {
      cita: 'Kline JA et al. Clinical criteria to prevent unnecessary diagnostic testing in emergency department patients with suspected pulmonary embolism. J Thromb Haemost',
      año: 2004,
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
    bool('fc', 'FC ≥ 100 lpm'),
    bool('spo2', 'SpO₂ < 95 %'),
    bool('edema', 'Edema unilateral de extremidad inferior'),
    bool('hemoptisis', 'Hemoptisis'),
    bool('cirugia', 'Cirugía o trauma en ≤4 semanas'),
    bool('previo', 'TVP o TEP previo'),
    bool('hormonas', 'Uso de hormonas (ACO, TRH o estrógenos)'),
  ],
  calcular(v) {
    const positivos =
      Number(v.edad) >= 50 ||
      ['fc', 'spo2', 'edema', 'hemoptisis', 'cirugia', 'previo', 'hormonas'].some((k) => v[k] === true)
    return positivos
      ? resultado(
          'PERC',
          null,
          'positivo',
          'intermedio',
          'no permite descartar TEP',
          'Al menos un criterio presente.',
          'Continuar estudio (dímero D según probabilidad).',
        )
      : resultado(
          'PERC',
          null,
          'negativo',
          'bajo',
          'TEP descartado clínicamente si la probabilidad pretest es baja',
          'Todos los criterios ausentes.',
          'Con baja probabilidad clínica (<15 %) no se requiere estudio adicional.',
        )
  },
}
export default calc
