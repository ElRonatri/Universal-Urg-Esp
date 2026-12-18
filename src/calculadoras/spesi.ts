import type { Calculadora } from './tipos'
import { bool, resultado, pts } from './_util'
import { sumaPuntos } from './evaluar'

const calc: Calculadora = {
  id: 'spesi',
  nombre: 'sPESI (TEP simplificado)',
  categoria: 'adulto',
  tags: ['tep', 'pesi', 'tromboembolismo pulmonar', 'pronostico', 'alta precoz'],
  poblacion: 'Adultos con TEP confirmado',
  fuentes: [
    {
      cita: 'Jiménez D et al. Simplification of the pulmonary embolism severity index for prognostication in patients with acute symptomatic pulmonary embolism. Arch Intern Med 2010;170:1383-1389',
      año: 2010,
    },
  ],
  revisado: false,
  campos: [
    bool('edad', 'Edad > 80 años'),
    bool('cancer', 'Cáncer'),
    bool('cardiopulmonar', 'Insuficiencia cardiaca o enfermedad pulmonar crónica'),
    bool('fc', 'FC ≥ 110 lpm'),
    bool('pas', 'PAS < 100 mmHg'),
    bool('sat', 'SatO₂ < 90 %'),
  ],
  calcular(v) {
    const total = sumaPuntos(calc, v)
    return resultado(
      'sPESI',
      total,
      pts(total),
      total === 0 ? 'bajo' : 'alto',
      total === 0 ? 'bajo riesgo' : 'alto riesgo',
      'Mortalidad a 30 días en la derivación: 0 puntos ≈ 1,0 % · ≥ 1 punto ≈ 10,9 %.',
      total === 0
        ? 'Bajo riesgo: considerar manejo ambulatorio o alta precoz si no hay otros problemas.'
        : 'Hospitalizar; evaluar función del ventrículo derecho y troponina.',
    )
  },
}
export default calc
