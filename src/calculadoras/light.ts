import type { Calculadora } from './tipos'
import { num, resultado } from './_util'
import { formatear } from '../lib/numero'

const calc: Calculadora = {
  id: 'light',
  nombre: 'Criterios de Light (derrame pleural)',
  categoria: 'adulto',
  tags: ['derrame pleural', 'exudado', 'trasudado', 'light', 'toracocentesis'],
  poblacion: 'Adultos con derrame pleural y toracocentesis diagnóstica',
  fuentes: [
    {
      cita: 'Light RW et al. Pleural effusions: the diagnostic separation of transudates and exudates. Ann Intern Med 1972;77:507-513',
      año: 1972,
    },
  ],
  revisado: false,
  nota: 'Clasifica como exudado hasta un 25 % de los trasudados en pacientes con diuréticos (p. ej., insuficiencia cardiaca).',
  campos: [
    num('protPl', 'Proteínas en líquido pleural', 'g/dL', 0, 15),
    num('protS', 'Proteínas séricas', 'g/dL', 1, 15),
    num('ldhPl', 'LDH en líquido pleural', 'U/L', 0, 50000),
    num('ldhS', 'LDH sérica', 'U/L', 10, 10000),
    num('ldhLsn', 'Límite superior normal de la LDH sérica', 'U/L', 50, 1000, {
      ayuda: 'Según su laboratorio',
    }),
  ],
  calcular(v) {
    const rProt = Number(v.protPl) / Number(v.protS)
    const rLdh = Number(v.ldhPl) / Number(v.ldhS)
    const c1 = rProt > 0.5
    const c2 = rLdh > 0.6
    const c3 = Number(v.ldhPl) > (2 / 3) * Number(v.ldhLsn)
    const n = [c1, c2, c3].filter(Boolean).length
    const det = `proteínas P/S ${formatear(rProt, 2)}${c1 ? ' (> 0,5)' : ''} · LDH P/S ${formatear(rLdh, 2)}${c2 ? ' (> 0,6)' : ''} · LDH pleural ${c3 ? '>' : '≤'} 2/3 del LSN`
    return resultado(
      'Light',
      n,
      det,
      'info',
      n ? `exudado (${n} de 3 criterios)` : 'trasudado (ningún criterio)',
      'Exudado si cumple al menos uno: proteínas pleura/suero > 0,5; LDH pleura/suero > 0,6; LDH pleural > 2/3 del límite superior normal sérico.',
      n ? 'Estudiar la causa del exudado (citoquímico, cultivo, citología según la sospecha).' : '',
      `Light: ${n ? 'exudado' : 'trasudado'} (${det})`,
    )
  },
}
export default calc
