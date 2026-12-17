import type { Calculadora } from './tipos'
import { bool, resultado } from './_util'

const calc: Calculadora = {
  id: 'pecarn-tec',
  nombre: 'PECARN TEC',
  categoria: 'pediatria',
  tags: ['tec', 'traumatismo craneal', 'tomografia', 'tac', 'trauma'],
  poblacion: 'Menores de 18 años con TEC y GCS 14–15, dentro de 24 h',
  nota: 'Aplicar solo con GCS 14–15 y dentro de las 24 h del trauma. Los criterios marcados (<2 a) o (≥2 a) solo cuentan en ese grupo.',
  fuentes: [
    {
      cita: 'Kuppermann N et al. Identification of children at very low risk of clinically-important brain injuries after head trauma: a prospective cohort study. Lancet',
      año: 2009,
    },
  ],
  revisado: false,
  campos: [
    {
      id: 'edadMeses',
      tipo: 'numero',
      etiqueta: 'Edad',
      unidad: 'meses',
      min: 0,
      max: 216,
      desdeContexto: 'edadMeses',
    },
    bool('gcs14', 'GCS < 15'),
    bool(
      'mental',
      'Otros signos de alteración del estado mental',
      1,
      'Agitación, somnolencia, preguntas repetitivas o respuesta lenta',
    ),
    bool('fracturaPalpable', 'Fractura de cráneo palpable (<2 a)'),
    bool('basilar', 'Signos de fractura de base de cráneo (≥2 a)'),
    bool('hematoma', 'Hematoma de cuero cabelludo occipital, parietal o temporal (<2 a)'),
    bool('pdc', 'Pérdida de conciencia', 1, 'En <2 años cuenta si duró ≥5 segundos'),
    bool(
      'mecanismo',
      'Mecanismo grave',
      1,
      'Choque con eyección, muerte de un pasajero o volcamiento; peatón o ciclista sin casco atropellado; caída >0,9 m (<2 a) o >1,5 m (≥2 a); impacto de alta energía en la cabeza',
    ),
    bool('noNormal', 'No actúa normal según los padres (<2 a)'),
    bool('vomitos', 'Vómitos (≥2 a)'),
    bool('cefalea', 'Cefalea intensa (≥2 a)'),
  ],
  calcular(v) {
    const menor2 = Number(v.edadMeses) < 24
    const s = (k: string) => v[k] === true
    const altoRiesgo = menor2
      ? s('gcs14') || s('mental') || s('fracturaPalpable')
      : s('gcs14') || s('mental') || s('basilar')
    const intermedio = menor2
      ? s('hematoma') || s('pdc') || s('mecanismo') || s('noNormal')
      : s('pdc') || s('vomitos') || s('mecanismo') || s('cefalea')
    const grupo = menor2 ? '<2 años' : '≥2 años'
    if (altoRiesgo)
      return resultado(
        'PECARN',
        null,
        grupo,
        'alto',
        'TC recomendada',
        `Riesgo de lesión cerebral clínicamente importante ≈ ${menor2 ? '4,4' : '4,3'} %`,
        'Solicitar TC de cerebro.',
        `PECARN TEC (${grupo}): TC recomendada`,
      )
    if (intermedio)
      return resultado(
        'PECARN',
        null,
        grupo,
        'intermedio',
        'Observación vs TC',
        'Riesgo ≈ 0,9 %',
        'Observación o TC según experiencia del médico, número de hallazgos, empeoramiento, edad <3 meses y preferencia de los padres.',
        `PECARN TEC (${grupo}): observación vs TC`,
      )
    return resultado(
      'PECARN',
      null,
      grupo,
      'bajo',
      'TC no recomendada',
      `Riesgo ${menor2 ? '<0,02' : '<0,05'} %`,
      'No se recomienda TC.',
      `PECARN TEC (${grupo}): TC no recomendada`,
    )
  },
}
export default calc
