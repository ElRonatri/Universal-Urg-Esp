import type { Calculadora } from './tipos'
import { bool, resultado, pts } from './_util'
import { sumaPuntos } from './evaluar'

const calc: Calculadora = {
  id: 'cage',
  nombre: 'CAGE (consumo problemático de alcohol)',
  categoria: 'adulto',
  tags: ['alcohol', 'cage', 'tamizaje', 'oh', 'alcoholismo'],
  poblacion: 'Adultos',
  fuentes: [
    { cita: 'Ewing JA. Detecting alcoholism. The CAGE questionnaire. JAMA 1984;252:1905-1907', año: 1984 },
  ],
  revisado: false,
  nota: 'Es tamizaje: un resultado positivo requiere evaluación clínica. Detecta mal el consumo de riesgo sin dependencia (considerar AUDIT).',
  campos: [
    bool('cortar', '¿Ha sentido que debería disminuir (Cut down) lo que bebe?'),
    bool('molestia', '¿Le ha molestado (Annoyed) que lo critiquen por cómo bebe?'),
    bool('culpa', '¿Se ha sentido culpable (Guilty) por beber?'),
    bool('manana', '¿Ha bebido en la mañana para calmar los nervios o la resaca (Eye-opener)?'),
  ],
  calcular(v) {
    const t = sumaPuntos(calc, v)
    return resultado(
      'CAGE',
      t,
      pts(t),
      t >= 2 ? 'alto' : 'bajo',
      t >= 2 ? 'tamizaje positivo (≥ 2)' : 'tamizaje negativo',
      '≥ 2 respuestas afirmativas se considera clínicamente significativo.',
      t >= 2 ? 'Evaluación de consumo de alcohol y riesgo de abstinencia (CIWA-Ar si corresponde).' : '',
    )
  },
}
export default calc
