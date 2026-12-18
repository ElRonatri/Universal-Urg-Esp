import type { Calculadora } from './tipos'
import { num, resultado } from './_util'
import { formatear } from '../lib/numero'

const calc: Calculadora = {
  id: 'imc',
  nombre: 'Índice de masa corporal (IMC)',
  categoria: 'adulto',
  tags: ['imc', 'indice de masa corporal', 'obesidad', 'desnutricion', 'bmi'],
  poblacion: 'Adultos (en niños usar curvas de IMC para la edad)',
  fuentes: [
    {
      cita: 'WHO. Obesity: preventing and managing the global epidemic. Report of a WHO consultation. WHO Technical Report Series 894, 2000',
      año: 2000,
    },
  ],
  revisado: false,
  campos: [
    num('peso', 'Peso', 'kg', 20, 400, { desdeContexto: 'pesoKg' }),
    num('talla', 'Talla', 'cm', 100, 230),
  ],
  calcular(v) {
    const m = Number(v.talla) / 100
    const imc = Math.round((Number(v.peso) / (m * m)) * 10) / 10
    const [nivel, tramo] =
      imc < 18.5
        ? (['intermedio', 'bajo peso (< 18,5)'] as const)
        : imc < 25
          ? (['bajo', 'normal (18,5–24,9)'] as const)
          : imc < 30
            ? (['intermedio', 'sobrepeso (25–29,9)'] as const)
            : imc < 35
              ? (['alto', 'obesidad clase I (30–34,9)'] as const)
              : imc < 40
                ? (['alto', 'obesidad clase II (35–39,9)'] as const)
                : (['alto', 'obesidad clase III (≥ 40)'] as const)
    return resultado(
      'IMC',
      imc,
      `${formatear(imc, 1)} kg/m²`,
      nivel,
      tramo,
      'Clasificación OMS para adultos.',
      '',
    )
  },
}
export default calc
