import { describe, expect, it } from 'vitest'
import { clcrDelPaciente, dosisPeso, redondeoPractico, tramoRenal } from './dosis'
import { PACIENTE_VACIO, type Paciente } from '../paciente/modelo'
import type { ItemEsquema, Presentacion } from './esquema'

const fuente = { cita: 'Caso construido para test', año: 2024 }
const pac = (p: Partial<Paciente>): Paciente => ({ ...PACIENTE_VACIO, ...p })
const item = (d: Partial<ItemEsquema> & { dosis: ItemEsquema['dosis'] }): ItemEsquema => ({
  id: 'x',
  farmaco: 'X',
  poblacion: 'pediatrico',
  linea: 'primera',
  grupos: [],
  via: 'oral',
  frecuencia: 'cada 12 horas',
  duracion: '10 días',
  fuente,
  ...d,
})
const amox250: Presentacion = {
  id: 'amoxicilina-250',
  pedmedId: 'amoxicilina',
  texto: '250 mg/5 mL',
  forma: 'suspensión oral',
  mgPorMl: 50,
  fuente,
  revisado: false,
}
const oma = item({
  dosis: {
    tipo: 'peso',
    pedmedId: 'amoxicilina',
    indicacion: { base: 'dia', mgKgMin: 80, mgKgMax: 90, tomasDia: 2 },
  },
})

describe('redondeoPractico', () => {
  it('usa pasos según el volumen', () => {
    expect(redondeoPractico(0.123, 1, null)).toBe(0.12)
    expect(redondeoPractico(2.34, 1, null)).toBe(2.3)
    expect(redondeoPractico(7.3, 1, null)).toBe(7.5)
    expect(redondeoPractico(12.4, 1, null)).toBe(12)
  })
  it('nunca supera el tope: redondea hacia abajo', () => {
    // 7,3 mL × 50 mg/mL = 365 mg; 7,5 mL serían 375 mg > tope 370
    expect(redondeoPractico(7.3, 50, 370)).toBe(7)
  })
  it('descarta el redondeo si cambia la dosis más de 10 %', () => {
    // 5,2 → 5,0 (−3,8 %) se acepta; con tope 255 mg y 50 mg/mL: 5,0 mL = 250 mg
    expect(redondeoPractico(5.2, 50, 260)).toBe(5)
    // 0 o negativo no tiene redondeo útil
    expect(redondeoPractico(0, 50, null)).toBeNull()
  })
})

describe('dosisPeso: dosis por indicación sobre PedMed', () => {
  it('OMA 80–90 mg/kg/día en 2 tomas, 10 kg, 250 mg/5 mL', () => {
    const r = dosisPeso(oma, pac({ pesoKg: 10, edad: { valor: 2, unidad: 'años' } }), amox250)
    expect(r.estado).toBe('ok')
    if (r.estado !== 'ok') return
    expect(r.mgKgDosis).toEqual({ min: 40, max: 45 })
    expect(r.dosis).toEqual({ min: 400, max: 450 })
    expect(r.dia).toEqual({ min: 800, max: 900 })
    expect(r.ml).toEqual({ min: 8, max: 9 })
    expect(r.mlPractico).toEqual({ min: 8, max: 9 })
    expect(r.recortada).toBe(false)
    expect(r.origenTope).toBe('PedMed')
    expect(r.topeDosis).toBe(1000)
    expect(r.topeDia).toBe(3000)
  })

  it('aplica los topes de PedMed cuando la indicación no trae topes (40 kg)', () => {
    const r = dosisPeso(oma, pac({ pesoKg: 40, edad: { valor: 12, unidad: 'años' } }), amox250)
    if (r.estado !== 'ok') throw new Error(r.estado)
    expect(r.dosis).toEqual({ min: 1000, max: 1000 })
    expect(r.recortada).toBe(true)
  })

  it('cada tope viene de la indicación si lo declara; si no, de PedMed (y se informa el reemplazo)', () => {
    const nac = item({
      dosis: {
        tipo: 'peso',
        pedmedId: 'amoxicilina',
        indicacion: { base: 'dia', mgKgMin: 90, mgKgMax: 90, tomasDia: 2, topeDiaMg: 4000 },
      },
    })
    const r = dosisPeso(nac, pac({ pesoKg: 50, edad: { valor: 13, unidad: 'años' } }), amox250)
    if (r.estado !== 'ok') throw new Error(r.estado)
    expect(r.origenTope).toBe('indicación y PedMed')
    expect(r.topesPedMedReemplazados).toEqual(['3.000 mg al día'])
    expect(r.topeDia).toBe(4000)
    expect(r.topeDosis).toBe(1000)
    expect(r.dosis).toEqual({ min: 1000, max: 1000 })
    expect(r.recortada).toBe(true)
  })

  it('con ambos topes de la indicación limita la toma al tope diario ÷ tomas', () => {
    const nac = item({
      dosis: {
        tipo: 'peso',
        pedmedId: 'amoxicilina',
        indicacion: {
          base: 'dia',
          mgKgMin: 90,
          mgKgMax: 90,
          tomasDia: 2,
          topeDosisMg: 2000,
          topeDiaMg: 4000,
        },
      },
    })
    const r = dosisPeso(nac, pac({ pesoKg: 50, edad: { valor: 13, unidad: 'años' } }), amox250)
    if (r.estado !== 'ok') throw new Error(r.estado)
    expect(r.origenTope).toBe('indicación')
    expect(r.dosis).toEqual({ min: 2000, max: 2000 })
    expect(r.dia).toEqual({ min: 4000, max: 4000 })
    expect(r.recortada).toBe(true)
  })

  it('base por dosis (adrenalina 0,01 mg/kg, tope 0,5 mg)', () => {
    const adr = item({
      dosis: {
        tipo: 'peso',
        pedmedId: 'epinefrina-sc',
        indicacion: { base: 'dosis', mgKgMin: 0.01, mgKgMax: 0.01, tomasDia: null, topeDosisMg: 0.5 },
      },
    })
    const p1mg: Presentacion = { ...amox250, id: 'adr', pedmedId: 'epinefrina-sc', mgPorMl: 1 }
    const r20 = dosisPeso(adr, pac({ pesoKg: 20, edad: { valor: 6, unidad: 'años' } }), p1mg)
    if (r20.estado !== 'ok') throw new Error(r20.estado)
    expect(r20.dosis).toEqual({ min: 0.2, max: 0.2 })
    expect(r20.ml).toEqual({ min: 0.2, max: 0.2 })
    expect(r20.dia).toBeNull()
    const r60 = dosisPeso(adr, pac({ pesoKg: 60, edad: { valor: 14, unidad: 'años' } }), p1mg)
    if (r60.estado !== 'ok') throw new Error(r60.estado)
    expect(r60.dosis).toEqual({ min: 0.5, max: 0.5 })
    expect(r60.recortada).toBe(true)
    // dosis pequeñas: sin el redondeo a 0,1 mg de PedMed y nunca 0
    const mg = (kg: number) => {
      const r = dosisPeso(adr, pac({ pesoKg: kg, edad: { valor: 1, unidad: 'años' } }), p1mg)
      if (r.estado !== 'ok') throw new Error(r.estado)
      return [r.dosis.max, r.ml!.max, r.recortada]
    }
    expect(mg(3.4)).toEqual([0.034, 0.034, false])
    expect(mg(7)).toEqual([0.07, 0.07, false])
    expect(mg(12)).toEqual([0.12, 0.12, false])
  })

  it('peso imposible no calcula', () => {
    expect(dosisPeso(oma, pac({ pesoKg: 400, edad: { valor: 2, unidad: 'años' } }), amox250).estado).toBe(
      'faltan',
    )
  })

  it('un esquema con rango de edad exige la edad', () => {
    const r = dosisPeso({ ...oma, edadMinMeses: 6 }, pac({ pesoKg: 10 }), amox250)
    expect(r).toMatchObject({ estado: 'faltan', faltan: ['edad'] })
  })

  it('sin indicación usa la dosis de PedMed y la concentración de la presentación', () => {
    const para = item({ dosis: { tipo: 'peso', pedmedId: 'paracetamol' } })
    const gotas: Presentacion = { ...amox250, id: 'gotas', pedmedId: 'paracetamol', mgPorMl: 100 }
    const r = dosisPeso(para, pac({ pesoKg: 10, edad: { valor: 1, unidad: 'años' } }), gotas)
    if (r.estado !== 'ok') throw new Error(r.estado)
    expect(r.dosis).toEqual({ min: 100, max: 150 })
    expect(r.ml).toEqual({ min: 1, max: 1.5 })
    expect(r.origenTope).toBe('PedMed')
  })

  it('pide el peso si falta', () => {
    const r = dosisPeso(oma, pac({ edad: { valor: 2, unidad: 'años' } }), amox250)
    expect(r.estado).toBe('faltan')
  })

  it('respeta la seguridad por edad de PedMed', () => {
    const ibu = item({ dosis: { tipo: 'peso', pedmedId: 'ibuprofeno' } })
    const r = dosisPeso(ibu, pac({ pesoKg: 5, edad: { valor: 2, unidad: 'meses' } }), null)
    expect(r.seguridad.level).toBe('contraindicated')
  })

  it('marca fuera de rango de edad del esquema', () => {
    const pred = item({
      edadMaxMeses: 24,
      dosis: {
        tipo: 'peso',
        pedmedId: 'prednisolona',
        indicacion: { base: 'dia', mgKgMin: 1, mgKgMax: 2, tomasDia: 1, topeDiaMg: 20 },
      },
    })
    const r = dosisPeso(pred, pac({ pesoKg: 14, edad: { valor: 3, unidad: 'años' } }), null)
    expect(r.estado).toBe('fuera-edad')
  })

  it('fármacos de PedMed no estándar sin indicación devuelven el texto de PedMed', () => {
    const azi = item({ dosis: { tipo: 'peso', pedmedId: 'azitromicina' } })
    const r = dosisPeso(azi, pac({ pesoKg: 20, edad: { valor: 6, unidad: 'años' } }), null)
    expect(r.estado).toBe('texto')
    if (r.estado === 'texto') expect(r.texto).toMatch(/día 1: 200 mg/)
  })
})

describe('ajuste renal', () => {
  const amoxAd = item({
    poblacion: 'adulto',
    dosis: { tipo: 'fija', texto: '500 mg' },
    ajusteRenal: [
      { clcrMenorQue: 30, texto: '250–500 mg cada 12 horas', evitar: false },
      { clcrMenorQue: 10, texto: '250–500 mg cada 24 horas', evitar: false },
    ],
  })
  it('elige el tramo más bajo que corresponde', () => {
    expect(tramoRenal(amoxAd, 8)).toMatchObject({ estado: 'ajuste', tramo: { clcrMenorQue: 10 } })
    expect(tramoRenal(amoxAd, 20)).toMatchObject({ estado: 'ajuste', tramo: { clcrMenorQue: 30 } })
    expect(tramoRenal(amoxAd, 30)).toEqual({ estado: 'sin-ajuste' })
  })
  it('pide la creatinina si hay tramos y no hay clearance', () => {
    expect(tramoRenal(amoxAd, null)).toEqual({ estado: 'falta-clcr', umbral: 30 })
  })
  it('sin tramos no hay ajuste', () => {
    expect(tramoRenal(item({ dosis: { tipo: 'fija', texto: 'x' } }), null)).toEqual({
      estado: 'sin-ajuste',
    })
  })
  it('Cockcroft-Gault desde el paciente (adulto, 60 años, 70 kg, H, Cr 1)', () => {
    const p = pac({ edad: { valor: 60, unidad: 'años' }, pesoKg: 70, sexo: 'M', creatininaMgDl: 1 })
    expect(clcrDelPaciente(p)).toBe(78)
    expect(clcrDelPaciente({ ...p, creatininaMgDl: null })).toBeNull()
    expect(clcrDelPaciente({ ...p, edad: { valor: 10, unidad: 'años' } })).toBeNull()
  })
})
