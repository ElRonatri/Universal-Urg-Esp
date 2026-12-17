import type { Calculadora } from './tipos'
import { op, resultado, pts } from './_util'
import { sumaPuntos } from './evaluar'

const motor = (id: string, et: string, brazo: boolean) =>
  op(id, et, [
    ['0', brazo ? '0 Sin caída (10 s)' : '0 Sin caída (5 s)', 0],
    ['1', '1 Cae antes de tiempo sin tocar la cama', 1],
    ['2', '2 Algún esfuerzo contra la gravedad', 2],
    ['3', '3 Sin esfuerzo contra la gravedad', 3],
    ['4', '4 Sin movimiento', 4],
    ['UN', 'No evaluable (amputación, anquilosis)', 0],
  ])

const calc: Calculadora = {
  id: 'nihss',
  nombre: 'NIHSS',
  categoria: 'adulto',
  tags: ['acv', 'stroke', 'nihss', 'ataque cerebrovascular', 'trombolisis'],
  poblacion: 'Adultos con sospecha de ACV',
  fuentes: [
    {
      cita: 'Brott T et al. Measurements of acute cerebral infarction: a clinical examination scale. Stroke 1989;20:864-870',
      año: 1989,
    },
  ],
  revisado: false,
  nota: 'Versión de 15 ítems (0–42) del NIH, derivada de la escala original de Brott 1989. Aplique la escala según las instrucciones oficiales del NIH. Los ítems no evaluables (UN) no suman.',
  campos: [
    op('1a', '1a Nivel de conciencia', [
      ['0', '0 Alerta', 0],
      ['1', '1 Somnoliento', 1],
      ['2', '2 Estuporoso', 2],
      ['3', '3 Coma', 3],
    ]),
    op('1b', '1b Preguntas (mes y edad)', [
      ['0', '0 Ambas correctas', 0],
      ['1', '1 Una correcta', 1],
      ['2', '2 Ninguna correcta', 2],
    ]),
    op('1c', '1c Órdenes (abrir y cerrar ojos, apretar la mano)', [
      ['0', '0 Ambas correctas', 0],
      ['1', '1 Una correcta', 1],
      ['2', '2 Ninguna correcta', 2],
    ]),
    op('2', '2 Mirada', [
      ['0', '0 Normal', 0],
      ['1', '1 Parálisis parcial', 1],
      ['2', '2 Desviación forzada', 2],
    ]),
    op('3', '3 Campos visuales', [
      ['0', '0 Sin pérdida', 0],
      ['1', '1 Hemianopsia parcial', 1],
      ['2', '2 Hemianopsia completa', 2],
      ['3', '3 Hemianopsia bilateral (ceguera)', 3],
    ]),
    op('4', '4 Parálisis facial', [
      ['0', '0 Normal', 0],
      ['1', '1 Menor', 1],
      ['2', '2 Parcial', 2],
      ['3', '3 Completa', 3],
    ]),
    motor('5a', '5a Motor brazo izquierdo', true),
    motor('5b', '5b Motor brazo derecho', true),
    motor('6a', '6a Motor pierna izquierda', false),
    motor('6b', '6b Motor pierna derecha', false),
    op('7', '7 Ataxia de extremidades', [
      ['0', '0 Ausente', 0],
      ['1', '1 En una extremidad', 1],
      ['2', '2 En dos extremidades', 2],
      ['UN', 'No evaluable', 0],
    ]),
    op('8', '8 Sensibilidad', [
      ['0', '0 Normal', 0],
      ['1', '1 Pérdida leve a moderada', 1],
      ['2', '2 Pérdida grave o total', 2],
    ]),
    op('9', '9 Lenguaje', [
      ['0', '0 Normal', 0],
      ['1', '1 Afasia leve a moderada', 1],
      ['2', '2 Afasia grave', 2],
      ['3', '3 Mutismo o afasia global', 3],
    ]),
    op('10', '10 Disartria', [
      ['0', '0 Normal', 0],
      ['1', '1 Leve a moderada', 1],
      ['2', '2 Grave', 2],
      ['UN', 'No evaluable (intubado)', 0],
    ]),
    op('11', '11 Extinción e inatención', [
      ['0', '0 Normal', 0],
      ['1', '1 En una modalidad', 1],
      ['2', '2 Hemi-inatención profunda o en más de una modalidad', 2],
    ]),
  ],
  calcular(v) {
    const total = sumaPuntos(calc, v)
    const un = calc.campos.filter((c) => v[c.id] === 'UN').map((c) => c.id)
    return resultado(
      'NIHSS',
      total,
      pts(total),
      'info',
      un.length ? `ítems no evaluables: ${un.join(', ')}` : 'todos los ítems evaluados',
      'Rango 0–42. Mayor puntaje = mayor déficit neurológico.',
      'El puntaje no define por sí solo la indicación de trombólisis o trombectomía: seguir el protocolo local.',
      `NIHSS ${pts(total)}${un.length ? ` (no evaluables: ${un.join(', ')})` : ''}`,
    )
  },
}
export default calc
