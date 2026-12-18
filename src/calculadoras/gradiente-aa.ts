import type { Calculadora } from './tipos'
import { num, resultado } from './_util'
import { formatear } from '../lib/numero'

const calc: Calculadora = {
  id: 'gradiente-aa',
  nombre: 'Gradiente alvéolo-arterial de O₂',
  categoria: 'general',
  tags: ['gradiente a-a', 'gases arteriales', 'hipoxemia', 'pao2', 'alveolo arterial'],
  poblacion: 'Adultos',
  fuentes: [
    {
      cita: 'Ecuación del gas alveolar: PAO₂ = FiO₂ × (Patm − 47) − PaCO₂ / 0,8 (cociente respiratorio 0,8)',
      año: null,
    },
    {
      cita: 'Mellemgaard K. The alveolar-arterial oxygen difference: its size and components in normal man. Acta Physiol Scand 1966;67:10-20 (gradiente esperado 2,5 + 0,21 × edad, aire ambiente)',
      año: 1966,
    },
  ],
  revisado: false,
  nota: 'El gradiente esperado por edad vale para aire ambiente (FiO₂ 21 %); con FiO₂ alta el gradiente normal aumenta. Patm a nivel del mar: 760 mmHg.',
  campos: [
    num('fio2', 'FiO₂', '%', 21, 100),
    num('pao2', 'PaO₂', 'mmHg', 20, 600),
    num('paco2', 'PaCO₂', 'mmHg', 10, 150),
    num('patm', 'Presión atmosférica', 'mmHg', 400, 800, { ayuda: '760 a nivel del mar' }),
    num('edad', 'Edad', 'años', 15, 120, { desdeContexto: 'edadAños' }),
  ],
  calcular(v) {
    const pA = (Number(v.fio2) / 100) * (Number(v.patm) - 47) - Number(v.paco2) / 0.8
    const g = pA - Number(v.pao2)
    const esperado = 2.5 + 0.21 * Number(v.edad)
    const aire = Number(v.fio2) === 21
    const alto = g > esperado
    return resultado(
      'Gradiente A-a',
      g,
      `${formatear(g, 1)} mmHg (PAO₂ ${formatear(pA, 1)})`,
      aire ? (alto ? 'alto' : 'bajo') : 'info',
      aire
        ? alto
          ? `aumentado (esperado ≤ ${formatear(esperado, 1)} mmHg)`
          : `normal para la edad (≤ ${formatear(esperado, 1)} mmHg)`
        : 'con FiO₂ > 21 % no se compara con el valor esperado por edad',
      'Gradiente aumentado: alteración V/Q, shunt o trastorno de difusión. Normal con hipoxemia: hipoventilación o FiO₂ baja.',
      '',
    )
  },
}
export default calc
