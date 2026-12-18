import { z } from 'zod'
import datos from '../data/motivos.json'
import { esquemaMotivo, GRAVEDADES, type Diferencial, type Motivo } from './esquema'
import type { Fuente } from '../lib/fuente'
import { normalizar } from '../lib/texto'

const MOTIVOS: Motivo[] = z.array(esquemaMotivo).parse(datos)

export function motivos(): Motivo[] {
  return MOTIVOS
}

export function motivo(id: string): Motivo | undefined {
  return MOTIVOS.find((m) => m.id === id)
}

export type Pob = 'adulto' | 'pediatrico' | null

/** Un ítem sin población aplica a todos; con población desconocida (null) se muestran todos. */
export function aplica(item: { poblacion?: 'adulto' | 'pediatrico' }, pob: Pob): boolean {
  return !item.poblacion || !pob || item.poblacion === pob
}

/** Diferenciales agrupados por gravedad, en el orden de gravedad y conservando el orden del archivo. */
export function porGravedad(
  m: Motivo,
  pob: Pob,
): { gravedad: Diferencial['gravedad']; items: Diferencial[] }[] {
  return GRAVEDADES.map((g) => ({
    gravedad: g,
    items: m.diferenciales.filter((d) => d.gravedad === g && aplica(d, pob)),
  })).filter((g) => g.items.length)
}

export function fuenteDe(m: Motivo, clave: string | null): Fuente | null {
  return clave ? (m.fuentes[clave] ?? null) : null
}

export function buscarMotivos(q: string): Motivo[] {
  const n = normalizar(q.trim())
  if (!n) return MOTIVOS
  return MOTIVOS.filter((m) => normalizar([m.nombre, ...m.sinonimos].join(' ')).includes(n))
}

/** Texto para la ficha con las red flags marcadas como presentes. */
export function textoRedFlags(m: Motivo, presentes: string[]): string {
  const marcadas = m.redFlags.filter((r) => presentes.includes(r.id)).map((r) => r.texto)
  return marcadas.length
    ? `${m.nombre}: signos de alarma presentes: ${marcadas.join('; ')}.`
    : `${m.nombre}: no se marcaron signos de alarma en la lista de apoyo (no equivale a ausencia: lista no exhaustiva).`
}

/** true si la edad (en días) está fuera del rango de la guía del motivo. Sin edad: null (desconocido). */
export function fueraDeRangoEdad(m: Motivo, dias: number | null): boolean | null {
  if (!m.edadDias || dias === null) return null
  return dias < m.edadDias.min || dias > m.edadDias.max
}
