import type { Calculadora } from './tipos'
import { bool, resultado } from './_util'

const ALTO = ['edad', 'mecanismo', 'parestesias']
const BAJO = ['alcance', 'sentado', 'deambula', 'tardio', 'sinLinea']

const calc: Calculadora = {
  id: 'canadian-c-spine',
  nombre: 'Regla canadiense de columna cervical',
  categoria: 'adulto',
  tags: ['columna cervical', 'trauma', 'canadian c-spine', 'regla canadiense', 'radiografia'],
  poblacion: 'Adultos alertas (GCS 15) y estables con trauma de cabeza o cuello',
  fuentes: [
    {
      cita: 'Stiell IG et al. The Canadian C-spine rule for radiography in alert and stable trauma patients. JAMA 2001;286:1841-1848',
      año: 2001,
    },
  ],
  revisado: false,
  nota: 'No aplica en < 16 años, GCS < 15, inestabilidad, parálisis aguda, enfermedad vertebral conocida o cirugía cervical previa.',
  campos: [
    bool('edad', 'Alto riesgo: edad ≥ 65 años'),
    bool(
      'mecanismo',
      'Alto riesgo: mecanismo peligroso',
      1,
      'Caída ≥ 0,9 m o 5 escalones, carga axial en la cabeza, choque a alta velocidad (> 100 km/h), volcamiento o eyección, vehículo recreativo motorizado, colisión en bicicleta',
    ),
    bool('parestesias', 'Alto riesgo: parestesias en las extremidades'),
    bool(
      'alcance',
      'Bajo riesgo: choque simple por alcance trasero',
      1,
      'Excluye: empujado al tráfico contrario, impacto por bus o camión grande, volcamiento o alta velocidad',
    ),
    bool('sentado', 'Bajo riesgo: sentado en la urgencia'),
    bool('deambula', 'Bajo riesgo: ha deambulado en algún momento'),
    bool('tardio', 'Bajo riesgo: dolor cervical de inicio tardío'),
    bool('sinLinea', 'Bajo riesgo: sin dolor a la palpación de la línea media cervical'),
    bool(
      'rota',
      'Rota activamente el cuello 45° a ambos lados',
      1,
      'Evaluar solo si hay algún factor de bajo riesgo',
    ),
  ],
  calcular(v) {
    const alto = ALTO.some((k) => v[k] === true)
    const bajo = BAJO.some((k) => v[k] === true)
    const imagen = alto || !bajo || v.rota !== true
    const motivo = alto
      ? 'factor de alto riesgo'
      : !bajo
        ? 'sin factores de bajo riesgo que permitan evaluar la rotación'
        : v.rota !== true
          ? 'no logra rotar 45° a ambos lados'
          : 'rota 45° a ambos lados'
    return resultado(
      'Regla canadiense de columna cervical',
      null,
      imagen ? 'requiere imagen' : 'no requiere imagen',
      imagen ? 'alto' : 'bajo',
      motivo,
      'Orden: factores de alto riesgo → factores de bajo riesgo → rotación activa.',
      imagen ? 'Estudio de imagen de columna cervical.' : 'Puede omitirse la imagen.',
      `Regla canadiense de columna cervical: ${imagen ? 'requiere imagen' : 'no requiere imagen'} (${motivo})`,
    )
  },
}
export default calc
