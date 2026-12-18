import type { Calculadora } from './tipos'
import { num, op, resultado } from './_util'
import { formatear } from '../lib/numero'

const calc: Calculadora = {
  id: 'goteo',
  nombre: 'Goteo: mL/h ↔ gotas/min',
  categoria: 'general',
  tags: ['goteo', 'gotas por minuto', 'mL/h', 'infusion', 'microgotero', 'macrogotero'],
  poblacion: 'Todos',
  fuentes: [
    {
      cita: 'Conversión aritmética: gotas/min = mL/h × factor de goteo ÷ 60. El factor (gotas/mL) lo indica el envase del equipo de infusión',
      año: null,
    },
  ],
  revisado: false,
  aritmetica: true,
  nota: 'Verifique el factor de goteo en el envase del equipo: varía entre fabricantes.',
  campos: [
    op('sentido', 'Convertir', [
      ['mlh', 'mL/h → gotas/min', 0],
      ['gotas', 'gotas/min → mL/h', 0],
    ]),
    num('valor', 'Valor a convertir', 'mL/h o gotas/min', 0.1, 5000),
    op('factor', 'Factor del equipo', [
      ['20', 'Macrogotero 20 gotas/mL', 0],
      ['15', 'Macrogotero 15 gotas/mL', 0],
      ['10', 'Macrogotero 10 gotas/mL', 0],
      ['60', 'Microgotero 60 gotas/mL', 0],
    ]),
  ],
  calcular(v) {
    const f = Number(v.factor)
    const x = Number(v.valor)
    const [r, u, de] =
      v.sentido === 'mlh' ? [(x * f) / 60, 'gotas/min', 'mL/h'] : [(x * 60) / f, 'mL/h', 'gotas/min']
    const t = `${formatear(Math.round(r * 10) / 10, 1)} ${u}`
    return resultado(
      'Goteo',
      Math.round(r * 10) / 10,
      t,
      'info',
      `${formatear(x, 1)} ${de} con equipo de ${f} gotas/mL`,
      'Con microgotero (60 gotas/mL), gotas/min = mL/h.',
      '',
      `Goteo: ${formatear(x, 1)} ${de} = ${t} (equipo ${f} gotas/mL)`,
    )
  },
}
export default calc
