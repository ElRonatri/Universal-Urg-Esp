// App de escritorio (Windows) de Urgencias Molina.
// Sirve la build local (dist-escritorio) por el protocolo app:// y bloquea toda conexión de red:
// ningún dato sale del equipo. Los datos locales (favoritos, contexto) quedan en el perfil del usuario.
const { app, BrowserWindow, Menu, protocol, session, shell } = require('electron')
const fs = require('node:fs/promises')
const path = require('node:path')

const ESQUEMA = 'app'
const HOST = 'urgencias'
const RAIZ = path.join(__dirname, '..', 'dist-escritorio')
const TIPOS = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.webmanifest': 'application/manifest+json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
}

// Sin actualizaciones de componentes ni otras conexiones en segundo plano de Chromium.
app.commandLine.appendSwitch('disable-component-update')
app.commandLine.appendSwitch('disable-background-networking')

protocol.registerSchemesAsPrivileged([
  { scheme: ESQUEMA, privileges: { standard: true, secure: true, supportFetchAPI: true } },
])

// Una sola instancia: si se abre de nuevo, se enfoca la ventana existente.
if (!app.requestSingleInstanceLock()) app.quit()

function rutaSegura(url) {
  const { pathname } = new URL(url)
  const relativa = decodeURIComponent(pathname).replace(/^\/+/, '') || 'index.html'
  const destino = path.normalize(path.join(RAIZ, relativa))
  return destino.startsWith(RAIZ) ? destino : null
}

function crearVentana() {
  const ventana = new BrowserWindow({
    width: 1200,
    height: 850,
    minWidth: 360,
    backgroundColor: '#0f1419',
    title: 'Urgencias Molina',
    icon: path.join(RAIZ, 'icons', 'icono-512.png'),
    autoHideMenuBar: true,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: false,
    },
  })
  // Los enlaces externos (p. ej., fuentes citadas) se abren en el navegador del sistema.
  ventana.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//.test(url)) shell.openExternal(url)
    return { action: 'deny' }
  })
  ventana.webContents.on('will-navigate', (e, url) => {
    if (!url.startsWith(`${ESQUEMA}://${HOST}/`)) {
      e.preventDefault()
      if (/^https?:\/\//.test(url)) shell.openExternal(url)
    }
  })
  ventana.loadURL(`${ESQUEMA}://${HOST}/index.html`)
}

app.whenReady().then(() => {
  protocol.handle(ESQUEMA, async (req) => {
    const archivo = rutaSegura(req.url)
    if (!archivo) return new Response('No encontrado', { status: 404 })
    try {
      const datos = await fs.readFile(archivo)
      const tipo = TIPOS[path.extname(archivo).toLowerCase()] ?? 'application/octet-stream'
      return new Response(datos, { headers: { 'content-type': tipo } })
    } catch {
      return new Response('No encontrado', { status: 404 })
    }
  })
  // Sin red: se cancela cualquier petición que no sea app:// (ni analítica ni llamadas externas).
  session.defaultSession.webRequest.onBeforeRequest((detalles, cb) => {
    cb({ cancel: !detalles.url.startsWith(`${ESQUEMA}://`) && !detalles.url.startsWith('devtools://') })
  })
  session.defaultSession.setPermissionRequestHandler((_wc, _permiso, cb) => cb(false))

  Menu.setApplicationMenu(
    Menu.buildFromTemplate([
      {
        label: 'Ver',
        submenu: [
          { role: 'reload', label: 'Recargar' },
          { role: 'resetZoom', label: 'Tamaño normal' },
          { role: 'zoomIn', label: 'Acercar' },
          { role: 'zoomOut', label: 'Alejar' },
          { role: 'togglefullscreen', label: 'Pantalla completa' },
        ],
      },
      { label: 'Salir', role: 'quit' },
    ]),
  )
  crearVentana()
})

app.on('second-instance', () => {
  const [v] = BrowserWindow.getAllWindows()
  if (v) {
    if (v.isMinimized()) v.restore()
    v.focus()
  }
})

app.on('window-all-closed', () => app.quit())
