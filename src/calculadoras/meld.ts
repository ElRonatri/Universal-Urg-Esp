import type { Calculadora } from './tipos'
import { bool, num, resultado } from './_util'

const calc: Calculadora = {
  id: 'meld',
  nombre: 'MELD y MELD-Na',
  categoria: 'adulto',
  tags: ['meld', 'cirrosis', 'hepatopatia', 'trasplante hepatico'],
  poblacion: 'Adultos con hepatopatía crónica',
  fuentes: [
    {
      cita: 'Kamath PS et al. A model to predict survival in patients with end-stage liver disease. Hepatology 2001;33:464-470',
      año: 2001,
    },
    {
      cita: 'Kim WR et al. Hyponatremia and mortality among patients on the liver-transplant waiting list. N Engl J Med 2008;359:1018-1026',
      año: 2008,
    },
  ],
  revisado: false,
  nota: 'Versión MELD (UNOS) y MELD-Na. La asignación de trasplante en EE. UU. usa MELD 3.0 desde 2023 (no implementado aquí).',
  campos: [
    num('bili', 'Bilirrubina', 'mg/dL', 0.1, 80),
    num('inr', 'INR', '', 0.5, 20),
    num('cr', 'Creatinina', 'mg/dL', 0.1, 20),
    num('na', 'Sodio', 'mEq/L', 100, 180),
    bool('dialisis', 'Diálisis ≥ 2 veces en la última semana (o 24 h de hemofiltración)'),
  ],
  calcular(v) {
    const piso = (x: number) => Math.max(1, x)
    const cr = v.dialisis === true ? 4 : Math.min(4, piso(Number(v.cr)))
    const meldBruto =
      3.78 * Math.log(piso(Number(v.bili))) +
      11.2 * Math.log(piso(Number(v.inr))) +
      9.57 * Math.log(cr) +
      6.43
    const meld = Math.round(meldBruto)
    const na = Math.min(137, Math.max(125, Number(v.na)))
    const meldNa = meld > 11 ? Math.round(meld + 1.32 * (137 - na) - 0.033 * meld * (137 - na)) : meld
    return resultado(
      'MELD',
      meldNa,
      `MELD ${meld} · MELD-Na ${meldNa}`,
      meldNa >= 20 ? 'alto' : meldNa >= 10 ? 'intermedio' : 'bajo',
      'mortalidad a 3 meses aumenta con el puntaje',
      'Valores < 1 se llevan a 1; creatinina máxima 4 (o 4 si está en diálisis); sodio acotado a 125–137.',
      '',
      `MELD ${meld} · MELD-Na ${meldNa}`,
    )
  },
}
export default calc
