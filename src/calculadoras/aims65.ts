import type { Calculadora } from './tipos'
import { bool, resultado, pts } from './_util'
import { sumaPuntos } from './evaluar'

const calc: Calculadora = {
  id: 'aims65',
  nombre: 'AIMS65 (hemorragia digestiva alta)',
  categoria: 'adulto',
  tags: ['hemorragia digestiva alta', 'hda', 'aims65', 'mortalidad'],
  poblacion: 'Adultos con hemorragia digestiva alta',
  fuentes: [
    {
      cita: 'Saltzman JR et al. A simple risk score accurately predicts in-hospital mortality, length of stay, and cost in acute upper GI bleeding. Gastrointest Endosc 2011;74:1215-1224',
      año: 2011,
    },
  ],
  revisado: false,
  nota: 'Predice mortalidad intrahospitalaria, no necesidad de intervención (para eso, Glasgow-Blatchford).',
  campos: [
    bool('albumina', 'Albúmina < 3,0 g/dL'),
    bool('inr', 'INR > 1,5'),
    bool('mental', 'Alteración de conciencia'),
    bool('pas', 'PAS ≤ 90 mmHg'),
    bool('edad', 'Edad ≥ 65 años'),
  ],
  calcular(v) {
    const t = sumaPuntos(calc, v)
    return resultado(
      'AIMS65',
      t,
      pts(t),
      'info',
      'a mayor puntaje, mayor mortalidad intrahospitalaria',
      'En la derivación, la mortalidad fue 0,3 % con 0 puntos y 31,8 % con 5 puntos. Mortalidad por cada puntaje intermedio: [TODO] sin verificar.',
      '',
    )
  },
}
export default calc
