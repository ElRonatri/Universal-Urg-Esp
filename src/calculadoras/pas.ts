import type { Calculadora } from './tipos'
import { bool, resultado, pts } from './_util'
import { sumaPuntos } from './evaluar'

const calc: Calculadora = {
  id: 'pas',
  nombre: 'Pediatric Appendicitis Score (PAS)',
  categoria: 'pediatria',
  tags: ['apendicitis', 'pas', 'samuel', 'dolor abdominal', 'pediatria'],
  poblacion: 'Niños con dolor abdominal y sospecha de apendicitis',
  fuentes: [{ cita: 'Samuel M. Pediatric appendicitis score. J Pediatr Surg 2002;37:877-881', año: 2002 }],
  revisado: false,
  nota: 'Los cortes de riesgo varían entre estudios y las validaciones posteriores mostraron menor rendimiento que la derivación: úselo junto a la clínica y la imagen.',
  campos: [
    bool('tos', 'Dolor en fosa ilíaca derecha con la tos, la percusión o el salto', 2),
    bool('fid', 'Dolor a la palpación en fosa ilíaca derecha', 2),
    bool('anorexia', 'Anorexia'),
    bool('fiebre', 'Fiebre ≥ 38 °C'),
    bool('vomitos', 'Náuseas o vómitos'),
    bool('migracion', 'Migración del dolor a la fosa ilíaca derecha'),
    bool('leucocitos', 'Leucocitosis > 10.000/mm³'),
    bool('neutrofilia', 'Neutrofilia ≥ 75 %'),
  ],
  calcular(v) {
    const total = sumaPuntos(calc, v)
    return resultado(
      'PAS',
      total,
      pts(total),
      'info',
      `${total} de 10`,
      'Mayor puntaje = mayor probabilidad de apendicitis. Los cortes publicados varían (p. ej. ≥ 6 en la derivación).',
      'Integrar con la evaluación clínica, la evolución y la imagen.',
    )
  },
}
export default calc
