import type { Paciente } from '../paciente/modelo'
import { formatear, formatearRango } from '../lib/numero'
import type { ItemEsquema, Presentacion } from './esquema'
import { bandaEdad, clcrDelPaciente, dosisPeso, redondearDosis, tramoRenal, type Rango } from './dosis'
import { alertasItem } from './alertas'
import { idPorNombre, interaccionesDe } from '../interacciones/motor'
import { ETIQUETA_SEVERIDAD } from '../interacciones/esquema'

const rango = (r: Rango, u: string) =>
  r.min === r.max ? `${formatear(r.min)} ${u}` : formatearRango(r.min, r.max, u)

const SIN_POR = /^(según|mientras|dosis única)/i

function cola(item: ItemEsquema, conFrecuencia: boolean): string {
  const partes = [conFrecuencia ? item.frecuencia : null, `vía ${item.via}`].filter(Boolean).join(', ')
  if (item.duracion === 'dosis única' && item.frecuencia === 'dosis única') return `${partes}.`
  return SIN_POR.test(item.duracion) ? `${partes}, ${item.duracion}.` : `${partes}, por ${item.duracion}.`
}

type Partes = { dosis: string; extra: string[]; frecuencia: boolean }

function partesFija(item: ItemEsquema, p: Paciente): Partes {
  if (item.dosis.tipo !== 'fija') throw new Error(item.id)
  const extra: string[] = []
  const cl = clcrDelPaciente(p)
  const r = tramoRenal(item, cl)
  let dosis = item.dosis.texto
  if (r.estado === 'ajuste')
    dosis = r.tramo.evitar
      ? `[evitar por función renal (ClCr ${cl} mL/min): ${r.tramo.texto}],`
      : `[ajuste renal (ClCr ${cl} mL/min): ${r.tramo.texto}],`
  else if (r.estado === 'falta-clcr') extra.push('[verificar función renal]')
  // con ajuste renal, la frecuencia del tramo reemplaza a la habitual
  return { dosis, extra, frecuencia: r.estado !== 'ajuste' }
}

function partesPeso(item: ItemEsquema, p: Paciente, pres: Presentacion | null): Partes {
  const extra: string[] = []
  const frecuencia = true
  const r = dosisPeso(item, p, pres)
  if (r.seguridad.level === 'contraindicated') extra.unshift(`[contraindicado: ${r.seguridad.text}]`)
  else if (r.seguridad.level === 'caution') extra.push(`[precaución: ${r.seguridad.text}]`)
  if (r.estado === 'faltan')
    return { dosis: r.faltan.includes('edad') ? '[falta edad]' : '[falta peso]', extra, frecuencia }
  if (r.estado === 'fuera-edad')
    return { dosis: `[fuera del rango de edad del esquema: ${r.texto}]`, extra, frecuencia }
  if (r.estado === 'texto') return { dosis: r.texto, extra, frecuencia }

  // Si se usa el redondeo práctico de mL, los mg del texto corresponden a ese volumen.
  const practico = r.mlPractico !== null && r.mgPorMl !== null ? r.mlPractico : null
  const ml = practico ?? r.ml
  const mg = practico
    ? {
        min: redondearDosis(practico.min * (r.mgPorMl as number)),
        max: redondearDosis(practico.max * (r.mgPorMl as number)),
      }
    : r.dosis
  const conc = r.concentracion?.replace(/ \([^)]*\)$/, '') ?? ''
  const origen = pres ? '' : ', concentración de PedMed: verificar presentación'
  let dosis = rango(mg, r.unidad) + (ml ? ` (${rango(ml, 'mL')} de ${conc}${origen})` : '')
  if (p.pesoEstimado) dosis += ' (peso estimado)'
  if (mg.min !== mg.max) dosis += ' [elegir dosis]'
  if (r.recortada) {
    const topes = [
      r.topeDosis !== null ? `${formatear(r.topeDosis)} mg por toma` : null,
      r.topeDia !== null ? `${formatear(r.topeDia)} mg al día` : null,
    ].filter(Boolean)
    extra.push(`[dosis limitada por tope máximo: ${topes.join(', ')} (${r.origenTope})]`)
  }
  return { dosis, extra, frecuencia }
}

/** Línea de la hoja de alta para un fármaco del esquema, con marcadores [ ] para lo que el médico debe revisar. */
export function lineaAlta(
  item: ItemEsquema,
  p: Paciente,
  pres: Presentacion | null,
  medicacion: string[] = [],
): string {
  const { dosis, extra, frecuencia } =
    item.dosis.tipo === 'fija' ? partesFija(item, p) : partesPeso(item, p, pres)
  const banda = item.poblacion === 'pediatrico' ? bandaEdad(item) : null
  const nombre = banda && dosis === '[falta edad]' ? `${item.farmaco} (${banda})` : item.farmaco
  const pre = extra.filter((e) => e.startsWith('[contraindicado'))
  const post = extra.filter((e) => !e.startsWith('[contraindicado'))
  for (const a of alertasItem(item, p)) {
    const t = a.texto.replace(/\s*\[TODO\]/g, '')
    post.push(a.nivel === 'rojo' ? `[revisar alerta: ${t}]` : `[precaución: ${t}]`)
  }
  const id = idPorNombre(item.farmaco)
  if (id)
    for (const h of interaccionesDe(id, medicacion))
      post.push(`[revisar interacción (${ETIQUETA_SEVERIDAD[h.severidad].toLowerCase()}): ${h.titulo}]`)
  return [...pre, `${nombre}: ${dosis} ${cola(item, frecuencia)}`, ...post].join(' ')
}
