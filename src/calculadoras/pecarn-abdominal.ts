import type { Calculadora } from './tipos'
import { bool, resultado } from './_util'

const CRIT = ['pared', 'gcs', 'sensibilidad', 'torax', 'dolor', 'mv', 'vomitos']

const calc: Calculadora = {
  id: 'pecarn-abdominal',
  nombre: 'PECARN trauma abdominal',
  categoria: 'pediatria',
  tags: ['trauma abdominal', 'pecarn', 'tc abdomen', 'lesion intraabdominal'],
  poblacion: 'Menores de 18 años con trauma abdominal cerrado',
  fuentes: [
    {
      cita: 'Holmes JF et al. Identifying children at very low risk of clinically important blunt abdominal injuries. Ann Emerg Med 2013;62:107-116',
      año: 2013,
    },
  ],
  revisado: false,
  campos: [
    bool('pared', 'Evidencia de trauma de pared abdominal o signo del cinturón'),
    bool('gcs', 'Glasgow < 14'),
    bool('sensibilidad', 'Sensibilidad abdominal'),
    bool('torax', 'Evidencia de trauma de pared torácica'),
    bool('dolor', 'Refiere dolor abdominal'),
    bool('mv', 'Murmullo vesicular disminuido'),
    bool('vomitos', 'Vómitos'),
  ],
  calcular(v) {
    const n = CRIT.filter((k) => v[k] === true).length
    return resultado(
      'PECARN abdominal',
      n,
      n ? `${n} predictor(es) presente(s)` : 'ningún predictor presente',
      n ? 'intermedio' : 'bajo',
      n
        ? 'no es de muy bajo riesgo'
        : 'muy bajo riesgo de lesión intraabdominal que requiera intervención (≈ 0,1 %)',
      'Sin ninguno de los 7 predictores el riesgo de lesión que requiere intervención fue ≈ 0,1 % en la derivación.',
      n
        ? 'Decidir TC según la clínica, el número de predictores y la observación.'
        : 'La TC de rutina no es necesaria según la regla.',
    )
  },
}
export default calc
