import type { Calculadora } from './tipos'
import { bool, resultado } from './_util'

const ALTO = ['gcs', 'fractura', 'base', 'vomitos', 'edad']
const MEDIO = ['amnesia', 'mecanismo']

const calc: Calculadora = {
  id: 'canadian-ct-head',
  nombre: 'Regla canadiense de TC de cerebro',
  categoria: 'adulto',
  tags: ['tec', 'trauma craneal', 'tc', 'canadian ct head', 'regla canadiense'],
  poblacion: '≥ 16 años con TEC leve (GCS 13–15) y pérdida de conciencia, amnesia o desorientación',
  fuentes: [
    {
      cita: 'Stiell IG et al. The Canadian CT Head Rule for patients with minor head injury. Lancet 2001;357:1391-1396',
      año: 2001,
    },
  ],
  revisado: false,
  nota: 'No aplica en < 16 años, anticoagulados, convulsión postraumática, déficit focal, inestabilidad ni GCS < 13.',
  campos: [
    bool('gcs', 'GCS < 15 a las 2 horas del trauma'),
    bool('fractura', 'Sospecha de fractura de cráneo abierta o deprimida'),
    bool(
      'base',
      'Signos de fractura de base de cráneo (hemotímpano, ojos de mapache, otorraquia o rinorraquia, signo de Battle)',
    ),
    bool('vomitos', 'Vómitos (2 o más episodios)'),
    bool('edad', 'Edad ≥ 65 años'),
    bool('amnesia', 'Amnesia de lo ocurrido antes del impacto ≥ 30 minutos'),
    bool(
      'mecanismo',
      'Mecanismo peligroso (atropello, eyección del vehículo, caída de > 0,9 m o 5 escalones)',
    ),
  ],
  calcular(v) {
    const alto = ALTO.some((k) => v[k] === true)
    const medio = MEDIO.some((k) => v[k] === true)
    const [nivel, tramo, conducta] = alto
      ? (['alto', 'riesgo alto (intervención neuroquirúrgica)', 'TC de cerebro.'] as const)
      : medio
        ? (['intermedio', 'riesgo medio (lesión en la TC)', 'TC de cerebro.'] as const)
        : (['bajo', 'sin criterios', 'La regla no indica TC.'] as const)
    return resultado(
      'Regla canadiense de TC',
      null,
      alto || medio ? 'con criterios' : 'sin criterios',
      nivel,
      tramo,
      'Alto riesgo: 5 criterios. Riesgo medio: amnesia ≥ 30 min o mecanismo peligroso.',
      conducta,
      `Regla canadiense de TC: ${tramo}`,
    )
  },
}
export default calc
