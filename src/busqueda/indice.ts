import { CATALOGO } from '../calculadoras/catalogo'
import { ETIQUETA_CATEGORIA } from '../calculadoras/tipos'
import { medicamentos } from '../pedmed'
import { normalizar } from '../lib/texto'

export type ItemBusqueda = {
  tipo: 'calculadora' | 'farmaco' | 'motivo' | 'plantilla'
  id: string
  titulo: string
  subtitulo: string
  ruta: string
  texto: string
}

/** Índice global. Las fases siguientes agregan motivos de consulta y plantillas. */
export function construirIndice(): ItemBusqueda[] {
  const calcs: ItemBusqueda[] = CATALOGO.map((c) => ({
    tipo: 'calculadora',
    id: c.id,
    titulo: c.nombre,
    subtitulo: `Score · ${ETIQUETA_CATEGORIA[c.categoria]}`,
    ruta: `#/calc/${c.id}`,
    texto: normalizar([c.nombre, c.id, c.poblacion, ...c.tags].join(' ')),
  }))
  const farmacos: ItemBusqueda[] = medicamentos().map((m) => ({
    tipo: 'farmaco',
    id: m.id,
    titulo: m.name,
    subtitulo: `Fármaco pediátrico · ${m.category}`,
    ruta: `#/farmacos/${encodeURIComponent(m.id)}`,
    texto: normalizar([m.name, m.id, m.category, m.indication ?? ''].join(' ')),
  }))
  return [...calcs, ...farmacos]
}

export function buscar(indice: ItemBusqueda[], q: string, max = 20): ItemBusqueda[] {
  const palabras = normalizar(q).split(/\s+/).filter(Boolean)
  if (!palabras.length) return []
  const primera = palabras[0]
  return indice
    .filter((it) => palabras.every((p) => it.texto.includes(p)))
    .sort((a, b) => {
      const pa = normalizar(a.titulo).startsWith(primera) ? 0 : 1
      const pb = normalizar(b.titulo).startsWith(primera) ? 0 : 1
      return pa - pb || a.titulo.localeCompare(b.titulo, 'es')
    })
    .slice(0, max)
}
