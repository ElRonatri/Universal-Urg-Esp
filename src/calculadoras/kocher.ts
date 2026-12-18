import type { Calculadora } from './tipos'
import { bool, resultado, pts } from './_util'
import { sumaPuntos } from './evaluar'

const PROB = ['< 0,2 %', '3,0 %', '40,0 %', '93,1 %', '99,6 %']

const calc: Calculadora = {
  id: 'kocher',
  nombre: 'Criterios de Kocher (artritis séptica de cadera)',
  categoria: 'pediatria',
  tags: ['artritis septica', 'cadera', 'sinovitis transitoria', 'kocher', 'cojera'],
  poblacion: 'Niños con cadera irritable',
  fuentes: [
    {
      cita: 'Kocher MS, Zurakowski D, Kasser JR. Differentiating between septic arthritis and transient synovitis of the hip in children: an evidence-based clinical prediction algorithm. J Bone Joint Surg Am 1999;81:1662-1670',
      año: 1999,
    },
  ],
  revisado: false,
  nota: 'Las validaciones posteriores mostraron probabilidades más bajas que la derivación.',
  campos: [
    bool('carga', 'No apoya la extremidad'),
    bool('fiebre', 'Fiebre > 38,5 °C'),
    bool('vhs', 'VHS > 40 mm/h'),
    bool('leuco', 'Leucocitos > 12.000/µL'),
  ],
  calcular(v) {
    const t = sumaPuntos(calc, v)
    return resultado(
      'Kocher',
      t,
      pts(t),
      t <= 1 ? 'bajo' : t === 2 ? 'intermedio' : 'alto',
      `probabilidad de artritis séptica ≈ ${PROB[t]}`,
      'Probabilidades en la derivación: 0: < 0,2 % · 1: 3 % · 2: 40 % · 3: 93,1 % · 4: 99,6 %.',
      t >= 2 ? 'Evaluación urgente por traumatología (ecografía, artrocentesis).' : '',
    )
  },
}
export default calc
