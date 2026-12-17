import type { Plantilla } from '../src/plantillas/esquema'
import { esquemaPlantilla } from '../src/plantillas/esquema'
import type { Calculadora } from '../src/calculadoras/tipos'
import { z } from 'zod'
import { esquemaPatologia, esquemaPresentacion } from '../src/patologias/esquema'

const AÑO_ACTUAL = new Date().getFullYear()

export function validarCatalogo(calcs: Calculadora[]): string[] {
  const errores: string[] = []
  const vistos = new Set<string>()
  for (const c of calcs) {
    if (vistos.has(c.id)) errores.push(`Calculadora duplicada: ${c.id}`)
    vistos.add(c.id)
    if (!c.fuentes.length) errores.push(`${c.id}: sin fuentes`)
    for (const f of c.fuentes) {
      if (!f.cita.trim()) errores.push(`${c.id}: fuente sin cita`)
      if (f.año !== null && (f.año < 1900 || f.año > AÑO_ACTUAL))
        errores.push(`${c.id}: año inválido ${f.año}`)
    }
    if (!c.fuentes.some((f) => f.año !== null)) errores.push(`${c.id}: ninguna fuente tiene año`)
    const campos = new Set<string>()
    for (const k of c.campos) {
      if (campos.has(k.id)) errores.push(`${c.id}: campo duplicado ${k.id}`)
      campos.add(k.id)
      if (k.tipo === 'numero' && !(k.min < k.max)) errores.push(`${c.id}.${k.id}: min debe ser menor que max`)
      if (k.tipo === 'opciones') {
        const valores = k.opciones.map((o) => o.valor)
        if (new Set(valores).size !== valores.length) errores.push(`${c.id}.${k.id}: opciones duplicadas`)
      }
    }
  }
  return errores
}

export function validarRevisionPedmed(ids: string[], revision: Record<string, unknown>): string[] {
  const errores: string[] = []
  const conocidos = new Set(ids)
  for (const id of ids)
    if (!(id in revision)) errores.push(`PedMed ${id}: falta en revision-pedmed.json (npm run sync:revision)`)
  for (const id of Object.keys(revision))
    if (!conocidos.has(id)) errores.push(`revision-pedmed.json: id huérfano ${id}`)
  for (const [id, r] of Object.entries(revision)) {
    const x = r as { año?: unknown; revisado?: unknown }
    if (typeof x?.revisado !== 'boolean')
      errores.push(`revision-pedmed.json ${id}: falta "revisado" booleano`)
    if (x?.año !== null && typeof x?.año !== 'number')
      errores.push(`revision-pedmed.json ${id}: "año" debe ser número o null`)
  }
  return errores
}

export function validarPlantillas(ps: Plantilla[], idsPedMed: string[]): string[] {
  const errores: string[] = []
  const conocidos = new Set(idsPedMed)
  const vistos = new Set<string>()
  for (const p of ps) {
    if (vistos.has(p.id)) errores.push(`Plantilla duplicada: ${p.id}`)
    vistos.add(p.id)
    const r = esquemaPlantilla.safeParse(p)
    if (!r.success) errores.push(`Plantilla ${p.id}: ${r.error.issues.map((i) => i.message).join('; ')}`)
    if (!p.fuentes.length) errores.push(`Plantilla ${p.id}: sin fuentes`)
    const textos = [p.indicaciones, p.medicamentos, p.signosAlarma, p.controles, p.derivacion].join('\n')
    for (const [, id] of textos.matchAll(/\{dosis:([a-z0-9-]+)\}/gi))
      if (!conocidos.has(id.toLowerCase()))
        errores.push(`Plantilla ${p.id}: {dosis:${id}} no existe en PedMed`)
  }
  return errores
}

type MedMin = { id: string; doseType: string; unit?: string; maxDailyMax?: number; maxDailyPerKg?: number }

/**
 * Patologías y presentaciones: ids únicos, ids de PedMed existentes, presentaciones del mismo fármaco,
 * dosis por indicación solo en mg y rangos de edad coherentes. El esquema Zod se valida aparte.
 */
export function validarPatologias(pats: unknown[], presentaciones: unknown[], meds: MedMin[]): string[] {
  const errores: string[] = []
  const porId = new Map(meds.map((m) => [m.id, m]))
  const ps = z.array(esquemaPresentacion).safeParse(presentaciones)
  if (!ps.success) return [`presentaciones-cl.json: ${ps.error.issues.map((i) => i.message).join('; ')}`]
  const pt = z.array(esquemaPatologia).safeParse(pats)
  if (!pt.success)
    return [`patologias.json: ${pt.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ')}`]
  const presPorId = new Map<string, string>()
  for (const p of ps.data) {
    if (presPorId.has(p.id)) errores.push(`Presentación duplicada: ${p.id}`)
    presPorId.set(p.id, p.pedmedId)
    if (!porId.has(p.pedmedId)) errores.push(`Presentación ${p.id}: ${p.pedmedId} no existe en PedMed`)
  }
  const idsPat = new Set<string>()
  const idsItem = new Set<string>()
  for (const pat of pt.data) {
    if (idsPat.has(pat.id)) errores.push(`Patología duplicada: ${pat.id}`)
    idsPat.add(pat.id)
    for (const it of pat.items) {
      const ref = `${pat.id}/${it.id}`
      if (idsItem.has(it.id)) errores.push(`Ítem duplicado: ${it.id}`)
      idsItem.add(it.id)
      if (
        it.edadMinMeses !== undefined &&
        it.edadMaxMeses !== undefined &&
        it.edadMinMeses >= it.edadMaxMeses
      )
        errores.push(`${ref}: edadMinMeses debe ser menor que edadMaxMeses`)
      if (it.ajusteRenal && !it.fuenteRenal) errores.push(`${ref}: ajusteRenal sin fuenteRenal`)
      const pid = it.dosis.pedmedId
      if (pid && !porId.has(pid)) errores.push(`${ref}: ${pid} no existe en PedMed`)
      if (it.dosis.tipo !== 'peso') continue
      if (it.poblacion !== 'pediatrico') errores.push(`${ref}: la dosis por peso es solo pediátrica`)
      const med = porId.get(it.dosis.pedmedId)
      if (it.dosis.presentacionId) {
        const del = presPorId.get(it.dosis.presentacionId)
        if (!del) errores.push(`${ref}: presentación ${it.dosis.presentacionId} no existe`)
        else if (del !== it.dosis.pedmedId)
          errores.push(`${ref}: la presentación ${it.dosis.presentacionId} es de ${del}`)
      }
      if (!med) continue
      // Dosis por indicación: se calcula en mg. Un fármaco de PedMed en mL (p. ej. adrenalina 1:1.000)
      // solo se acepta si el esquema declara la presentación que convierte mg a mL.
      const enMg = med.doseType === 'standard' || med.doseType === 'azithromycin' || med.unit === 'mg'
      const mlConPresentacion =
        med.unit === 'mL' &&
        Boolean(it.dosis.presentacionId) &&
        it.dosis.indicacion?.topeDosisMg !== undefined
      if (it.dosis.indicacion && !enMg && !mlConPresentacion)
        errores.push(
          `${ref}: dosis por indicación requiere un fármaco en mg (${med.id} usa ${med.unit}; en mL exige presentación y topeDosisMg)`,
        )
      const diario = med.doseType === 'weightDose' && med.maxDailyMax && !med.maxDailyPerKg
      if (!it.dosis.indicacion && diario)
        errores.push(`${ref}: ${med.id} tiene rango diario en PedMed; defina "indicacion"`)
    }
  }
  return errores
}

/** Cuenta los marcadores [TODO …] en un JSON de datos clínicos. */
export function contarTodo(datos: unknown): number {
  return (JSON.stringify(datos).match(/\[TODO/g) ?? []).length
}
