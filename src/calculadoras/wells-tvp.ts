import type { Calculadora } from './tipos'
import { bool, resultado, pts } from './_util'
import { sumaPuntos } from './evaluar'

const calc: Calculadora = {
  id: 'wells-tvp',
  nombre: 'Wells para TVP',
  categoria: 'adulto',
  tags: ['tvp', 'trombosis venosa profunda', 'edema de pierna', 'dimero d'],
  poblacion: 'Adultos con sospecha de TVP de extremidad inferior',
  fuentes: [
    {
      cita: 'Wells PS et al. Evaluation of D-dimer in the diagnosis of suspected deep-vein thrombosis. N Engl J Med 2003;349:1227-1235',
      año: 2003,
    },
  ],
  revisado: false,
  campos: [
    bool('cancer', 'Cáncer activo (tratamiento en curso, en los últimos 6 meses o paliativo)'),
    bool('paralisis', 'Parálisis, paresia o inmovilización reciente con yeso de la extremidad inferior'),
    bool('encamado', 'Encamado ≥ 3 días o cirugía mayor en las 12 semanas previas'),
    bool('trayecto', 'Dolor a la palpación en el trayecto del sistema venoso profundo'),
    bool('pierna', 'Edema de toda la pierna'),
    bool(
      'pantorrilla',
      'Pantorrilla > 3 cm más gruesa que la contralateral (10 cm bajo la tuberosidad tibial)',
    ),
    bool('fovea', 'Edema con fóvea limitado a la pierna sintomática'),
    bool('colaterales', 'Venas superficiales colaterales (no varicosas)'),
    bool('previa', 'TVP previa documentada'),
    bool('alternativo', 'Diagnóstico alternativo al menos tan probable como TVP', -2),
  ],
  calcular(v) {
    const total = sumaPuntos(calc, v)
    const probable = total >= 2
    return resultado(
      'Wells TVP',
      total,
      pts(total),
      probable ? 'alto' : 'bajo',
      probable ? 'TVP probable' : 'TVP improbable',
      '≥ 2 puntos: TVP probable · < 2: improbable',
      probable
        ? 'TVP probable: ecografía; si es negativa, dímero D o repetir la ecografía.'
        : 'TVP improbable: dímero D; si es negativo se descarta TVP.',
    )
  },
}
export default calc
