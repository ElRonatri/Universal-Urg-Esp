import type { Calculadora } from './tipos'
import { num, resultado } from './_util'
import { formatear } from '../lib/numero'

const calc: Calculadora = {
  id: 'fib4',
  nombre: 'FIB-4 (fibrosis hepática)',
  categoria: 'adulto',
  tags: ['fib4', 'fibrosis hepatica', 'hepatitis c', 'higado graso', 'cirrosis'],
  poblacion: 'Adultos con hepatitis C (cortes derivados en coinfección VIH/VHC)',
  fuentes: [
    {
      cita: 'Sterling RK et al. Development of a simple noninvasive index to predict significant fibrosis in patients with HIV/HCV coinfection. Hepatology 2006;43:1317-1325',
      año: 2006,
    },
  ],
  revisado: false,
  nota: 'En otras hepatopatías (p. ej., hígado graso) se usan otros cortes: [TODO] sin fuente cargada.',
  campos: [
    num('edad', 'Edad', 'años', 18, 120, { desdeContexto: 'edadAños' }),
    num('ast', 'AST (GOT)', 'U/L', 1, 20000),
    num('alt', 'ALT (GPT)', 'U/L', 1, 20000),
    num('plaq', 'Plaquetas', '×10³/µL', 1, 2000, { ayuda: 'Ej.: 150.000/µL = 150' }),
  ],
  calcular(v) {
    const f =
      Math.round(((Number(v.edad) * Number(v.ast)) / (Number(v.plaq) * Math.sqrt(Number(v.alt)))) * 100) / 100
    const [nivel, tramo] =
      f < 1.45
        ? (['bajo', '< 1,45: fibrosis avanzada poco probable'] as const)
        : f > 3.25
          ? (['alto', '> 3,25: fibrosis avanzada probable'] as const)
          : (['intermedio', '1,45–3,25: indeterminado'] as const)
    return resultado(
      'FIB-4',
      f,
      formatear(f, 2),
      nivel,
      tramo,
      'FIB-4 = edad × AST / (plaquetas × √ALT). < 1,45 VPN 90 % para fibrosis avanzada; > 3,25 especificidad 97 %.',
      nivel === 'intermedio' ? 'Considerar elastografía u otra prueba.' : '',
    )
  },
}
export default calc
