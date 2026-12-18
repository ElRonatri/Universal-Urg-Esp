import type { Calculadora } from './tipos'
import { op, resultado, pts } from './_util'
import { sumaPuntos } from './evaluar'

const calc: Calculadora = {
  id: 'painad',
  nombre: 'PAINAD (dolor en demencia avanzada)',
  categoria: 'adulto',
  tags: ['dolor', 'demencia', 'painad', 'adulto mayor', 'no comunicativo'],
  poblacion: 'Adultos con demencia avanzada que no pueden comunicar su dolor',
  fuentes: [
    {
      cita: 'Warden V, Hurley AC, Volicer L. Development and psychometric evaluation of the Pain Assessment in Advanced Dementia (PAINAD) scale. J Am Med Dir Assoc 2003;4:9-15',
      año: 2003,
    },
  ],
  revisado: false,
  nota: 'Los tramos leve/moderado/grave que circulan para el total no están validados para este instrumento: se muestra solo el puntaje.',
  campos: [
    op('respiracion', 'Respiración (independiente de la vocalización)', [
      ['0', 'Normal', 0],
      ['1', 'Ocasionalmente laboriosa; breves periodos de hiperventilación', 1],
      ['2', 'Ruidosa y laboriosa; hiperventilación prolongada; Cheyne-Stokes', 2],
    ]),
    op('vocalizacion', 'Vocalización negativa', [
      ['0', 'Ninguna', 0],
      ['1', 'Quejido o gemido ocasional; habla en tono bajo de desaprobación', 1],
      ['2', 'Llamadas repetidas con angustia; gemidos fuertes; llanto', 2],
    ]),
    op('facial', 'Expresión facial', [
      ['0', 'Sonriente o inexpresiva', 0],
      ['1', 'Triste, asustada, ceño fruncido', 1],
      ['2', 'Muecas de dolor', 2],
    ]),
    op('corporal', 'Lenguaje corporal', [
      ['0', 'Relajado', 0],
      ['1', 'Tenso, se mueve con angustia, inquieto', 1],
      ['2', 'Rígido, puños cerrados, rodillas recogidas, empuja o golpea', 2],
    ]),
    op('consuelo', 'Consuelo', [
      ['0', 'No necesita consuelo', 0],
      ['1', 'Se distrae o tranquiliza con la voz o el contacto', 1],
      ['2', 'Imposible de consolar, distraer o tranquilizar', 2],
    ]),
  ],
  calcular(v) {
    const t = sumaPuntos(calc, v)
    return resultado(
      'PAINAD',
      t,
      `${pts(t)} de 10`,
      'info',
      t === 0 ? 'sin conductas de dolor observadas' : 'puntaje > 0: correlacionar clínicamente',
      'Puntaje 0–10: a mayor puntaje, más conductas asociadas a dolor. Útil para seguir la respuesta a la analgesia.',
      t > 0 ? 'Evaluar causas de dolor y reevaluar tras la analgesia.' : '',
    )
  },
}
export default calc
