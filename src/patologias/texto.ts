import type { Paciente } from '../paciente/modelo'
import { formatear, formatearRango } from '../lib/numero'
import type { ItemEsquema, Presentacion } from './esquema'
import { clcrDelPaciente, dosisPeso, tramoRenal, type Rango } from './dosis'
import { alertasItem } from './alertas'

const rango = (r: Rango, u: string) =>
  r.min === r.max ? `${formatear(r.min)} ${u}` : formatearRango(r.min, r.max, u)

function cola(item: ItemEsquema, conFrecuencia: boolean): string {
  const unica = item.duracion === 'dosis única'
  const via = `vía ${item.via}`
  const partes = [conFrecuencia ? item.frecuencia : null, via].filter(Boolean).join(', ')
  return unica ? `${partes}.` : `${partes}, por ${item.duracion}.`
}

/** Dosis del ítem en texto, sin la frecuencia ni la vía. */
function dosisTexto(
  item: ItemEsquema,
  p: Paciente,
  pres: Presentacion | null,
): { nombre: string; dosis: string; extra: string[]; frecuencia: boolean } {
  const extra: string[] = []
  if (item.dosis.tipo === 'fija') {
    const r = tramoRenal(item, clcrDelPaciente(p))
    let dosis = item.dosis.texto
    if (r.estado === 'ajuste') {
      const cl = clcrDelPaciente(p)
      dosis = r.tramo.evitar
        ? `[evitar por función renal (ClCr ${cl} mL/min): ${r.tramo.texto}]`
        : `[ajuste renal (ClCr ${cl} mL/min): ${r.tramo.texto}]`
    } else if (r.estado === 'falta-clcr') extra.push('[verificar función renal]')
    // con ajuste renal, la frecuencia del tramo reemplaza a la habitual
    const ajuste = r.estado === 'ajuste'
    return { nombre: item.farmaco, dosis: ajuste ? `${dosis},` : dosis, extra, frecuencia: !ajuste }
  }

  const r = dosisPeso(item, p, pres)
  if (r.seguridad.level === 'contraindicated') extra.unshift(`[contraindicado: ${r.seguridad.text}]`)
  else if (r.seguridad.level === 'caution') extra.push(`[precaución: ${r.seguridad.text}]`)
  const nombre = pres ? `${item.farmaco} ${pres.texto}` : item.farmaco
  const frecuencia = true
  if (r.estado === 'faltan') return { nombre, dosis: '[falta peso]', extra, frecuencia }
  if (r.estado === 'fuera-edad')
    return { nombre, dosis: `[fuera del rango de edad del esquema: ${r.texto}]`, extra, frecuencia }
  if (r.estado === 'texto') return { nombre, dosis: r.texto, extra, frecuencia }
  const ml = r.mlPractico ?? r.ml
  let dosis = rango(r.dosis, r.unidad) + (ml ? ` (${rango(ml, 'mL')})` : '')
  if (p.pesoEstimado) dosis += ' (peso estimado)'
  if (r.dosis.min !== r.dosis.max) dosis += ' [elegir dosis]'
  return { nombre, dosis, extra, frecuencia }
}

/** Línea de la hoja de alta para un fármaco del esquema, con marcadores [ ] para lo que el médico debe revisar. */
export function lineaAlta(item: ItemEsquema, p: Paciente, pres: Presentacion | null): string {
  const { nombre, dosis, extra, frecuencia } = dosisTexto(item, p, pres)
  const pre = extra.filter((e) => e.startsWith('[contraindicado'))
  const post = extra.filter((e) => !e.startsWith('[contraindicado'))
  for (const a of alertasItem(item, p)) if (a.nivel === 'rojo') post.push(`[revisar alerta: ${a.texto}]`)
  return [...pre, `${nombre}: ${dosis} ${cola(item, frecuencia)}`, ...post].join(' ')
}
