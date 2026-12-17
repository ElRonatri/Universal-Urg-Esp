import type { Calculadora } from './tipos'
import { diaUTC, fechaChile, num, resultado, semanasDias } from './_util'

const calc: Calculadora = {
  id: 'eg-eco',
  nombre: 'Edad gestacional por ecografía',
  categoria: 'gineco',
  tags: ['edad gestacional', 'ecografia', 'fpp', 'redatacion', 'embarazo'],
  poblacion: 'Embarazadas con ecografía de datación',
  fuentes: [
    {
      cita: 'ACOG Committee Opinion No. 700: Methods for Estimating the Due Date. Obstet Gynecol 2017;129:e150-e154',
      año: 2017,
    },
  ],
  revisado: false,
  nota: 'Para decidir si corregir la FUR, compare esta EG con la de la FUR (calculadora EG por FUR) usando los umbrales de ACOG de la interpretación.',
  campos: [
    { id: 'fechaEco', tipo: 'fecha', etiqueta: 'Fecha de la ecografía' },
    num('sem', 'EG en la ecografía: semanas', 'semanas', 4, 42),
    num('dias', 'EG en la ecografía: días', 'días', 0, 6),
    { id: 'hoy', tipo: 'fecha', etiqueta: 'Fecha de cálculo', hoy: true },
  ],
  calcular(v) {
    const egEco = Number(v.sem) * 7 + Number(v.dias)
    const dias = egEco + diaUTC(String(v.hoy)) - diaUTC(String(v.fechaEco))
    const fpp = fechaChile(diaUTC(String(v.fechaEco)) - egEco + 280)
    if (diaUTC(String(v.hoy)) < diaUTC(String(v.fechaEco)))
      return resultado(
        'EG por eco',
        null,
        'ecografía posterior a la fecha de cálculo',
        'alto',
        'revise las fechas',
        '',
        '',
      )
    return resultado(
      'EG por ecografía',
      dias,
      `${semanasDias(dias)} · FPP ${fpp}`,
      'info',
      `FPP ${fpp}`,
      'Umbrales de ACOG para corregir la FUR según la EG de la ecografía: ≤ 8 6/7 sem > 5 días · 9–13 6/7 > 7 días · 14–15 6/7 > 7 días · 16–21 6/7 > 10 días · 22–27 6/7 > 14 días · ≥ 28 sem > 21 días.',
      '',
      `EG por ecografía (${Number(v.sem)} + ${Number(v.dias)} sem el ${fechaChile(diaUTC(String(v.fechaEco)))}): ${semanasDias(dias)}. FPP: ${fpp}`,
    )
  },
}
export default calc
