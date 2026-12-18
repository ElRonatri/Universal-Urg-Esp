import type { Calculadora } from './tipos'
import { op, resultado } from './_util'
import { OCULAR, tramoGlasgow } from './glasgow'

const calc: Calculadora = {
  id: 'glasgow-ped',
  nombre: 'Glasgow pediátrico (lactante / preverbal)',
  categoria: 'pediatria',
  tags: ['gcs', 'conciencia', 'tec', 'lactante', 'neurologico'],
  poblacion: 'Lactantes y niños preverbales',
  fuentes: [
    {
      cita: 'James HE. Neurologic evaluation and support in the child with an acute brain insult. Pediatr Ann',
      año: 1986,
    },
  ],
  revisado: false,
  campos: [
    OCULAR,
    op('v', 'Respuesta verbal', [
      ['5', 'Sonríe, balbucea o sigue objetos', 5],
      ['4', 'Llanto consolable', 4],
      ['3', 'Llanto inconsolable intermitente', 3],
      ['2', 'Quejido, irritable', 2],
      ['1', 'Sin respuesta', 1],
    ]),
    op('m', 'Respuesta motora', [
      ['6', 'Movimientos espontáneos', 6],
      ['5', 'Retira al tacto', 5],
      ['4', 'Retira al dolor', 4],
      ['3', 'Flexión anormal', 3],
      ['2', 'Extensión', 2],
      ['1', 'Sin respuesta', 1],
    ]),
  ],
  calcular(v) {
    const total = Number(v.o) + Number(v.v) + Number(v.m)
    const t = tramoGlasgow(total)
    return resultado(
      'GCS pediátrico',
      total,
      String(total),
      t.nivel,
      t.tramo,
      '13–15 leve · 9–12 moderado · 3–8 grave',
      t.conducta,
      `GCS pediátrico ${total} (O${v.o} V${v.v} M${v.m}): ${t.tramo}`,
    )
  },
}
export default calc
