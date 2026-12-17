import type { Calculadora } from './tipos'
import { bool, resultado, pts } from './_util'
import { sumaPuntos } from './evaluar'

const RIESGO = ['4,7 %', '4,7 %', '8,3 %', '13,2 %', '19,9 %', '26,2 %', '40,9 %', '40,9 %']

const calc: Calculadora = {
  id: 'timi',
  nombre: 'TIMI (SCA sin elevación del ST)',
  categoria: 'adulto',
  tags: ['timi', 'sca', 'angina inestable', 'iamsest', 'dolor toracico'],
  poblacion: 'Adultos con angina inestable o IAM sin elevación del ST',
  fuentes: [
    {
      cita: 'Antman EM et al. The TIMI risk score for unstable angina/non-ST elevation MI. JAMA 2000;284:835-842',
      año: 2000,
    },
  ],
  revisado: false,
  campos: [
    bool('edad', 'Edad ≥ 65 años'),
    bool(
      'fr',
      '≥ 3 factores de riesgo coronario',
      1,
      'HTA, dislipidemia, diabetes, tabaquismo, historia familiar',
    ),
    bool('ec', 'Enfermedad coronaria conocida (estenosis ≥ 50 %)'),
    bool('aas', 'Uso de aspirina en los últimos 7 días'),
    bool('angina', '≥ 2 episodios de angina en las últimas 24 horas'),
    bool('st', 'Desviación del ST ≥ 0,5 mm'),
    bool('marcadores', 'Marcadores cardiacos elevados'),
  ],
  calcular(v) {
    const total = sumaPuntos(calc, v)
    const nivel = total <= 2 ? 'bajo' : total <= 4 ? 'intermedio' : 'alto'
    return resultado(
      'TIMI',
      total,
      pts(total),
      nivel,
      `riesgo ${nivel === 'bajo' ? 'bajo' : nivel === 'intermedio' ? 'intermedio' : 'alto'}`,
      `Muerte, IAM o revascularización urgente a 14 días ≈ ${RIESGO[total]}`,
      'Integrar con ECG, troponinas y clínica.',
    )
  },
}
export default calc
