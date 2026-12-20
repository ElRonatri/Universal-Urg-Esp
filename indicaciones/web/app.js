// Interfaz de "Indicaciones Molina". JavaScript sin dependencias para que sea liviano y rápido.
import * as L from './logica.js'
import * as P from './plataforma.js'

const $ = (id) => document.getElementById(id)
const ui = {
  perfil: $('perfil'),
  buscar: $('buscar'),
  lista: $('lista'),
  cuenta: $('cuenta'),
  vacio: $('vacio'),
  editor: $('editor'),
  titulo: $('titulo'),
  texto: $('texto'),
  estado: $('estado'),
}

let estado // { perfiles, perfilActivo, … }
let perfil // perfil activo
let sel = null // id de la enfermedad seleccionada
let visibles = [] // enfermedades visibles en la lista (tras la búsqueda)
let sucio = false
let temporizador = 0
let cola = Promise.resolve()

const enfermedadSel = () => perfil.enfermedades.find((e) => e.id === sel)
const mensajeDe = (e) => String(e?.message ?? e)
const hora = () => new Date().toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' })
const slug = (s) =>
  L.normalizar(s)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 60) || 'indicaciones'

// ---------- Diálogos ----------

const dlg = $('dialogo')
function dialogo(mensaje, botones, cuerpo = null) {
  $('dialogo-mensaje').textContent = mensaje
  $('dialogo-cuerpo').replaceChildren(...(cuerpo ? [cuerpo] : []))
  const contenedor = $('dialogo-botones')
  contenedor.className = botones.length > 2 ? 'botones columna' : 'botones'
  contenedor.replaceChildren(
    ...botones.map(({ valor, texto, clase }) =>
      Object.assign(document.createElement('button'), {
        value: valor,
        textContent: texto,
        className: clase ?? '',
      }),
    ),
  )
  dlg.returnValue = ''
  dlg.showModal()
  ;(cuerpo?.querySelector('input') ?? contenedor.querySelector('.primario') ?? contenedor.lastChild)?.focus()
  return new Promise((resolve) =>
    dlg.addEventListener('close', () => resolve(dlg.returnValue || null), { once: true }),
  )
}

const aviso = (mensaje) => dialogo(mensaje, [{ valor: 'ok', texto: 'Aceptar', clase: 'primario' }])

const confirmar = async (mensaje, si, peligro = false) =>
  (await dialogo(mensaje, [
    { valor: '', texto: 'Cancelar' },
    { valor: 'si', texto: si, clase: peligro ? 'peligro' : 'primario' },
  ])) === 'si'

const elegir = (mensaje, opciones) => dialogo(mensaje, [...opciones, { valor: '', texto: 'Cancelar' }])

async function pedirTexto(mensaje, inicial = '') {
  const input = Object.assign(document.createElement('input'), {
    type: 'text',
    value: inicial,
    maxLength: L.MAX_NOMBRE,
  })
  input.addEventListener('keydown', (ev) => {
    if (ev.key === 'Enter') {
      ev.preventDefault()
      dlg.close('ok')
    }
  })
  const r = await dialogo(
    mensaje,
    [
      { valor: '', texto: 'Cancelar' },
      { valor: 'ok', texto: 'Aceptar', clase: 'primario' },
    ],
    input,
  )
  return r === 'ok' ? input.value.trim() || null : null
}

async function elegirEnfermedades(lista) {
  const caja = Object.assign(document.createElement('div'), { className: 'checks' })
  const todas = Object.assign(document.createElement('input'), { type: 'checkbox' })
  const etiquetaTodas = document.createElement('label')
  etiquetaTodas.append(todas, ' Todas')
  caja.append(etiquetaTodas)
  const checks = lista.map((e) => {
    const c = Object.assign(document.createElement('input'), {
      type: 'checkbox',
      value: e.id,
      checked: e.id === sel,
    })
    const l = document.createElement('label')
    l.append(c, ` ${e.nombre}`)
    caja.append(l)
    return c
  })
  todas.addEventListener('change', () => checks.forEach((c) => (c.checked = todas.checked)))
  const r = await dialogo(
    'Elija las enfermedades a exportar:',
    [
      { valor: '', texto: 'Cancelar' },
      { valor: 'ok', texto: 'Exportar', clase: 'primario' },
    ],
    caja,
  )
  if (r !== 'ok') return null
  const ids = new Set(checks.filter((c) => c.checked).map((c) => c.value))
  return lista.filter((e) => ids.has(e.id))
}

// ---------- Guardar ----------

function marcar(texto, clase = '') {
  ui.estado.textContent = texto
  ui.estado.className = `estado ${clase}`
}

/** Pasa el texto del editor a los datos (sin escribir a disco). */
function volcarEditor() {
  clearTimeout(temporizador)
  if (!sucio) return
  const e = enfermedadSel()
  if (e) {
    e.texto = ui.texto.value
    e.modificado = Date.now()
  }
  sucio = false
}

/** Escribe todo a disco, en orden (nunca dos escrituras a la vez). */
function persistir() {
  const datos = JSON.stringify(estado)
  marcar('Guardando…', 'pendiente')
  cola = cola
    .then(() => P.guardar(datos))
    .then(
      () => marcar(`Guardado ${hora()}`),
      (e) => marcar(`Error al guardar: ${mensajeDe(e)}`, 'error'),
    )
  return cola
}

function guardarTodo() {
  volcarEditor()
  return persistir()
}

function guardarSiHayCambios() {
  if (sucio) guardarTodo()
}

// ---------- Render ----------

function renderPerfiles() {
  const ordenados = L.ordenarPorNombre([...estado.perfiles])
  ui.perfil.replaceChildren(
    ...ordenados.map((p) =>
      Object.assign(document.createElement('option'), { value: p.id, textContent: p.nombre }),
    ),
  )
  ui.perfil.value = perfil.id
}

function renderLista() {
  const consulta = ui.buscar.value
  const r = L.buscar(perfil.enfermedades, consulta)
  visibles = r.map((x) => x.e)
  const frag = document.createDocumentFragment()
  for (const { e, enTexto } of r) {
    const li = document.createElement('li')
    li.dataset.id = e.id
    li.setAttribute('role', 'option')
    li.setAttribute('aria-selected', String(e.id === sel))
    li.tabIndex = e.id === sel ? 0 : -1
    li.title = e.nombre
    li.textContent = e.nombre
    if (!e.texto.trim()) li.classList.add('sin-texto')
    if (enTexto) li.append(Object.assign(document.createElement('small'), { textContent: 'en el texto' }))
    frag.append(li)
  }
  if (!r.length) {
    const li = Object.assign(document.createElement('li'), {
      className: 'vacia',
      textContent: perfil.enfermedades.length ? 'Sin resultados.' : 'Aún no hay enfermedades: agregue una.',
    })
    frag.append(li)
  }
  ui.lista.replaceChildren(frag)
  const n = perfil.enfermedades.length
  ui.cuenta.textContent = consulta.trim()
    ? `${r.length} de ${n}`
    : `${n} ${n === 1 ? 'enfermedad' : 'enfermedades'}`
}

function renderEditor() {
  const e = enfermedadSel()
  ui.vacio.hidden = Boolean(e)
  ui.editor.hidden = !e
  if (!e) return
  ui.titulo.textContent = e.nombre
  ui.titulo.title = e.nombre
  ui.texto.value = e.texto
  ui.texto.scrollTop = 0
  marcar('')
}

function seleccionar(id, enfocar = null) {
  if (id !== sel) {
    guardarSiHayCambios()
    sel = id
    renderLista()
    renderEditor()
  }
  if (enfocar === 'texto') ui.texto.focus()
  if (enfocar === 'lista') ui.lista.querySelector(`li[data-id="${CSS.escape(id)}"]`)?.focus()
}

function cambiarPerfil(id) {
  guardarSiHayCambios()
  estado.perfilActivo = id
  perfil = estado.perfiles.find((p) => p.id === id)
  L.ordenarPorNombre(perfil.enfermedades)
  sel = null
  ui.buscar.value = ''
  renderPerfiles()
  renderLista()
  renderEditor()
  persistir()
}

// ---------- Perfiles ----------

async function perfilNuevo() {
  const nombre = await pedirTexto('Nombre del nuevo perfil (médico):')
  if (!nombre) return
  if (L.existeNombre(estado.perfiles, nombre)) return aviso(`Ya existe un perfil llamado "${nombre}".`)
  const inicio = await elegir('¿Con qué lista empieza el perfil?', [
    { valor: 'base', texto: 'Lista base de enfermedades (sin indicaciones)', clase: 'primario' },
    { valor: 'vacio', texto: 'Vacío' },
  ])
  if (!inicio) return
  try {
    const p = L.nuevoPerfil(
      nombre,
      inicio === 'base' ? L.ENFERMEDADES_BASE.map((n) => L.nuevaEnfermedad(n)) : [],
    )
    estado.perfiles.push(p)
    cambiarPerfil(p.id)
  } catch (e) {
    aviso(mensajeDe(e))
  }
}

async function perfilRenombrar() {
  const nombre = await pedirTexto('Nuevo nombre del perfil:', perfil.nombre)
  if (!nombre || nombre === perfil.nombre) return
  if (L.existeNombre(estado.perfiles, nombre, perfil.id))
    return aviso(`Ya existe un perfil llamado "${nombre}".`)
  try {
    perfil.nombre = L.limpiarNombre(nombre)
  } catch (e) {
    return aviso(mensajeDe(e))
  }
  renderPerfiles()
  persistir()
}

async function perfilEliminar() {
  if (estado.perfiles.length === 1) return aviso('No se puede eliminar el único perfil. Cree otro primero.')
  const ok = await confirmar(
    `¿Eliminar el perfil "${perfil.nombre}" y todas sus indicaciones (${perfil.enfermedades.length} enfermedades)?\n\nSugerencia: expórtelo antes como respaldo.`,
    'Eliminar perfil',
    true,
  )
  if (!ok) return
  sucio = false
  estado.perfiles = estado.perfiles.filter((p) => p.id !== perfil.id)
  cambiarPerfil(L.ordenarPorNombre([...estado.perfiles])[0].id)
}

// ---------- Enfermedades ----------

async function enfermedadAgregar() {
  const nombre = await pedirTexto('Nombre de la enfermedad:', ui.buscar.value.trim())
  if (!nombre) return
  const existente = perfil.enfermedades.find((e) => L.normalizar(e.nombre) === L.normalizar(nombre))
  if (existente) {
    await aviso(`"${existente.nombre}" ya está en la lista.`)
    ui.buscar.value = ''
    renderLista()
    return seleccionar(existente.id, 'texto')
  }
  let e
  try {
    e = L.nuevaEnfermedad(nombre)
  } catch (err) {
    return aviso(mensajeDe(err))
  }
  guardarSiHayCambios()
  perfil.enfermedades.push(e)
  L.ordenarPorNombre(perfil.enfermedades)
  ui.buscar.value = ''
  seleccionar(e.id, 'texto')
  persistir()
}

async function enfermedadRenombrar() {
  const e = enfermedadSel()
  if (!e) return
  const nombre = await pedirTexto('Nuevo nombre de la enfermedad:', e.nombre)
  if (!nombre || nombre === e.nombre) return
  if (L.existeNombre(perfil.enfermedades, nombre, e.id)) return aviso(`Ya existe "${nombre}" en este perfil.`)
  try {
    e.nombre = L.limpiarNombre(nombre)
  } catch (err) {
    return aviso(mensajeDe(err))
  }
  L.ordenarPorNombre(perfil.enfermedades)
  renderLista()
  renderEditor()
  guardarTodo()
}

async function enfermedadEliminar() {
  const e = enfermedadSel()
  if (!e) return
  if (!(await confirmar(`¿Eliminar "${e.nombre}" y su texto de indicaciones?`, 'Eliminar', true))) return
  sucio = false
  perfil.enfermedades = perfil.enfermedades.filter((x) => x.id !== e.id)
  sel = null
  renderLista()
  renderEditor()
  persistir()
}

// ---------- Importar / exportar ----------

async function importar() {
  let texto
  try {
    texto = await P.importarArchivo()
  } catch (e) {
    return aviso(`No se pudo leer el archivo: ${mensajeDe(e)}`)
  }
  if (texto == null) return
  let r
  try {
    r = L.leerImportacion(texto)
  } catch (e) {
    return aviso(`No se importó nada: ${mensajeDe(e)}`)
  }
  guardarSiHayCambios()
  let lista = r.enfermedades
  if (r.tipo === 'perfiles') {
    const nombres = r.perfiles.map((p) => `• ${p.nombre} (${p.enfermedades.length})`).join('\n')
    const como = await elegir(
      `El archivo trae ${r.perfiles.length} perfil(es):\n${nombres}\n\n¿Cómo importarlo?`,
      [
        { valor: 'nuevo', texto: 'Como perfil(es) nuevo(s)', clase: 'primario' },
        { valor: 'actual', texto: `Agregar sus enfermedades a mi perfil actual (${perfil.nombre})` },
      ],
    )
    if (!como) return
    if (como === 'nuevo') {
      const n = L.importarPerfiles(estado, r.perfiles)
      renderPerfiles()
      await persistir()
      return aviso(`Se importaron ${n} perfil(es). Elíjalo en la lista "Perfil".`)
    }
    lista = r.perfiles.flatMap((p) => p.enfermedades)
  }
  const choques = L.conflictos(perfil, lista)
  let estrategia = 'omitir'
  if (choques.length) {
    const muestra =
      choques.slice(0, 12).join('\n') + (choques.length > 12 ? `\n… y ${choques.length - 12} más` : '')
    estrategia = await elegir(
      `${choques.length} enfermedad(es) ya existen en "${perfil.nombre}":\n${muestra}\n\n¿Qué hago con ellas?`,
      [
        { valor: 'omitir', texto: 'Mantener mis indicaciones (no importarlas)', clase: 'primario' },
        { valor: 'reemplazar', texto: 'Reemplazar mi texto por el importado' },
        { valor: 'duplicar', texto: 'Agregarlas como copia, p. ej. "Asma (2)"' },
      ],
    )
    if (!estrategia) return
  }
  const res = L.importarEnfermedades(perfil, lista, estrategia)
  L.ordenarPorNombre(perfil.enfermedades)
  renderLista()
  renderEditor()
  await persistir()
  aviso(
    `Importación lista.\nAgregadas: ${res.agregadas} · Reemplazadas: ${res.reemplazadas} · Omitidas: ${res.omitidas}`,
  )
}

async function exportar() {
  guardarSiHayCambios()
  const e = enfermedadSel()
  const opciones = [{ valor: 'perfil', texto: `Perfil completo: ${perfil.nombre}`, clase: 'primario' }]
  if (e) opciones.push({ valor: 'actual', texto: `Solo la enfermedad seleccionada: ${e.nombre}` })
  opciones.push(
    { valor: 'varias', texto: 'Elegir enfermedades…' },
    { valor: 'todo', texto: 'Todos los perfiles (respaldo completo)' },
  )
  const que = await elegir('¿Qué desea exportar?', opciones)
  if (!que) return
  let nombre
  let contenido
  if (que === 'perfil') {
    nombre = `perfil-${slug(perfil.nombre)}.json`
    contenido = L.exportarPerfil(perfil)
  } else if (que === 'actual') {
    nombre = `${slug(e.nombre)}.json`
    contenido = L.exportarEnfermedades([e])
  } else if (que === 'varias') {
    const lista = await elegirEnfermedades(perfil.enfermedades)
    if (!lista) return
    if (!lista.length) return aviso('No eligió ninguna enfermedad.')
    nombre = `enfermedades-${slug(perfil.nombre)}.json`
    contenido = L.exportarEnfermedades(lista)
  } else {
    nombre = `respaldo-indicaciones-${new Date().toISOString().slice(0, 10)}.json`
    contenido = L.exportarTodo(estado)
  }
  try {
    if (await P.exportarArchivo(nombre, contenido)) marcar(`Exportado ${hora()}`)
  } catch (err) {
    aviso(`No se pudo exportar: ${mensajeDe(err)}`)
  }
}

// ---------- Carga inicial ----------

async function leerDatos() {
  const leer = async (fn) => {
    const t = await fn()
    return t ? L.validarEstado(JSON.parse(t)) : null
  }
  let falla = null
  try {
    const e = await leer(P.cargar)
    if (e) return e
  } catch (err) {
    falla = err
  }
  let respaldo = null
  try {
    respaldo = await leer(P.cargarRespaldo)
  } catch {
    // el respaldo tampoco sirve
  }
  let apartado = ''
  if (falla) apartado = await P.apartarDanado().catch(() => '')
  const e = respaldo ?? L.estadoInicial()
  await P.guardar(JSON.stringify(e))
  if (falla)
    await aviso(
      `No se pudo leer el archivo de datos (${mensajeDe(falla)}).\n` +
        (respaldo ? 'Se recuperó la última copia de respaldo.' : 'Se empezó con datos nuevos.') +
        (apartado ? `\nEl archivo dañado se guardó aparte en:\n${apartado}` : ''),
    )
  return e
}

function teclas(ev) {
  const mod = ev.ctrlKey || ev.metaKey
  if (mod && ev.key.toLowerCase() === 's') {
    ev.preventDefault()
    if (enfermedadSel()) guardarTodo()
  } else if (mod && ev.key.toLowerCase() === 'f') {
    ev.preventDefault()
    ui.buscar.focus()
    ui.buscar.select()
  }
}

function moverEnLista(delta) {
  if (!visibles.length) return
  const i = visibles.findIndex((e) => e.id === sel)
  const j = i < 0 ? 0 : Math.min(visibles.length - 1, Math.max(0, i + delta))
  seleccionar(visibles[j].id, 'lista')
}

async function iniciar() {
  estado = await leerDatos()
  perfil = estado.perfiles.find((p) => p.id === estado.perfilActivo)
  L.ordenarPorNombre(perfil.enfermedades)
  renderPerfiles()
  renderLista()
  renderEditor()

  ui.perfil.addEventListener('change', () => cambiarPerfil(ui.perfil.value))
  $('perfil-nuevo').addEventListener('click', perfilNuevo)
  $('perfil-renombrar').addEventListener('click', perfilRenombrar)
  $('perfil-eliminar').addEventListener('click', perfilEliminar)
  $('importar').addEventListener('click', importar)
  $('exportar').addEventListener('click', exportar)
  $('agregar').addEventListener('click', enfermedadAgregar)
  $('enf-renombrar').addEventListener('click', enfermedadRenombrar)
  $('enf-eliminar').addEventListener('click', enfermedadEliminar)
  $('guardar').addEventListener('click', guardarTodo)
  const botonTema = $('tema')
  const NOMBRE_TEMA = { sistema: 'Sistema', oscuro: 'Oscuro', claro: 'Claro' }
  const rotularTema = () =>
    (botonTema.textContent = `Tema: ${NOMBRE_TEMA[globalThis.temaMolina.preferencia()]}`)
  rotularTema()
  botonTema.addEventListener('click', () => {
    const { OPCIONES, preferencia, elegir } = globalThis.temaMolina
    elegir(OPCIONES[(OPCIONES.indexOf(preferencia()) + 1) % OPCIONES.length])
    rotularTema()
  })
  $('copiar').addEventListener('click', async () => {
    await P.copiar(ui.texto.value)
    marcar('Copiado al portapapeles')
  })

  ui.buscar.addEventListener('input', renderLista)
  ui.buscar.addEventListener('keydown', (ev) => {
    if (ev.key === 'ArrowDown' && visibles.length) {
      ev.preventDefault()
      seleccionar(visibles[0].id, 'lista')
    } else if (ev.key === 'Enter' && visibles.length) {
      ev.preventDefault()
      seleccionar(visibles[0].id, 'texto')
    } else if (ev.key === 'Escape') {
      ui.buscar.value = ''
      renderLista()
    }
  })
  ui.lista.addEventListener('click', (ev) => {
    const li = ev.target.closest('li[data-id]')
    if (li) seleccionar(li.dataset.id)
  })
  ui.lista.addEventListener('keydown', (ev) => {
    if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') {
      ev.preventDefault()
      moverEnLista(ev.key === 'ArrowDown' ? 1 : -1)
    } else if (ev.key === 'Enter' && sel) {
      ev.preventDefault()
      ui.texto.focus()
    }
  })
  ui.texto.addEventListener('input', () => {
    sucio = true
    marcar('Sin guardar', 'pendiente')
    clearTimeout(temporizador)
    temporizador = setTimeout(guardarTodo, 800)
  })
  ui.texto.addEventListener('blur', guardarSiHayCambios)
  document.addEventListener('keydown', teclas)
  document.addEventListener('visibilitychange', guardarSiHayCambios)
  window.addEventListener('pagehide', guardarSiHayCambios)
  // La app de escritorio llama a esto al cerrar la ventana: guarda lo pendiente y recién entonces sale.
  globalThis.__antesDeCerrar = async () => {
    try {
      guardarSiHayCambios()
      await cola
    } finally {
      await P.salir()
    }
  }

  P.rutaDatos().then((r) => ($('ruta').textContent = `Datos: ${r}`))
  ui.buscar.focus()
}

iniciar().catch((e) => aviso(`Error al iniciar: ${mensajeDe(e)}`))
