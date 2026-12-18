import type { Calculadora } from './tipos'
import { bool, resultado } from './_util'

const calc: Calculadora = {
  id: 'nexus',
  nombre: 'NEXUS (columna cervical)',
  categoria: 'adulto',
  tags: ['columna cervical', 'trauma', 'nexus', 'radiografia', 'tc cervical'],
  poblacion: 'Pacientes con trauma cerrado y sospecha de lesión cervical',
  fuentes: [
    {
      cita: 'Hoffman JR et al. Validity of a set of clinical criteria to rule out injury to the cervical spine in patients with blunt trauma (NEXUS). N Engl J Med 2000;343:94-99',
      año: 2000,
    },
  ],
  revisado: false,
  campos: [
    bool('linea', 'Dolor a la palpación en la línea media cervical posterior'),
    bool('focal', 'Déficit neurológico focal'),
    bool('conciencia', 'Alteración del nivel de alerta'),
    bool('intoxicacion', 'Evidencia de intoxicación'),
    bool('distractora', 'Lesión dolorosa distractora'),
  ],
  calcular(v) {
    const n = ['linea', 'focal', 'conciencia', 'intoxicacion', 'distractora'].filter(
      (k) => v[k] === true,
    ).length
    const imagen = n > 0
    return resultado(
      'NEXUS',
      n,
      imagen ? `${n} criterio(s) presente(s)` : 'ningún criterio presente',
      imagen ? 'alto' : 'bajo',
      imagen ? 'requiere imagen' : 'bajo riesgo: no requiere imagen',
      'La regla solo descarta lesión si los 5 criterios están ausentes.',
      imagen ? 'Estudio de imagen de columna cervical.' : 'Puede omitirse la imagen.',
    )
  },
}
export default calc
