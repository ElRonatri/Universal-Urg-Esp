import type { Calculadora } from './tipos'
import { bool, op, resultado, pts } from './_util'
import { sumaPuntos } from './evaluar'

const calc: Calculadora = {
  id: 'centor-mcisaac',
  nombre: 'Centor modificado (McIsaac)',
  categoria: 'general',
  tags: ['faringitis', 'faringoamigdalitis', 'estreptococo', 'centor', 'mcisaac'],
  poblacion: 'Niños ≥ 3 años y adultos con odinofagia',
  fuentes: [
    {
      cita: 'Centor RM et al. The diagnosis of strep throat in adults in the emergency room. Med Decis Making 1981;1:239-246',
      año: 1981,
    },
    {
      cita: 'McIsaac WJ et al. A clinical score to reduce unnecessary antibiotic use in patients with sore throat. CMAJ 1998;158:75-83',
      año: 1998,
    },
    {
      cita: 'McIsaac WJ et al. Empirical validation of guidelines for the management of pharyngitis in children and adults. CMAJ 2000;163:811-815',
      año: 2000,
    },
  ],
  revisado: false,
  campos: [
    bool('fiebre', 'Temperatura > 38 °C'),
    bool('tos', 'Ausencia de tos'),
    bool('adenopatias', 'Adenopatías cervicales anteriores sensibles o aumentadas de tamaño'),
    bool('exudado', 'Aumento de volumen o exudado amigdalino'),
    op('edad', 'Edad', [
      ['3-14', '3–14 años', 1],
      ['15-44', '15–44 años', 0],
      ['45+', '≥ 45 años', -1],
    ]),
  ],
  calcular(v) {
    const t = sumaPuntos(calc, v)
    const [nivel, conducta] =
      t <= 1
        ? (['bajo', 'Sin cultivo ni antibiótico.'] as const)
        : t <= 3
          ? (['intermedio', 'Cultivo o test rápido; antibiótico solo si es positivo.'] as const)
          : (['alto', 'Cultivo o test rápido; considerar antibiótico empírico.'] as const)
    return resultado(
      'Centor/McIsaac',
      t,
      pts(t),
      nivel,
      t <= 1 ? 'probabilidad baja de estreptococo' : t <= 3 ? 'probabilidad intermedia' : 'probabilidad alta',
      '≤ 1: sin estudio · 2–3: estudiar · ≥ 4: estudiar o tratar empíricamente (McIsaac 2000).',
      conducta,
    )
  },
}
export default calc
