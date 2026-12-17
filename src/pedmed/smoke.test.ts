import { MEDICATIONS } from '@pedmed/data/medications.js'
import { computeDose } from '@pedmed/utils/doseCalculator.js'

it('importa PedMed y calcula paracetamol 10 kg', () => {
  expect(MEDICATIONS.length).toBeGreaterThan(200)
  const para = MEDICATIONS.find((m: any) => m.id === 'paracetamol')
  const d = computeDose(para, 10, 24) as any
  expect(d.singleMin).toBe(100)
  expect(d.singleMax).toBe(150)
  expect(d.volumeMaxMl).toBe(4.7)
})
