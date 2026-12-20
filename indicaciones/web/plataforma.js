// Acceso a disco y diálogos. En la app de Windows (Tauri) usa comandos nativos; en un navegador
// (desarrollo y pruebas) usa localStorage y descargas. Nunca hay llamadas de red.

const T = globalThis.__TAURI__
const CLAVE = 'indicaciones-molina:v1'
export const esEscritorio = Boolean(T)

const invoke = (cmd, args) => T.core.invoke(cmd, args)

export const cargar = () => (T ? invoke('cargar') : Promise.resolve(localStorage.getItem(CLAVE) ?? ''))
export const cargarRespaldo = () =>
  T ? invoke('cargar_respaldo') : Promise.resolve(localStorage.getItem(`${CLAVE}:respaldo`) ?? '')
export const apartarDanado = () => (T ? invoke('apartar_danado') : Promise.resolve(''))

export async function guardar(contenido) {
  if (T) return invoke('guardar', { contenido })
  const previo = localStorage.getItem(CLAVE)
  if (previo) localStorage.setItem(`${CLAVE}:respaldo`, previo)
  localStorage.setItem(CLAVE, contenido)
}

/** Cierra la app de escritorio (tras guardar). En el navegador no hace nada. */
export const salir = () => (T ? invoke('salir') : Promise.resolve())

export const rutaDatos = () => (T ? invoke('ruta_datos') : Promise.resolve('almacenamiento del navegador'))

const FILTROS = [{ name: 'Indicaciones (JSON)', extensions: ['json'] }]

/** Guarda un archivo elegido por el usuario. Devuelve false si cancela. */
export async function exportarArchivo(nombreSugerido, contenido) {
  if (T) {
    const ruta = await T.dialog.save({ defaultPath: nombreSugerido, filters: FILTROS })
    if (!ruta) return false
    await invoke('escribir_archivo', { ruta, contenido })
    return true
  }
  const url = URL.createObjectURL(new Blob([contenido], { type: 'application/json' }))
  const a = Object.assign(document.createElement('a'), { href: url, download: nombreSugerido })
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
  return true
}

/** Lee un archivo elegido por el usuario. Devuelve null si cancela. */
export async function importarArchivo() {
  if (T) {
    const ruta = await T.dialog.open({ multiple: false, directory: false, filters: FILTROS })
    if (!ruta) return null
    return invoke('leer_archivo', { ruta })
  }
  return new Promise((resolve) => {
    const input = Object.assign(document.createElement('input'), {
      type: 'file',
      accept: '.json,application/json',
    })
    input.addEventListener('change', () =>
      input.files?.[0] ? input.files[0].text().then(resolve) : resolve(null),
    )
    input.addEventListener('cancel', () => resolve(null))
    input.click()
  })
}

export async function copiar(texto) {
  try {
    await navigator.clipboard.writeText(texto)
  } catch {
    const t = Object.assign(document.createElement('textarea'), { value: texto })
    document.body.append(t)
    t.select()
    document.execCommand('copy')
    t.remove()
  }
}
