import type { Calculadora } from './tipos'
import { diaUTC, fechaChile, resultado, semanasDias } from './_util'

const calc: Calculadora = {
  id: 'eg-fur',
  nombre: 'Edad gestacional y FPP por FUR',
  categoria: 'gineco',
  tags: ['edad gestacional', 'fur', 'fpp', 'fecha probable de parto', 'naegele', 'embarazo'],
  poblacion: 'Embarazadas con FUR confiable y ciclos regulares',
  fuentes: [
    {
      cita: 'ACOG Committee Opinion No. 700: Methods for Estimating the Due Date. Obstet Gynecol 2017;129:e150-e154',
      año: 2017,
    },
  ],
  revisado: false,
  nota: 'FPP = FUR + 280 días. Si hay ecografía precoz, la edad gestacional se confirma o se corrige según la ecografía.',
  campos: [
    { id: 'fur', tipo: 'fecha', etiqueta: 'Fecha de última regla (FUR)' },
    { id: 'hoy', tipo: 'fecha', etiqueta: 'Fecha de cálculo', hoy: true },
  ],
  calcular(v) {
    const dias = diaUTC(String(v.hoy)) - diaUTC(String(v.fur))
    const fpp = fechaChile(diaUTC(String(v.fur)) + 280)
    if (dias < 0)
      return resultado(
        'EG por FUR',
        null,
        'FUR posterior a la fecha de cálculo',
        'alto',
        'revise las fechas',
        '',
        '',
      )
    const fuera = dias > 44 * 7
    return resultado(
      'EG por FUR',
      dias,
      `${semanasDias(dias)} · FPP ${fpp}`,
      fuera ? 'alto' : 'info',
      fuera ? 'más de 44 semanas: revise la FUR' : `FPP ${fpp}`,
      'Regla de Naegele (FUR + 280 días).',
      '',
      `EG por FUR: ${semanasDias(dias)}. FPP: ${fpp}`,
    )
  },
}
export default calc
