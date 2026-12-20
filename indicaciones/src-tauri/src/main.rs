// Indicaciones Molina: ventana única con WebView2 y unos pocos comandos de disco.
// Sin red, sin telemetría. Los datos viven en un solo archivo JSON.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use std::fs;
use std::io::Write;
use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicBool, Ordering};
use std::time::{Duration, SystemTime, UNIX_EPOCH};

use tauri::{AppHandle, Manager};

const ARCHIVO: &str = "indicaciones.json";
const RESPALDO: &str = "indicaciones.bak.json";
/// Límite para importar/guardar: muy por sobre lo que ocupa texto real, evita cargar archivos ajenos.
const MAX_BYTES: u64 = 50 * 1024 * 1024;
/// Al cerrar la ventana se le pide a la interfaz que guarde; si no responde en este plazo, se cierra igual.
const PLAZO_CIERRE: Duration = Duration::from_secs(3);

static CERRANDO: AtomicBool = AtomicBool::new(false);
static SALIR: AtomicBool = AtomicBool::new(false);

/// Modo portátil: si junto al .exe hay una carpeta `datos`, se usa esa; si no, la carpeta de datos del usuario.
fn carpeta_datos(app: &AppHandle) -> Result<PathBuf, String> {
    if let Some(portatil) = std::env::current_exe()
        .ok()
        .and_then(|exe| exe.parent().map(|p| p.join("datos")))
        .filter(|p| p.is_dir())
    {
        return Ok(portatil);
    }
    let dir = app.path().app_data_dir().map_err(|e| e.to_string())?;
    fs::create_dir_all(&dir).map_err(|e| format!("No se pudo crear {}: {e}", dir.display()))?;
    Ok(dir)
}

fn leer_si_existe(ruta: &Path) -> Result<String, String> {
    match fs::read_to_string(ruta) {
        Ok(s) => Ok(s),
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => Ok(String::new()),
        Err(e) => Err(format!("No se pudo leer {}: {e}", ruta.display())),
    }
}

fn es_json(ruta: &Path) -> bool {
    ruta.extension()
        .map(|e| e.eq_ignore_ascii_case("json"))
        .unwrap_or(false)
}

#[tauri::command]
fn cargar(app: AppHandle) -> Result<String, String> {
    leer_si_existe(&carpeta_datos(&app)?.join(ARCHIVO))
}

#[tauri::command]
fn cargar_respaldo(app: AppHandle) -> Result<String, String> {
    leer_si_existe(&carpeta_datos(&app)?.join(RESPALDO))
}

/// Mueve el archivo principal dañado a un nombre con fecha, para no perderlo al guardar encima.
fn apartar_en(dir: &Path) -> Result<String, String> {
    let origen = dir.join(ARCHIVO);
    if !origen.exists() {
        return Ok(String::new());
    }
    let marca = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_millis())
        .unwrap_or(0);
    let destino = dir.join(format!("indicaciones.danado-{marca}.json"));
    fs::rename(&origen, &destino)
        .map_err(|e| format!("No se pudo apartar el archivo dañado: {e}"))?;
    Ok(destino.display().to_string())
}

/// Escritura atómica: archivo temporal + sync, copia del anterior como respaldo y rename.
fn guardar_en(dir: &Path, contenido: &str) -> Result<(), String> {
    if contenido.len() as u64 > MAX_BYTES {
        return Err("Los datos superan el tamaño máximo".into());
    }
    let destino = dir.join(ARCHIVO);
    let temporal = dir.join("indicaciones.tmp");
    {
        let mut f = fs::File::create(&temporal).map_err(|e| format!("No se pudo guardar: {e}"))?;
        f.write_all(contenido.as_bytes())
            .map_err(|e| format!("No se pudo guardar: {e}"))?;
        f.sync_all()
            .map_err(|e| format!("No se pudo guardar: {e}"))?;
    }
    if destino.exists() {
        // Si falla la copia de respaldo se sigue: lo importante es no perder lo que se está guardando.
        let _ = fs::copy(&destino, dir.join(RESPALDO));
    }
    fs::rename(&temporal, &destino).map_err(|e| format!("No se pudo guardar: {e}"))
}

#[tauri::command]
fn apartar_danado(app: AppHandle) -> Result<String, String> {
    apartar_en(&carpeta_datos(&app)?)
}

#[tauri::command]
fn guardar(app: AppHandle, contenido: String) -> Result<(), String> {
    guardar_en(&carpeta_datos(&app)?, &contenido)
}

#[tauri::command]
fn ruta_datos(app: AppHandle) -> Result<String, String> {
    Ok(carpeta_datos(&app)?.join(ARCHIVO).display().to_string())
}

/// Solo archivos .json elegidos por el usuario en el diálogo de importar.
#[tauri::command]
fn leer_archivo(ruta: String) -> Result<String, String> {
    let ruta = PathBuf::from(ruta);
    if !es_json(&ruta) {
        return Err("Solo se pueden importar archivos .json".into());
    }
    let largo = fs::metadata(&ruta)
        .map_err(|e| format!("No se pudo leer el archivo: {e}"))?
        .len();
    if largo > MAX_BYTES {
        return Err(
            "El archivo es demasiado grande para ser una exportación de indicaciones".into(),
        );
    }
    fs::read_to_string(&ruta)
        .map_err(|e| format!("No se pudo leer el archivo (¿está en UTF-8?): {e}"))
}

/// Solo archivos .json elegidos por el usuario en el diálogo de exportar.
#[tauri::command]
fn escribir_archivo(ruta: String, contenido: String) -> Result<(), String> {
    let ruta = PathBuf::from(ruta);
    if !es_json(&ruta) {
        return Err("El archivo exportado debe terminar en .json".into());
    }
    fs::write(&ruta, contenido).map_err(|e| format!("No se pudo escribir el archivo: {e}"))
}

/// La interfaz lo llama cuando terminó de guardar al cerrar.
#[tauri::command]
fn salir(app: AppHandle) {
    SALIR.store(true, Ordering::SeqCst);
    app.exit(0);
}

fn main() {
    tauri::Builder::default()
        // Una sola ventana: si ya está abierta, se trae al frente en vez de abrir otra copia.
        .plugin(tauri_plugin_single_instance::init(|app, _args, _cwd| {
            if let Some(w) = app.get_webview_window("main") {
                let _ = w.unminimize();
                let _ = w.set_focus();
            }
        }))
        .plugin(tauri_plugin_dialog::init())
        // Cerrar la ventana no corta un guardado pendiente: primero guarda la interfaz y luego sale.
        .on_window_event(|window, event| {
            if let tauri::WindowEvent::CloseRequested { api, .. } = event {
                if SALIR.load(Ordering::SeqCst) {
                    return;
                }
                api.prevent_close();
                if CERRANDO.swap(true, Ordering::SeqCst) {
                    return;
                }
                let app = window.app_handle().clone();
                let pedido = app.get_webview_window(window.label()).map(|w| {
                    w.eval("globalThis.__antesDeCerrar ? globalThis.__antesDeCerrar() : window.__TAURI__.core.invoke('salir')")
                });
                if !matches!(pedido, Some(Ok(()))) {
                    SALIR.store(true, Ordering::SeqCst);
                    app.exit(0);
                    return;
                }
                std::thread::spawn(move || {
                    std::thread::sleep(PLAZO_CIERRE);
                    SALIR.store(true, Ordering::SeqCst);
                    app.exit(0);
                });
            }
        })
        .invoke_handler(tauri::generate_handler![
            cargar,
            cargar_respaldo,
            apartar_danado,
            guardar,
            ruta_datos,
            leer_archivo,
            escribir_archivo,
            salir
        ])
        .run(tauri::generate_context!())
        .expect("no se pudo iniciar Indicaciones Molina");
}

#[cfg(test)]
mod tests {
    use super::*;

    fn carpeta(nombre: &str) -> PathBuf {
        let d =
            std::env::temp_dir().join(format!("indicaciones-test-{nombre}-{}", std::process::id()));
        let _ = fs::remove_dir_all(&d);
        fs::create_dir_all(&d).unwrap();
        d
    }

    #[test]
    fn guardar_crea_y_respalda_el_anterior() {
        let d = carpeta("guardar");
        assert_eq!(leer_si_existe(&d.join(ARCHIVO)).unwrap(), "");
        guardar_en(&d, "uno").unwrap();
        assert_eq!(fs::read_to_string(d.join(ARCHIVO)).unwrap(), "uno");
        assert!(!d.join(RESPALDO).exists());
        guardar_en(&d, "dos").unwrap();
        assert_eq!(fs::read_to_string(d.join(ARCHIVO)).unwrap(), "dos");
        assert_eq!(fs::read_to_string(d.join(RESPALDO)).unwrap(), "uno");
        assert!(!d.join("indicaciones.tmp").exists());
    }

    #[test]
    fn apartar_mueve_el_archivo_danado() {
        let d = carpeta("apartar");
        assert_eq!(apartar_en(&d).unwrap(), "");
        fs::write(d.join(ARCHIVO), "{roto").unwrap();
        let destino = apartar_en(&d).unwrap();
        assert!(!d.join(ARCHIVO).exists());
        assert_eq!(fs::read_to_string(destino).unwrap(), "{roto");
    }

    #[test]
    fn importar_y_exportar_solo_json() {
        let d = carpeta("json");
        let txt = d.join("a.txt").display().to_string();
        assert!(escribir_archivo(txt.clone(), "x".into()).is_err());
        fs::write(&txt, "x").unwrap();
        assert!(leer_archivo(txt).is_err());
        let json = d.join("a.JSON").display().to_string();
        escribir_archivo(json.clone(), "{}".into()).unwrap();
        assert_eq!(leer_archivo(json).unwrap(), "{}");
    }
}
