import { componerAlta } from './componer'
import { pac, plantilla } from './_fixtures'

const hoy = new Date(2026, 11, 17)

it('incluye encabezado, diagnóstico con CIE-10 y datos del paciente', () => {
  const t = componerAlta(
    [plantilla({ diagnostico: 'Otitis media aguda', cie10: 'H66.9' })],
    pac({ pesoKg: 10, edad: { valor: 2, unidad: 'años' } }),
    hoy,
  )
  expect(t).toMatch(/^INDICACIONES AL ALTA/)
  expect(t).toContain('17-12-2026')
  expect(t).toContain('Otitis media aguda (H66.9)')
  expect(t).toContain('2 años')
  expect(t).toContain('10 kg')
})
it('combina plantillas sin duplicar líneas y usa la licencia mayor', () => {
  const t = componerAlta(
    [
      plantilla({ id: 'a', indicaciones: 'Reposo relativo\nAbundantes líquidos', licenciaDias: 3 }),
      plantilla({
        id: 'b',
        diagnostico: 'Otro',
        indicaciones: 'abundantes líquidos\nDieta liviana',
        licenciaDias: 5,
      }),
    ],
    pac(),
    hoy,
  )
  expect(t.match(/abundantes líquidos/gi)).toHaveLength(1)
  expect(t).toContain('Dieta liviana')
  expect(t).toContain('5 días')
  expect(t).not.toContain('3 días')
})
it('omite secciones vacías', () => {
  const t = componerAlta([plantilla()], pac(), hoy)
  expect(t).not.toContain('Medicamentos')
  expect(t).not.toContain('Signos de alarma')
})
it('rellena variables en las secciones', () => {
  const t = componerAlta(
    [plantilla({ medicamentos: 'Paracetamol {dosis:paracetamol} cada 6 h si fiebre' })],
    pac({ pesoKg: 10, edad: { valor: 2, unidad: 'años' } }),
    hoy,
  )
  expect(t).toContain('- Paracetamol 100 – 150 mg')
})
it('signos de alarma con su encabezado', () => {
  const t = componerAlta([plantilla({ signosAlarma: 'Dificultad para respirar' })], pac(), hoy)
  expect(t).toContain('Consulte de inmediato en urgencias si')
  expect(t).toContain('- Dificultad para respirar')
})

it('detecta el mismo fármaco en varias plantillas', async () => {
  const { farmacosRepetidos } = await import('./componer')
  const a = plantilla({ id: 'a', medicamentos: 'Ibuprofeno {dosis:ibuprofeno} si dolor' })
  const b = plantilla({
    id: 'b',
    medicamentos: 'Ibuprofeno {dosis:ibuprofeno} alternativa\nParacetamol {dosis:paracetamol}',
  })
  expect(farmacosRepetidos([a, b])).toEqual(['ibuprofeno'])
  expect(farmacosRepetidos([a])).toEqual([])
})
it('agrega los fármacos de "Fármacos por patología" al diagnóstico y a medicamentos', () => {
  const t = componerAlta([], pac(), hoy, [
    { id: '1', diagnostico: 'Otitis media aguda', linea: 'Amoxicilina: 400 mg cada 12 horas' },
    { id: '2', diagnostico: 'Otitis media aguda', linea: 'Paracetamol: 150 mg cada 6 horas' },
  ])
  expect(t).toContain('Diagnóstico:\n- Otitis media aguda')
  expect(t).toContain(
    'Medicamentos:\n- Amoxicilina: 400 mg cada 12 horas\n- Paracetamol: 150 mg cada 6 horas',
  )
})
