import type { Calculadora } from './tipos'
import { bool, resultado } from './_util'

const G3 = ['cv', 'neuro', 'resp', 'renal', 'hep', 'hem']
const G2 = ['leuco', 'fiebre', 'edad', 'bili', 'alb']

const calc: Calculadora = {
  id: 'tokio-colangitis',
  nombre: 'Gravedad de colangitis aguda (Tokio 2018)',
  categoria: 'adulto',
  tags: ['colangitis', 'tokio', 'tg18', 'via biliar', 'cpre', 'sepsis biliar'],
  poblacion: 'Adultos con diagnóstico de colangitis aguda',
  fuentes: [
    {
      cita: 'Kiriyama S et al. Tokyo Guidelines 2018: diagnostic criteria and severity grading of acute cholangitis (with videos). J Hepatobiliary Pancreat Sci 2018;25:17-30',
      año: 2018,
    },
  ],
  revisado: false,
  nota: 'Gradúa la gravedad una vez hecho el diagnóstico (inflamación sistémica + colestasia + imagen).',
  campos: [
    bool('cv', 'Hipotensión que requiere dopamina ≥ 5 µg/kg/min o cualquier dosis de noradrenalina'),
    bool('neuro', 'Compromiso de conciencia'),
    bool('resp', 'PaO₂/FiO₂ < 300'),
    bool('renal', 'Oliguria o creatinina > 2,0 mg/dL'),
    bool('hep', 'INR > 1,5'),
    bool('hem', 'Plaquetas < 100.000/µL'),
    bool('leuco', 'Leucocitos > 12.000 o < 4.000/µL'),
    bool('fiebre', 'Fiebre ≥ 39 °C'),
    bool('edad', 'Edad ≥ 75 años'),
    bool('bili', 'Bilirrubina total ≥ 5 mg/dL'),
    bool('alb', 'Hipoalbuminemia (< 0,7 × límite inferior normal)'),
  ],
  calcular(v) {
    const n3 = G3.filter((k) => v[k] === true).length
    const n2 = G2.filter((k) => v[k] === true).length
    const g = n3 >= 1 ? 3 : n2 >= 2 ? 2 : 1
    return resultado(
      'Tokio 2018',
      g,
      `grado ${['I', 'II', 'III'][g - 1]}`,
      g === 3 ? 'alto' : g === 2 ? 'intermedio' : 'bajo',
      g === 3 ? 'grave (disfunción orgánica)' : g === 2 ? 'moderada' : 'leve',
      'Grado III: ≥ 1 disfunción orgánica. Grado II: ≥ 2 de leucocitos, fiebre ≥ 39 °C, edad ≥ 75, bilirrubina ≥ 5 o hipoalbuminemia. Grado I: el resto.',
      g === 3
        ? 'Soporte orgánico y drenaje biliar urgente cuando el paciente lo tolere.'
        : g === 2
          ? 'Drenaje biliar precoz además de antibióticos.'
          : 'Antibióticos; drenaje si no responde.',
    )
  },
}
export default calc
