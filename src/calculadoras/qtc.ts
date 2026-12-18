import type { Calculadora } from './tipos'
import { num, resultado } from './_util'
import { formatear } from '../lib/numero'

const calc: Calculadora = {
  id: 'qtc',
  nombre: 'QT corregido (QTc)',
  categoria: 'adulto',
  tags: ['qtc', 'qt', 'bazett', 'fridericia', 'framingham', 'ecg', 'arritmia'],
  poblacion: 'Adultos',
  fuentes: [
    {
      cita: 'Bazett HC. An analysis of the time-relations of electrocardiograms. Heart 1920;7:353-370',
      año: 1920,
    },
    {
      cita: 'Fridericia LS. Die Systolendauer im Elektrokardiogramm bei normalen Menschen und bei Herzkranken. Acta Med Scand 1920;53:469-486',
      año: 1920,
    },
    {
      cita: 'Sagie A et al. An improved method for adjusting the QT interval for heart rate (the Framingham Heart Study). Am J Cardiol 1992;70:797-801',
      año: 1992,
    },
    {
      cita: 'Rautaharju PM et al. AHA/ACCF/HRS recommendations for the standardization and interpretation of the electrocardiogram, part IV: the ST segment, T and U waves, and the QT interval. Circulation 2009;119:e241-e250',
      año: 2009,
    },
    {
      cita: 'Drew BJ et al. Prevention of torsade de pointes in hospital settings: a scientific statement from the AHA and the ACCF. Circulation 2010;121:1047-1060',
      año: 2010,
    },
  ],
  revisado: false,
  nota: 'Bazett sobrecorrige con FC altas y subcorrige con FC bajas; AHA 2009 prefiere fórmulas lineales (Framingham). Se clasifica con la mayor de Fridericia y Framingham.',
  campos: [
    num('qt', 'QT medido', 'ms', 200, 700),
    num('fc', 'Frecuencia cardiaca', 'lpm', 30, 220),
    { id: 'sexo', tipo: 'sexo', etiqueta: 'Sexo', desdeContexto: 'sexo' },
  ],
  calcular(v) {
    const qt = Number(v.qt)
    const rr = 60 / Number(v.fc)
    const baz = qt / Math.sqrt(rr)
    const fri = qt / Math.cbrt(rr)
    const fra = qt + 154 * (1 - rr)
    const ref = Math.max(fri, fra)
    const corte = v.sexo === 'F' ? 460 : 450
    const [nivel, tramo] =
      ref > 500
        ? (['alto', 'QTc > 500 ms: alto riesgo de torsade de pointes'] as const)
        : ref >= corte
          ? (['intermedio', `QTc prolongado (≥ ${corte} ms)`] as const)
          : (['bajo', `QTc no prolongado (< ${corte} ms)`] as const)
    const f = (x: number) => formatear(x, 0)
    return resultado(
      'QTc',
      Math.round(ref),
      `Bazett ${f(baz)} · Fridericia ${f(fri)} · Framingham ${f(fra)} ms`,
      nivel,
      tramo,
      `QT prolongado: ≥ 450 ms en hombres y ≥ 460 ms en mujeres; > 500 ms marca alto riesgo de torsade de pointes (Drew 2010).`,
      nivel === 'bajo' ? '' : 'Revisar fármacos que prolongan el QT, K⁺ y Mg²⁺; monitorizar.',
    )
  },
}
export default calc
