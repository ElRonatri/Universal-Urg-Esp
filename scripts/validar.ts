import type { Calculadora } from '../src/calculadoras/tipos'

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
