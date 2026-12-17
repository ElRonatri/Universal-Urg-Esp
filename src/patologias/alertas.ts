import { normalizar } from '../lib/texto'
import type { Paciente } from '../paciente/modelo'
import { ETIQUETA_GRUPO, type Fuente, type Grupo, type ItemEsquema } from './esquema'

export type Alerta = { nivel: 'rojo' | 'amarillo'; texto: string; fuente?: Fuente }

/** Palabras (sin tildes, en minúscula) que identifican cada grupo en el texto libre de alergias. */
const CLAVES: [Grupo, RegExp][] = [
  [
    'penicilina',
    /penicil|\bpnc\b|amoxi|ampicil|oxacil|cloxacil|flucloxa|beta ?-?lactam|betalactam|clavul|augmentin|ambilan|unasyn|sulbactam|piperacil/,
  ],
  ['cefalosporina', /cefalospor|\bcef(?!ale)[a-z]{3,}|ceftri|cefurox|zinnat/],
  ['macrolido', /macrolid|azitro|claritro|eritromic|zitromax/],
  [
    'aine',
    /\baine|\bains\b|antiinflam|anti-inflam|ibuprof|ketorol|diclofen|naprox|aspirin|acido acetilsalicil|\baas\b|\basa\b|ketoprof|mefenam|meloxic|celecox|nimesul/,
  ],
  ['sulfonamida', /sulfa(?!to)|sulfonamid|sulfametox|cotrimox|trimetoprim|bactrim|septra/],
  ['quinolona', /quinolon|\bcipro|levoflox|moxiflox|norflox|oflox/],
  ['nitrofurantoina', /nitrofur/],
  ['paracetamol', /paracetamol|acetaminof/],
  ['tetraciclina', /tetracicl|doxicicl/],
  ['fosfomicina', /fosfomic/],
]

export function gruposAlergicos(texto: string): Set<Grupo> {
  const t = normalizar(texto)
  return new Set(CLAVES.filter(([, re]) => re.test(t)).map(([g]) => g))
}

const FUENTE_CRUZADA: Fuente = {
  cita: 'Khan DA, et al. Drug allergy: a 2022 practice parameter update. J Allergy Clin Immunol 2022;150:1333-1393',
  año: 2022,
}

const TEXTO_CRUZADA =
  'Reactividad cruzada penicilinas–cefalosporinas baja; evaluar el tipo y la gravedad de la reacción previa (si fue anafilaxia o reacción grave, evitar salvo evaluación especializada).'

function aplicaSemanas(a: { desdeSemana?: number; hastaSemana?: number }, semanas: number | null): boolean {
  if (semanas === null) return true
  if (a.desdeSemana !== undefined && semanas < a.desdeSemana) return false
  if (a.hastaSemana !== undefined && semanas > a.hastaSemana) return false
  return true
}

/** Alertas de alergia, embarazo y lactancia para un fármaco del esquema. */
export function alertasItem(item: ItemEsquema, p: Paciente): Alerta[] {
  const out: Alerta[] = []
  const alergicos = gruposAlergicos(p.alergias)
  if (p.alergias.trim() && !alergicos.size)
    out.push({
      nivel: 'amarillo',
      texto: `Alergias registradas no reconocidas automáticamente ("${p.alergias.trim()}"): revisar manualmente.`,
    })
  const directos = item.grupos.filter((g) => alergicos.has(g))
  if (directos.length)
    out.push({
      nivel: 'rojo',
      texto: `Alergia registrada a ${directos.map((g) => ETIQUETA_GRUPO[g]).join(', ')}.`,
    })
  else if (
    (alergicos.has('penicilina') && item.grupos.includes('cefalosporina')) ||
    (alergicos.has('cefalosporina') && item.grupos.includes('penicilina'))
  )
    out.push({ nivel: 'amarillo', texto: TEXTO_CRUZADA, fuente: FUENTE_CRUZADA })

  if (p.sexo === 'F' && p.embarazo.estado === 'si') {
    const e = item.embarazo
    if (!e)
      out.push({
        nivel: 'amarillo',
        texto: 'Embarazo: Sin información de embarazo cargada para este fármaco [TODO]: verificar.',
      })
    else if (e.nivel !== 'compatible' && !aplicaSemanas(e, p.embarazo.semanas))
      out.push({
        nivel: 'amarillo',
        texto: `Embarazo: alerta cargada solo para otra edad gestacional (${e.texto}); sin información para esta edad gestacional [TODO]: verificar.`,
        fuente: e.fuente,
      })
    else if (e.nivel !== 'compatible')
      out.push({
        nivel: e.nivel === 'evitar' ? 'rojo' : 'amarillo',
        texto: `Embarazo: ${e.texto}${p.embarazo.semanas === null ? ' (semanas no ingresadas)' : ''}`,
        fuente: e.fuente,
      })
  }

  if (p.sexo === 'F' && p.lactancia) {
    const l = item.lactancia
    if (!l)
      out.push({
        nivel: 'amarillo',
        texto: 'Lactancia: Sin información de lactancia cargada para este fármaco [TODO]: verificar.',
      })
    else if (l.nivel !== 'compatible')
      out.push({
        nivel: l.nivel === 'evitar' ? 'rojo' : 'amarillo',
        texto: `Lactancia: ${l.texto}`,
        fuente: l.fuente,
      })
  }
  return out
}
