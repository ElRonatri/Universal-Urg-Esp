import { z } from 'zod'
import datosFarmacos from '../data/farmacos-interaccion.json'
import datosInteracciones from '../data/interacciones.json'
import datosAditivos from '../data/efectos-aditivos.json'
import { normalizar } from '../lib/texto'
import type { Fuente } from '../lib/fuente'
import {
  esquemaEfectoAditivo,
  esquemaFarmacoInteraccion,
  esquemaInteraccion,
  type EfectoAditivo,
  type FarmacoInteraccion,
  type Interaccion,
  type Severidad,
} from './esquema'

const FARMACOS: FarmacoInteraccion[] = z.array(esquemaFarmacoInteraccion).parse(datosFarmacos)
const INTERACCIONES: Interaccion[] = z.array(esquemaInteraccion).parse(datosInteracciones)
const ADITIVOS: EfectoAditivo[] = z.array(esquemaEfectoAditivo).parse(datosAditivos)
const POR_ID = new Map(FARMACOS.map((f) => [f.id, f]))

export function farmacosInteraccion(): FarmacoInteraccion[] {
  return FARMACOS
}
export function farmacoInteraccion(id: string): FarmacoInteraccion | undefined {
  return POR_ID.get(id)
}

export type Hallazgo = {
  clave: string
  tipo: 'interaccion' | 'aditivo'
  severidad: Severidad
  titulo: string
  /** Ids de los fármacos de la lista involucrados. */
  farmacos: string[]
  efecto?: string
  mecanismo?: string
  conducta: string
  fuentes: Fuente[]
  /** Regla aditiva sin fuente propia: la severidad y la conducta no están verificadas. */
  sinFuenteCombinacion?: boolean
  revisado: boolean
}

const ORDEN: Record<Severidad, number> = { contraindicada: 0, grave: 1, moderada: 2 }

function coincide(ref: string, f: FarmacoInteraccion): boolean {
  return ref.startsWith('@') ? f.grupos.includes(ref.slice(1)) : ref === f.id
}

/** Asigna un fármaco distinto a cada participante (backtracking); devuelve true si es posible. */
function asignable(candidatos: string[][], usados = new Set<string>(), i = 0): boolean {
  if (i === candidatos.length) return true
  for (const c of candidatos[i]) {
    if (usados.has(c)) continue
    usados.add(c)
    if (asignable(candidatos, usados, i + 1)) return true
    usados.delete(c)
  }
  return false
}

const nombre = (id: string) => POR_ID.get(id)?.nombre ?? id
const par = (a: string, b: string) => [a, b].sort().join('|')

/** Interacciones curadas y efectos aditivos entre los fármacos de la lista (ids del catálogo). */
export function buscarInteracciones(ids: string[]): Hallazgo[] {
  const lista = [...new Set(ids)].map((id) => POR_ID.get(id)).filter((f): f is FarmacoInteraccion => !!f)
  const out: Hallazgo[] = []
  const cubiertos = new Map<string, Set<string>>() // categoría → pares ya informados

  for (const it of INTERACCIONES) {
    const candidatos = it.participantes.map((refs) =>
      lista.filter((f) => refs.some((r) => coincide(r, f))).map((f) => f.id),
    )
    if (candidatos.some((c) => !c.length) || !asignable(candidatos)) continue
    const farmacos = [...new Set(candidatos.flat())]
    const set = cubiertos.get(it.categoria) ?? new Set<string>()
    for (let a = 0; a < candidatos.length; a++)
      for (let b = a + 1; b < candidatos.length; b++)
        for (const x of candidatos[a]) for (const y of candidatos[b]) if (x !== y) set.add(par(x, y))
    cubiertos.set(it.categoria, set)
    out.push({
      clave: it.id,
      tipo: 'interaccion',
      severidad: it.severidad,
      titulo: candidatos.map((c) => c.map(nombre).join(' / ')).join(' + '),
      farmacos,
      efecto: it.efecto,
      mecanismo: it.mecanismo,
      conducta: it.conducta,
      fuentes: [it.fuente],
      revisado: it.revisado,
    })
  }

  for (const ad of ADITIVOS) {
    const con = lista.filter((f) => f.efectos.some((e) => e.efecto === ad.efecto))
    if (con.length < 2) continue
    const set = cubiertos.get(ad.efecto) ?? new Set<string>()
    const pares: string[] = []
    for (let a = 0; a < con.length; a++)
      for (let b = a + 1; b < con.length; b++) pares.push(par(con[a].id, con[b].id))
    if (pares.every((p) => set.has(p))) continue
    const fuentes = con.flatMap((f) => f.efectos.filter((e) => e.efecto === ad.efecto).map((e) => e.fuente))
    out.push({
      clave: `aditivo-${ad.efecto}`,
      tipo: 'aditivo',
      severidad: ad.severidad,
      titulo: `${ad.titulo}: ${con.map((f) => f.nombre).join(' + ')}`,
      farmacos: con.map((f) => f.id),
      conducta: ad.conducta,
      fuentes: [
        ...(ad.fuente ? [ad.fuente] : []),
        ...fuentes.filter((f, i) => fuentes.findIndex((g) => g.cita === f.cita) === i),
      ],
      sinFuenteCombinacion: !ad.fuente,
      revisado: ad.revisado,
    })
  }
  return out.sort((a, b) => ORDEN[a.severidad] - ORDEN[b.severidad])
}

/** Hallazgos de la lista que involucran al fármaco `id`. */
export function interaccionesDe(id: string, lista: string[]): Hallazgo[] {
  return buscarInteracciones([id, ...lista.filter((x) => x !== id)]).filter((h) => h.farmacos.includes(id))
}

/** Id del catálogo para un nombre de fármaco (p. ej. "Cotrimoxazol (trimetoprim/…)" → "cotrimoxazol"). */
export function idPorNombre(texto: string): string | null {
  const t = normalizar(texto).trim()
  for (const f of FARMACOS)
    for (const c of [f.id, f.nombre, ...f.sinonimos]) {
      const k = normalizar(c).split(' (')[0].trim()
      if (t === k || t.startsWith(`${k} `) || t.startsWith(`${k}(`)) return f.id
    }
  return null
}

/** Fármacos del catálogo cuyo nombre, sinónimo o id contiene el texto. */
export function buscarFarmacos(q: string, max = 8): FarmacoInteraccion[] {
  const t = normalizar(q).trim()
  if (!t) return []
  return FARMACOS.filter((f) => normalizar([f.id, f.nombre, ...f.sinonimos].join(' ')).includes(t)).slice(
    0,
    max,
  )
}

/** true si el fármaco tiene al menos una interacción o un efecto aditivo cargado. */
export function tieneCobertura(id: string): boolean {
  const f = POR_ID.get(id)
  if (!f) return false
  if (f.efectos.length) return true
  return INTERACCIONES.some((it) => it.participantes.flat().some((r) => coincide(r, f)))
}

/** Fármacos de la lista sin nada cargado en la base (su ausencia de alertas no informa nada). */
export function sinCobertura(ids: string[]): string[] {
  return ids.filter((id) => !tieneCobertura(id))
}
