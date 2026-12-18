import type { Calculadora } from './tipos'
import { bool, resultado, pts } from './_util'
import { sumaPuntos } from './evaluar'

const calc: Calculadora = {
  id: 'padua',
  nombre: 'Padua (riesgo de ETV en hospitalizados médicos)',
  categoria: 'adulto',
  tags: ['padua', 'tromboprofilaxis', 'etv', 'tvp', 'hospitalizacion'],
  poblacion: 'Adultos hospitalizados por causa médica',
  fuentes: [
    {
      cita: 'Barbar S et al. A risk assessment model for the identification of hospitalized medical patients at risk for venous thromboembolism: the Padua Prediction Score. J Thromb Haemost 2010;8:2450-2457',
      año: 2010,
    },
  ],
  revisado: false,
  campos: [
    bool('cancer', 'Cáncer activo', 3, 'Metástasis o quimio/radioterapia en los últimos 6 meses'),
    bool('etv', 'ETV previa (excluida trombosis venosa superficial)', 3),
    bool('movilidad', 'Movilidad reducida', 3, 'Reposo en cama (con uso del baño) por ≥ 3 días'),
    bool('trombofilia', 'Trombofilia conocida', 3),
    bool('trauma', 'Trauma o cirugía reciente (≤ 1 mes)', 2),
    bool('edad', 'Edad ≥ 70 años'),
    bool('icr', 'Insuficiencia cardiaca o respiratoria'),
    bool('iam', 'Infarto agudo de miocardio o ACV isquémico'),
    bool('infeccion', 'Infección aguda o enfermedad reumatológica'),
    bool('obesidad', 'Obesidad (IMC ≥ 30)'),
    bool('hormonal', 'Tratamiento hormonal en curso'),
  ],
  calcular(v) {
    const t = sumaPuntos(calc, v)
    return resultado(
      'Padua',
      t,
      pts(t),
      t >= 4 ? 'alto' : 'bajo',
      t >= 4 ? 'alto riesgo de ETV (≥ 4)' : 'bajo riesgo de ETV (< 4)',
      'En la cohorte, ETV en 11 % de los de alto riesgo sin profilaxis vs 0,3 % en los de bajo riesgo.',
      t >= 4 ? 'Considerar tromboprofilaxis evaluando el riesgo hemorrágico.' : '',
    )
  },
}
export default calc
