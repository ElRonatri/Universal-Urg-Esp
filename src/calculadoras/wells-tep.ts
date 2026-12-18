import type { Calculadora } from './tipos'
import { bool, resultado, pts } from './_util'
import { sumaPuntos } from './evaluar'

const calc: Calculadora = {
  id: 'wells-tep',
  nombre: 'Wells para TEP',
  categoria: 'adulto',
  tags: ['tep', 'tromboembolismo pulmonar', 'embolia', 'disnea', 'dimero d'],
  poblacion: 'Adultos con sospecha de TEP',
  fuentes: [
    {
      cita: 'Wells PS et al. Derivation of a simple clinical model to categorize patients probability of pulmonary embolism. Thromb Haemost',
      año: 2000,
    },
  ],
  revisado: false,
  campos: [
    bool('tvp', 'Signos clínicos de TVP', 3),
    bool('tepProbable', 'TEP es el diagnóstico más probable', 3),
    bool('fc', 'FC > 100 lpm', 1.5),
    bool('inmovilizacion', 'Inmovilización ≥3 días o cirugía en las 4 semanas previas', 1.5),
    bool('previo', 'TVP o TEP previo', 1.5),
    bool('hemoptisis', 'Hemoptisis', 1),
    bool('cancer', 'Cáncer activo', 1),
  ],
  calcular(v) {
    const total = sumaPuntos(calc, v)
    const tres = total < 2 ? 'baja' : total <= 6 ? 'moderada' : 'alta'
    const dos = total <= 4 ? 'TEP improbable' : 'TEP probable'
    const nivel = total > 6 ? 'alto' : total > 4 ? 'intermedio' : 'bajo'
    const conducta =
      total <= 4
        ? 'TEP improbable: dímero D; si es negativo se descarta. Con probabilidad baja considerar PERC.'
        : 'TEP probable: angio-TC de tórax.'
    return resultado(
      'Wells TEP',
      total,
      pts(total),
      nivel,
      `probabilidad ${tres} · ${dos}`,
      'Tres niveles: <2 baja · 2–6 moderada · >6 alta. Dos niveles: ≤4 improbable · >4 probable',
      conducta,
    )
  },
}
export default calc
