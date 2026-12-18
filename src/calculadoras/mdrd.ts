import type { Calculadora } from './tipos'
import { num, resultado } from './_util'
import { formatear } from '../lib/numero'

const calc: Calculadora = {
  id: 'mdrd',
  nombre: 'VFG estimada (MDRD de 4 variables)',
  categoria: 'adulto',
  tags: ['mdrd', 'vfg', 'filtrado glomerular', 'funcion renal', 'creatinina'],
  poblacion: 'Adultos con enfermedad renal crónica',
  fuentes: [
    {
      cita: 'Levey AS et al. Using standardized serum creatinine values in the Modification of Diet in Renal Disease study equation for estimating glomerular filtration rate. Ann Intern Med 2006;145:247-254',
      año: 2006,
    },
  ],
  revisado: false,
  nota: 'Menos exacta con VFG altas: sobre 60 se informa como > 60. Creatinina trazable a IDMS. Se omite el coeficiente por raza de la ecuación original.',
  campos: [
    num('cr', 'Creatinina', 'mg/dL', 0.1, 20),
    num('edad', 'Edad', 'años', 18, 120, { desdeContexto: 'edadAños' }),
    { id: 'sexo', tipo: 'sexo', etiqueta: 'Sexo', desdeContexto: 'sexo' },
  ],
  calcular(v) {
    const vfg = 175 * Number(v.cr) ** -1.154 * Number(v.edad) ** -0.203 * (v.sexo === 'F' ? 0.742 : 1)
    return resultado(
      'MDRD',
      vfg,
      vfg > 60 ? '> 60 mL/min/1,73 m²' : `${formatear(vfg, 0)} mL/min/1,73 m²`,
      'info',
      'VFG estimada',
      'VFG = 175 × Cr^−1,154 × edad^−0,203 × 0,742 (mujer).',
      '',
    )
  },
}
export default calc
