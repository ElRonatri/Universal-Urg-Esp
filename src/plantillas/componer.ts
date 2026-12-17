import type { Plantilla } from './esquema'
import type { Paciente } from '../paciente/modelo'
import { rellenar } from './variables'
import { formatear } from '../lib/numero'
import type { ExtraAlta } from '../alta/extras'

function lineas(textos: string[]): string[] {
  const vistas = new Set<string>()
  const out: string[] = []
  for (const t of textos)
    for (const crudo of t.split('\n')) {
      const l = crudo.trim().replace(/^[-•*]\s*/, '')
      const clave = l.toLowerCase()
      if (l && !vistas.has(clave)) {
        vistas.add(clave)
        out.push(l)
      }
    }
  return out
}

function seccion(titulo: string, ls: string[]): string {
  return ls.length ? `${titulo}\n${ls.map((l) => `- ${l}`).join('\n')}` : ''
}

/**
 * Texto plano de la hoja de alta a partir de una o más plantillas y de los fármacos
 * agregados desde "Fármacos por patología" (`extras`).
 */
export function componerAlta(
  ps: Plantilla[],
  p: Paciente,
  hoy: Date = new Date(),
  extras: ExtraAlta[] = [],
): string {
  const r = (t: string) => rellenar(t, p, hoy)
  const cabecera = ['INDICACIONES AL ALTA', `Fecha: ${r('{fecha}')}`]
  const datos = [
    p.edad ? `Edad: ${r('{edad}')}` : '',
    p.pesoKg !== null ? `Peso: ${r('{peso}')}` : '',
  ].filter(Boolean)
  if (datos.length) cabecera.push(datos.join(' · '))

  const dx = lineas([
    ...ps.map((x) => (x.cie10 ? `${x.diagnostico} (${x.cie10})` : x.diagnostico)),
    ...extras.map((e) => e.diagnostico),
  ])
  const licencias = ps.map((x) => x.licenciaDias).filter((d): d is number => d !== null && d > 0)
  const licencia = licencias.length ? Math.max(...licencias) : null

  const bloques = [
    cabecera.join('\n'),
    seccion(dx.length > 1 ? 'Diagnósticos:' : 'Diagnóstico:', dx),
    seccion('Indicaciones:', lineas(ps.map((x) => r(x.indicaciones)))),
    seccion('Medicamentos:', lineas([...ps.map((x) => r(x.medicamentos)), ...extras.map((e) => e.linea)])),
    seccion(
      'Signos de alarma. Consulte de inmediato en urgencias si:',
      lineas(ps.map((x) => r(x.signosAlarma))),
    ),
    seccion('Controles:', lineas(ps.map((x) => r(x.controles)))),
    seccion('Derivación:', lineas(ps.map((x) => r(x.derivacion)))),
    licencia ? `Licencia médica sugerida: ${formatear(licencia)} ${licencia === 1 ? 'día' : 'días'}` : '',
    'Ante cualquier duda, consulte.',
  ]
  return bloques.filter(Boolean).join('\n\n')
}

/** Ids de PedMed usados con {dosis:x} en más de una de las plantillas elegidas. */
export function farmacosRepetidos(ps: Plantilla[]): string[] {
  const cuenta = new Map<string, number>()
  for (const p of ps) {
    const ids = new Set(
      [...p.medicamentos.matchAll(/\{dosis:([a-z0-9-]+)\}/gi)].map((m) => m[1].toLowerCase()),
    )
    for (const id of ids) cuenta.set(id, (cuenta.get(id) ?? 0) + 1)
  }
  return [...cuenta].filter(([, n]) => n > 1).map(([id]) => id)
}
