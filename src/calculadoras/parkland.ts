import type { Calculadora } from './tipos'
import { num, resultado } from './_util'
import { formatear } from '../lib/numero'

const calc: Calculadora = {
  id: 'parkland',
  nombre: 'Parkland (reposición en quemados)',
  categoria: 'general',
  tags: ['quemados', 'quemadura', 'parkland', 'reposicion', 'ringer'],
  poblacion: 'Gran quemado (adulto; en niños agregar mantención)',
  fuentes: [
    {
      cita: 'Baxter CR, Shires T. Physiological response to crystalloid resuscitation of severe burns. Ann N Y Acad Sci 1968;150:874-894',
      año: 1968,
    },
  ],
  revisado: false,
  nota: 'Estimación inicial: ajustar según diuresis y respuesta clínica. El % de superficie no incluye quemaduras de primer grado. Las horas se cuentan desde la quemadura, no desde la llegada.',
  campos: [
    num('peso', 'Peso', 'kg', 1, 300, { desdeContexto: 'pesoKg' }),
    num('scq', 'Superficie corporal quemada', '%', 1, 100),
  ],
  calcular(v) {
    const total = 4 * Number(v.peso) * Number(v.scq)
    const mitad = total / 2
    const t = `${formatear(Math.round(total))} mL en 24 h`
    return resultado(
      'Parkland',
      Math.round(total),
      t,
      'info',
      '4 mL × kg × % SCQ',
      `Primeras 8 h desde la quemadura: ${formatear(Math.round(mitad))} mL (${formatear(Math.round(mitad / 8))} mL/h). Siguientes 16 h: ${formatear(Math.round(mitad))} mL (${formatear(Math.round(mitad / 16))} mL/h).`,
      'Cristaloide (Ringer lactato). Ajustar según diuresis.',
    )
  },
}
export default calc
