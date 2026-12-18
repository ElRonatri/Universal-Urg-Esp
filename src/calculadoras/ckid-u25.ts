import type { Calculadora } from './tipos'
import { num, resultado } from './_util'
import { formatear } from '../lib/numero'

/** κ de CKiD U25 por sexo y edad (NIDDK, tabla 1). */
export function kappa(sexo: 'M' | 'F', edad: number): number {
  if (sexo === 'M')
    return edad < 12 ? 39.0 * 1.008 ** (edad - 12) : edad < 18 ? 39.0 * 1.045 ** (edad - 12) : 50.8
  return edad < 12 ? 36.1 * 1.008 ** (edad - 12) : edad < 18 ? 36.1 * 1.023 ** (edad - 12) : 41.4
}

const calc: Calculadora = {
  id: 'ckid-u25',
  nombre: 'VFG estimada pediátrica (CKiD U25, creatinina)',
  categoria: 'pediatria',
  tags: ['vfg', 'filtrado glomerular', 'ckid', 'schwartz', 'funcion renal', 'creatinina'],
  poblacion: '1 a 25 años',
  fuentes: [
    {
      cita: 'Pierce CB et al. Age- and sex-dependent clinical equations to estimate glomerular filtration rates in children and young adults with chronic kidney disease. Kidney Int 2021;99:948-956',
      año: 2021,
    },
    {
      cita: 'NIDDK. eGFR equations for children, adolescents & young adults (tabla 1: valores de κ)',
      año: 2024,
    },
  ],
  revisado: false,
  nota: 'Creatinina enzimática trazable a IDMS. Validada en ERC leve a moderada; menos precisa con VFG alta. No aplica en lesión renal aguda sin estado estable.',
  campos: [
    num('edad', 'Edad', 'años', 1, 25, { desdeContexto: 'edadAños' }),
    { id: 'sexo', tipo: 'sexo', etiqueta: 'Sexo', desdeContexto: 'sexo' },
    num('talla', 'Talla', 'cm', 45, 220),
    num('cr', 'Creatinina', 'mg/dL', 0.1, 20, { ayuda: 'Si está en µmol/L, dividir por 88,4' }),
  ],
  calcular(v) {
    const k = kappa(v.sexo === 'F' ? 'F' : 'M', Number(v.edad))
    const vfg = (k * (Number(v.talla) / 100)) / Number(v.cr)
    return resultado(
      'CKiD U25',
      vfg,
      `${formatear(vfg, 0)} mL/min/1,73 m²`,
      'info',
      `κ = ${formatear(k, 1)}`,
      'VFG = κ × talla (m) / creatinina (mg/dL); κ depende del sexo y la edad.',
      '',
    )
  },
}
export default calc
