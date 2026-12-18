import type { Calculadora } from './tipos'
import { bool, num, op, resultado, pts } from './_util'
import { sumaPuntos } from './evaluar'

const calc: Calculadora = {
  id: 'glasgow-blatchford',
  nombre: 'Glasgow-Blatchford (HDA)',
  categoria: 'adulto',
  tags: ['hemorragia digestiva alta', 'hda', 'blatchford', 'melena', 'hematemesis'],
  poblacion: 'Adultos con hemorragia digestiva alta',
  fuentes: [
    {
      cita: 'Blatchford O, Murray WR, Blatchford M. A risk score to predict need for treatment for upper-gastrointestinal haemorrhage. Lancet 2000;356:1318-1321',
      año: 2000,
    },
    {
      cita: 'Gralnek IM et al. Endoscopic diagnosis and management of nonvariceal upper gastrointestinal hemorrhage (NVUGIH): ESGE Guideline – Update 2021. Endoscopy 2021;53:300-332',
      año: 2021,
    },
  ],
  revisado: false,
  campos: [
    op(
      'urea',
      'Urea plasmática',
      [
        ['<6.5', '< 6,5 mmol/L · urea < 39 mg/dL · BUN < 18,2 mg/dL', 0],
        ['6.5-8', '6,5–7,9 mmol/L · urea 39–47 · BUN 18,2–22,3', 2],
        ['8-10', '8–9,9 mmol/L · urea 48–59 · BUN 22,4–27,9', 3],
        ['10-25', '10–24,9 mmol/L · urea 60–149 · BUN 28–69,9', 4],
        ['>=25', '≥ 25 mmol/L · urea ≥ 150 · BUN ≥ 70', 6],
      ],
      'Fíjese si su laboratorio informa urea o nitrógeno ureico (BUN): urea (mg/dL) ≈ BUN × 2,14',
    ),
    num('hb', 'Hemoglobina', 'g/dL', 2, 25),
    { id: 'sexo', tipo: 'sexo', etiqueta: 'Sexo', desdeContexto: 'sexo' },
    op('pas', 'Presión sistólica', [
      ['>=110', '≥ 110 mmHg', 0],
      ['100-109', '100–109 mmHg', 1],
      ['90-99', '90–99 mmHg', 2],
      ['<90', '< 90 mmHg', 3],
    ]),
    bool('fc', 'Pulso ≥ 100 lpm'),
    bool('melena', 'Melena'),
    bool('sincope', 'Síncope', 2),
    bool('hepatica', 'Enfermedad hepática', 2),
    bool('ic', 'Insuficiencia cardiaca', 2),
  ],
  calcular(v) {
    const hb = Number(v.hb)
    const ptsHb =
      v.sexo === 'M' ? (hb >= 13 ? 0 : hb >= 12 ? 1 : hb >= 10 ? 3 : 6) : hb >= 12 ? 0 : hb >= 10 ? 1 : 6
    const total = sumaPuntos(calc, v) + ptsHb
    const bajo = total <= 1
    return resultado(
      'Glasgow-Blatchford',
      total,
      pts(total),
      bajo ? 'bajo' : 'intermedio',
      bajo ? 'riesgo muy bajo' : 'requiere evaluación hospitalaria',
      'ESGE 2021: ≤ 1 identifica a pacientes de muy bajo riesgo de resangrado, intervención o muerte.',
      bajo
        ? 'Puede considerarse manejo ambulatorio sin endoscopia precoz (ESGE 2021).'
        : 'Hospitalizar y planificar la endoscopia según la guía.',
    )
  },
}
export default calc
