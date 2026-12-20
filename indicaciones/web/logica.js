// Lógica pura de "Indicaciones Molina": perfiles de médico, enfermedades con su texto de
// indicaciones, búsqueda e importación/exportación. Sin DOM ni red (se prueba con Vitest).

export const FORMATO = 'indicaciones-molina'
export const VERSION = 1
export const MAX_NOMBRE = 200
export const MAX_TEXTO = 200_000
export const MAX_ITEMS = 10_000

/** Nombres de partida (solo nombres, sin indicaciones): el médico los edita, borra o completa. */
export const ENFERMEDADES_BASE = [
  'Cefalea tensional',
  'Celulitis',
  'Cólico renal',
  'Conjuntivitis',
  'Contusión',
  'Crisis asmática',
  'Crisis hipertensiva',
  'Diarrea aguda',
  'Dispepsia',
  'Dolor abdominal inespecífico',
  'Esguince de tobillo',
  'Exacerbación de EPOC',
  'Faringoamigdalitis',
  'Gastroenteritis aguda',
  'Herida',
  'Infección urinaria baja',
  'Lumbago agudo',
  'Migraña',
  'Neumonía adquirida en la comunidad',
  'Otitis media aguda',
  'Pielonefritis aguda',
  'Quemadura',
  'Rinofaringitis',
  'Sinusitis aguda',
  'Urticaria',
  'Vértigo periférico',
]

let contador = 0
export function nuevoId() {
  contador = (contador + 1) % 1e6
  return `${Date.now().toString(36)}${contador.toString(36)}${Math.random().toString(36).slice(2, 6)}`
}

/** Minúsculas y sin tildes, para buscar y comparar nombres. */
export function normalizar(s) {
  return String(s)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim()
}

const comparador = new Intl.Collator('es', { sensitivity: 'base', numeric: true })
export const ordenarPorNombre = (lista) => lista.sort((a, b) => comparador.compare(a.nombre, b.nombre))

export function nuevaEnfermedad(nombre, texto = '') {
  return { id: nuevoId(), nombre: limpiarNombre(nombre), texto: String(texto), modificado: Date.now() }
}

export function nuevoPerfil(nombre, enfermedades = []) {
  return { id: nuevoId(), nombre: limpiarNombre(nombre), enfermedades }
}

export function estadoInicial() {
  const perfil = nuevoPerfil(
    'Mi perfil',
    ENFERMEDADES_BASE.map((n) => nuevaEnfermedad(n)),
  )
  return { formato: FORMATO, version: VERSION, perfilActivo: perfil.id, perfiles: [perfil] }
}

export function limpiarNombre(nombre) {
  const n = String(nombre ?? '')
    .replace(/\s+/g, ' ')
    .trim()
  if (!n) throw new Error('El nombre no puede estar vacío.')
  if (n.length > MAX_NOMBRE) throw new Error(`El nombre supera ${MAX_NOMBRE} caracteres.`)
  return n
}

export const existeNombre = (lista, nombre, exceptoId) =>
  lista.some((x) => x.id !== exceptoId && normalizar(x.nombre) === normalizar(nombre))

/** Nombre libre: agrega " (2)", " (3)"… si ya existe. */
export function nombreLibre(lista, nombre) {
  if (!existeNombre(lista, nombre)) return nombre
  for (let i = 2; ; i++) {
    const n = `${nombre} (${i})`
    if (!existeNombre(lista, n)) return n
  }
}

/**
 * Filtra enfermedades: cada palabra de la consulta debe aparecer en el nombre o en el texto.
 * Primero las que coinciden por nombre (las que empiezan con la consulta antes), luego por texto.
 */
export function buscar(enfermedades, consulta) {
  const palabras = normalizar(consulta).split(' ').filter(Boolean)
  if (!palabras.length) return enfermedades.map((e) => ({ e, enTexto: false }))
  const q = palabras.join(' ')
  const resultado = []
  for (const e of enfermedades) {
    const nombre = normalizar(e.nombre)
    if (palabras.every((p) => nombre.includes(p))) {
      resultado.push({ e, enTexto: false, rango: nombre.startsWith(q) ? 0 : 1 })
    } else if (e.texto) {
      const texto = normalizar(e.texto)
      if (palabras.every((p) => nombre.includes(p) || texto.includes(p)))
        resultado.push({ e, enTexto: true, rango: 2 })
    }
  }
  return resultado.sort((a, b) => a.rango - b.rango || comparador.compare(a.e.nombre, b.e.nombre))
}

// ---------- Validación ----------

function validarEnfermedad(x, i) {
  if (!x || typeof x !== 'object') throw new Error(`Enfermedad ${i + 1}: formato inválido.`)
  const nombre = limpiarNombre(x.nombre)
  const texto = x.texto == null ? '' : x.texto
  if (typeof texto !== 'string') throw new Error(`"${nombre}": el texto debe ser texto.`)
  if (texto.length > MAX_TEXTO) throw new Error(`"${nombre}": el texto supera ${MAX_TEXTO} caracteres.`)
  return {
    id: typeof x.id === 'string' && x.id ? x.id : nuevoId(),
    nombre,
    texto,
    modificado: Number.isFinite(x.modificado) ? x.modificado : Date.now(),
  }
}

function validarLista(lista, etiqueta) {
  if (!Array.isArray(lista)) throw new Error(`${etiqueta}: se esperaba una lista.`)
  if (lista.length > MAX_ITEMS) throw new Error(`${etiqueta}: más de ${MAX_ITEMS} elementos.`)
  return lista
}

function validarPerfil(p, i) {
  if (!p || typeof p !== 'object') throw new Error(`Perfil ${i + 1}: formato inválido.`)
  const nombre = limpiarNombre(p.nombre)
  const enfermedades = validarLista(p.enfermedades, `Perfil "${nombre}"`).map(validarEnfermedad)
  return { id: typeof p.id === 'string' && p.id ? p.id : nuevoId(), nombre, enfermedades }
}

/** Valida el archivo de datos guardado; lanza un Error con mensaje en español si no sirve. */
export function validarEstado(obj) {
  if (!obj || obj.formato !== FORMATO) throw new Error('El archivo no es de Indicaciones Molina.')
  if (obj.version !== VERSION) throw new Error(`Versión de datos no soportada (${obj.version}).`)
  const perfiles = validarLista(obj.perfiles, 'Perfiles').map(validarPerfil)
  if (!perfiles.length) throw new Error('No hay perfiles.')
  const activo = perfiles.some((p) => p.id === obj.perfilActivo) ? obj.perfilActivo : perfiles[0].id
  return { formato: FORMATO, version: VERSION, perfilActivo: activo, perfiles }
}

// ---------- Exportar ----------

const soloDatos = (e) => ({ nombre: e.nombre, texto: e.texto })

const cabecera = (tipo) => ({ formato: FORMATO, version: VERSION, tipo, exportado: new Date().toISOString() })

export const exportarPerfil = (perfil) =>
  JSON.stringify(
    {
      ...cabecera('perfil'),
      perfil: { nombre: perfil.nombre, enfermedades: perfil.enfermedades.map(soloDatos) },
    },
    null,
    2,
  )

export const exportarEnfermedades = (lista) =>
  JSON.stringify({ ...cabecera('enfermedades'), enfermedades: lista.map(soloDatos) }, null, 2)

export const exportarTodo = (estado) =>
  JSON.stringify(
    {
      ...cabecera('todo'),
      perfiles: estado.perfiles.map((p) => ({
        nombre: p.nombre,
        enfermedades: p.enfermedades.map(soloDatos),
      })),
    },
    null,
    2,
  )

// ---------- Importar ----------

/**
 * Lee un archivo exportado. Devuelve { tipo: 'perfiles', perfiles } o { tipo: 'enfermedades', enfermedades }.
 * Valida todo antes de devolver: si algo falla, no se importa nada.
 */
export function leerImportacion(texto) {
  let obj
  try {
    obj = JSON.parse(texto)
  } catch {
    throw new Error('El archivo no es un JSON válido.')
  }
  if (!obj || obj.formato !== FORMATO) throw new Error('El archivo no es de Indicaciones Molina.')
  if (obj.version !== VERSION) throw new Error(`Versión de archivo no soportada (${obj.version}).`)
  const sinIds = (p) => ({
    ...p,
    id: nuevoId(),
    enfermedades: p.enfermedades.map((e) => ({ ...e, id: nuevoId() })),
  })
  if (obj.tipo === 'perfil') return { tipo: 'perfiles', perfiles: [sinIds(validarPerfil(obj.perfil, 0))] }
  if (obj.tipo === 'todo')
    return {
      tipo: 'perfiles',
      perfiles: validarLista(obj.perfiles, 'Perfiles').map(validarPerfil).map(sinIds),
    }
  if (obj.tipo === 'enfermedades')
    return {
      tipo: 'enfermedades',
      enfermedades: validarLista(obj.enfermedades, 'Enfermedades')
        .map(validarEnfermedad)
        .map((e) => ({ ...e, id: nuevoId() })),
    }
  throw new Error('Tipo de archivo desconocido.')
}

/** Nombres de la lista importada que ya existen en el perfil. */
export const conflictos = (perfil, lista) =>
  lista.filter((e) => existeNombre(perfil.enfermedades, e.nombre)).map((e) => e.nombre)

/**
 * Agrega enfermedades a un perfil. Si el nombre ya existe:
 * 'reemplazar' cambia el texto, 'omitir' la deja como estaba y 'duplicar' agrega una copia con "(2)".
 */
export function importarEnfermedades(perfil, lista, estrategia) {
  const r = { agregadas: 0, reemplazadas: 0, omitidas: 0 }
  for (const e of lista) {
    const existente = perfil.enfermedades.find((x) => normalizar(x.nombre) === normalizar(e.nombre))
    if (!existente) {
      perfil.enfermedades.push({ ...e, id: nuevoId(), modificado: Date.now() })
      r.agregadas++
    } else if (estrategia === 'reemplazar') {
      existente.texto = e.texto
      existente.modificado = Date.now()
      r.reemplazadas++
    } else if (estrategia === 'duplicar') {
      perfil.enfermedades.push({
        ...e,
        id: nuevoId(),
        nombre: nombreLibre(perfil.enfermedades, e.nombre),
        modificado: Date.now(),
      })
      r.agregadas++
    } else {
      r.omitidas++
    }
  }
  return r
}

/** Agrega perfiles importados; si el nombre existe, se agrega como "Nombre (2)". */
export function importarPerfiles(estado, perfiles) {
  for (const p of perfiles) estado.perfiles.push({ ...p, nombre: nombreLibre(estado.perfiles, p.nombre) })
  return perfiles.length
}
