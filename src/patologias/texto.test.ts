import { describe, expect, it } from 'vitest'
import { lineaAlta } from './texto'
import { patologia, presentacionPorDefecto } from './index'
import { PACIENTE_VACIO, type Paciente } from '../paciente/modelo'
import type { ItemEsquema } from './esquema'

const pac = (p: Partial<Paciente>): Paciente => ({ ...PACIENTE_VACIO, ...p })
const buscar = (pid: string, iid: string): ItemEsquema => {
  const i = patologia(pid)!.items.find((x) => x.id === iid)
  if (!i) throw new Error(iid)
  return i
}

describe('lineaAlta', () => {
  it('pediátrica con dosis única por toma y mL prácticos', () => {
    const it0 = buscar('faringoamigdalitis-estreptococica', 'fa-amox-ped')
    const l = lineaAlta(
      it0,
      pac({ pesoKg: 15, edad: { valor: 4, unidad: 'años' } }),
      presentacionPorDefecto(it0),
    )
    // 50 mg/kg/día × 15 kg = 750 mg en 1 toma; 500 mg/5 mL → 7,5 mL
    expect(l).toBe(
      'Amoxicilina: 750 mg (7,5 mL de 500 mg/5 mL) cada 24 horas (alternativa: 25 mg/kg cada 12 horas, máx. 500 mg por toma), vía oral, por 10 días.',
    )
  })

  it('un rango de dosis pide elegir', () => {
    const it0 = buscar('otitis-media-aguda', 'oma-amox-ped')
    const l = lineaAlta(
      it0,
      pac({ pesoKg: 10, edad: { valor: 2, unidad: 'años' } }),
      presentacionPorDefecto(it0),
    )
    expect(l).toMatch(
      /^Amoxicilina: 400 – 450 mg \(4 – 4,5 mL de 500 mg\/5 mL\) \[elegir dosis\] cada 12 horas/,
    )
  })

  it('marca peso estimado, falta de peso y fuera de edad', () => {
    const it0 = buscar('otitis-media-aguda', 'oma-amox-ped')
    const est = lineaAlta(
      it0,
      pac({ pesoKg: 10, pesoEstimado: true, edad: { valor: 2, unidad: 'años' } }),
      presentacionPorDefecto(it0),
    )
    expect(est).toMatch(/\(peso estimado\)/)
    expect(lineaAlta(it0, pac({ edad: { valor: 2, unidad: 'años' } }), null)).toMatch(/\[falta peso\]/)
    expect(lineaAlta(it0, pac({ pesoKg: 5, edad: { valor: 3, unidad: 'meses' } }), null)).toMatch(
      /\[fuera del rango de edad/,
    )
  })

  it('adulto con ajuste renal y alerta roja', () => {
    const it0 = buscar('neumonia-adquirida-comunidad', 'nac-amox-ad')
    const p = pac({
      edad: { valor: 80, unidad: 'años' },
      pesoKg: 50,
      sexo: 'F',
      creatininaMgDl: 2,
      alergias: 'penicilina',
    })
    const l = lineaAlta(it0, p, null)
    expect(l).toMatch(
      /^Amoxicilina: \[ajuste renal \(ClCr 18 mL\/min\): No usar 875 mg; 250–500 mg cada 12 horas\], vía oral, por mínimo 5 días\./,
    )
    expect(l).not.toContain('cada 8 horas')
    expect(l).toMatch(/\[revisar alerta: Alergia registrada a penicilinas\.\]/)
  })

  it('adulto sin creatinina avisa verificar función renal; dosis única sin "por"', () => {
    const amox = buscar('neumonia-adquirida-comunidad', 'nac-amox-ad')
    expect(lineaAlta(amox, pac({ edad: { valor: 40, unidad: 'años' } }), null)).toBe(
      'Amoxicilina: 1 g cada 8 horas, vía oral, por mínimo 5 días. [verificar función renal]',
    )
    const fosfo = buscar('infeccion-urinaria', 'itu-fosfo-ad')
    expect(lineaAlta(fosfo, pac({}), null)).toBe('Fosfomicina trometamol: 3 g dosis única, vía oral.')
  })

  it('avisa el tope, la concentración de PedMed y las alertas amarillas', () => {
    const amox = buscar('otitis-media-aguda', 'oma-amox-ped')
    const l30 = lineaAlta(
      amox,
      pac({ pesoKg: 30, edad: { valor: 8, unidad: 'años' } }),
      presentacionPorDefecto(amox),
    )
    expect(l30).toMatch(/^Amoxicilina: 1\.000 mg \(10 mL de 500 mg\/5 mL\)/)
    expect(l30).toContain('[dosis limitada por tope máximo: 1.000 mg por toma, 3.000 mg al día (PedMed)]')
    const dexa = buscar('crup', 'crup-dexa-ped')
    expect(lineaAlta(dexa, pac({ pesoKg: 10, edad: { valor: 2, unidad: 'años' } }), null)).toMatch(
      /mL de 1 mg \/ mL.*concentración de PedMed: verificar presentación/,
    )
    const cefu = buscar('otitis-media-aguda', 'oma-cefurox-ped')
    expect(
      lineaAlta(cefu, pac({ pesoKg: 10, edad: { valor: 2, unidad: 'años' }, alergias: 'PNC' }), null),
    ).toMatch(/\[precaución: Reactividad cruzada/)
    const ana = buscar('anafilaxia', 'ana-adr-ped')
    expect(
      lineaAlta(ana, pac({ pesoKg: 7, edad: { valor: 8, unidad: 'meses' } }), presentacionPorDefecto(ana)),
    ).toMatch(
      /^Adrenalina 1 mg\/mL \(1:1\.000\): 0,07 mg \(0,07 mL de 1 mg\/mL \(1:1\.000\) ampolla\) repetir cada 5–15 minutos según respuesta, vía intramuscular \(cara anterolateral del muslo\), según respuesta\./,
    )
    const pred = buscar('crisis-asmatica', 'asma-pred-ped-2-5')
    expect(lineaAlta(pred, pac({ pesoKg: 15 }), null)).toMatch(
      /^Prednisolona \(desde 2 años y menos de 6 años\): \[falta edad\]/,
    )
  })

  it('contraindicación por edad de PedMed', () => {
    const ibu = buscar('fiebre-dolor', 'fd-ibu-ped')
    expect(lineaAlta(ibu, pac({ pesoKg: 5, edad: { valor: 2, unidad: 'meses' } }), null)).toMatch(
      /^\[contraindicado: /,
    )
  })
})
