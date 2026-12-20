// Tema claro/oscuro. Script clásico (no módulo) cargado en <head> para aplicar el tema antes de pintar
// la ventana y evitar un destello blanco. Preferencia: 'sistema' (sigue a Windows), 'oscuro' o 'claro'.
;(() => {
  const CLAVE = 'indicaciones-molina:tema'
  const OPCIONES = ['sistema', 'oscuro', 'claro']
  const medio = globalThis.matchMedia?.('(prefers-color-scheme: dark)')

  const leer = () => {
    try {
      const v = localStorage.getItem(CLAVE)
      return OPCIONES.includes(v) ? v : 'sistema'
    } catch {
      return 'sistema'
    }
  }

  let preferencia = leer()

  const resuelto = () => (preferencia === 'sistema' ? (medio?.matches ? 'oscuro' : 'claro') : preferencia)

  function aplicar() {
    document.documentElement.dataset.tema = resuelto()
    // Barra de título de Windows: sigue al tema elegido (null = la del sistema).
    try {
      const ventana = globalThis.__TAURI__?.window?.getCurrentWindow?.()
      ventana
        ?.setTheme(preferencia === 'sistema' ? null : preferencia === 'oscuro' ? 'dark' : 'light')
        .catch(() => {})
    } catch {
      // sin barra nativa (navegador) o sin permiso: el contenido igual cambia de tema
    }
  }

  medio?.addEventListener?.('change', () => preferencia === 'sistema' && aplicar())
  aplicar()

  globalThis.temaMolina = {
    OPCIONES,
    preferencia: () => preferencia,
    elegir(valor) {
      if (!OPCIONES.includes(valor)) return
      preferencia = valor
      try {
        localStorage.setItem(CLAVE, valor)
      } catch {
        // si no se puede guardar, el tema vale solo para esta sesión
      }
      aplicar()
    },
  }
})()
