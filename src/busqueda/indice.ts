import { CATALOGO } from '../calculadoras/catalogo'
import { ETIQUETA_CATEGORIA } from '../calculadoras/tipos'
import { medicamentos } from '../pedmed'
import { normalizar } from '../lib/texto'
import { ETIQUETA_CATEGORIA_PLANTILLA, type Plantilla } from '../plantillas/esquema'
import { patologias } from '../patologias'
import { farmacosInteraccion } from '../interacciones/motor'
import { motivos } from '../motivos'

export type ItemBusqueda = {
  tipo: 'calculadora' | 'farmaco' | 'motivo' | 'plantilla' | 'patologia' | 'interaccion'
  id: string
  titulo: string
  subtitulo: string
  ruta: string
  texto: string
}

/** Índice global. Calculadoras, motivos de consulta, patologías, interacciones, fármacos y plantillas. */
export function construirIndice(plantillas: Plantilla[] = []): ItemBusqueda[] {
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
  const altas: ItemBusqueda[] = plantillas.map((p) => ({
    tipo: 'plantilla',
    id: p.id,
    titulo: p.titulo,
    subtitulo: `Plantilla de alta · ${ETIQUETA_CATEGORIA_PLANTILLA[p.categoria]}`,
    ruta: `#/alta/${encodeURIComponent(p.id)}`,
    texto: normalizar([p.titulo, p.diagnostico, p.cie10 ?? '', 'alta'].join(' ')),
  }))
  const pats: ItemBusqueda[] = patologias().map((p) => ({
    tipo: 'patologia',
    id: p.id,
    titulo: p.nombre,
    subtitulo: 'Fármacos por patología',
    ruta: `#/patologias/${p.id}`,
    texto: normalizar([p.nombre, ...p.tags, ...p.items.map((i) => i.farmaco), 'tratamiento'].join(' ')),
  }))
  const dx: ItemBusqueda[] = motivos().map((m) => ({
    tipo: 'motivo',
    id: m.id,
    titulo: m.nombre,
    subtitulo: 'Apoyo diagnóstico · motivo de consulta',
    ruta: `#/dx/${m.id}`,
    texto: normalizar(
      [m.nombre, ...m.sinonimos, ...m.diferenciales.map((d) => d.nombre), 'motivo'].join(' '),
    ),
  }))
  const inter: ItemBusqueda = {
    tipo: 'interaccion',
    id: 'interacciones',
    titulo: 'Interacciones',
    subtitulo: 'Revisar la medicación actual',
    ruta: '#/interacciones',
    texto: normalizar(
      [
        'interacciones',
        'interaccion',
        'qt',
        'serotoninergico',
        ...farmacosInteraccion().map((f) => f.nombre),
      ].join(' '),
    ),
  }
  return [...calcs, ...dx, ...pats, inter, ...farmacos, ...altas]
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
