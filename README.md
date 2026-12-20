# Urgencias Molina — apoyo clínico

Aplicación web instalable (PWA) y **100 % offline** de apoyo clínico para el Servicio de Urgencias del Hospital de Molina (Servicio de Salud Maule): adultos, pediatría y gineco-obstetricia.

> ⚠ **Herramienta de apoyo: no reemplaza el criterio clínico. Verifique siempre las dosis.**
> Todo dato marcado **"No revisado"** está pendiente de validación por un médico.

## Fase 1: scores, dosis y contexto

- **Contexto del paciente** (edad, peso, sexo, embarazo, lactancia, alergias, creatinina) en la barra superior. Peso estimado por edad (APLS) marcado como **ESTIMADO**. Se guarda solo en este navegador y se borra con **Nuevo**. No tiene campos para datos identificables.
- **15 calculadoras** con su fuente y "Copiar para ficha": Glasgow (adulto y pediátrico), HEART, Wells TEP, PERC, CURB-65, qSOFA, NEWS2, Alvarado, PECARN TEC, Tal modificado, Westley, Holliday-Segar, Cockcroft-Gault y CKD-EPI 2021.
- **Fármacos pediátricos** de [PedMed](https://github.com/ElRonatri/PedMed): dosis por peso y edad, mL de la suspensión cuando PedMed tiene la presentación, topes en rojo y seguridad por edad.
- **Búsqueda global**, favoritos y recientes.

## Fase 2: alta e indicaciones

- **Plantillas** por categoría (adulto, pediatría, gineco) que se crean, editan, duplican y eliminan dentro de la app. Se guardan solo en este navegador.
- Variables que se rellenan con el paciente: `{peso}`, `{edad}`, `{fecha}`, `{dosis:paracetamol}` (cualquier id de PedMed).
- **Generar alta:** elegir una o más plantillas → texto editable → **Copiar alta** para pegar en la ficha.
- 12 plantillas de **ejemplo** (revisar antes de usar) y **exportar/importar JSON** para respaldar o compartir con colegas.

## Fase 3: fármacos por patología

- **10 patologías** (OMA, faringoamigdalitis estreptocócica, ITU, NAC, crisis asmática, crup, anafilaxia, GEA, fiebre/dolor, cólico renal) con primera línea, alternativas y opciones para alergia, cada una con fuente y año.
- **Pediatría:** dosis por peso calculada con PedMed, mL de presentaciones habituales en Chile con **redondeo práctico**, tope (y su origen) y aviso en rojo cuando el tope recorta la dosis.
- **Adultos:** dosis estándar con **ajuste renal** (Cockcroft-Gault con la creatinina ingresada).
- **Alertas** de alergia por grupos (p. ej. PNC → betalactámicos), embarazo y lactancia. Si falta el dato, lo dice: no lo inventa.
- **Agregar al alta:** envía el fármaco con su dosis calculada a la hoja de alta.

## Fase 4: interacciones

- **Medicación actual** del paciente (se borra con **Nuevo**) y revisión de interacciones: severidad, efecto, mecanismo, conducta y fuente con año.
- **Base curada e incompleta** (17 interacciones y 3 reglas de efecto aditivo: QT, serotoninérgico y depresión del SNC): la ausencia de alerta no significa ausencia de interacción.
- Cada fármaco de "Fármacos por patología" se cruza con la medicación actual, y la alerta llega a la línea del alta.

## Fase 5: apoyo diagnóstico

- **9 motivos de consulta** (dolor torácico, dolor abdominal, cefalea, fiebre en el lactante, disnea, síncope, sangrado del primer trimestre, TEC, convulsión).
- Por motivo: **signos de alarma** marcables y copiables a la ficha, **diferenciales ordenados por gravedad**, **exámenes sugeridos** y enlaces a los **scores** y a los fármacos por patología. Cada ítem cita su fuente; los que no tienen fuente aparecen como "TODO fuente".
- Filtra por la edad del paciente (adulto/pediátrico) y avisa si el motivo no corresponde. Sin IA generativa.

## Fase 6: calculadoras restantes

- **48 calculadoras** en total. Nuevas: Wells TVP, Geneva revisado, TIMI, CHA₂DS₂-VASc, HAS-BLED, ABCD², NIHSS, regla canadiense de TC y de columna cervical, NEXUS, Ottawa tobillo/pie y rodilla, Glasgow-Blatchford, BISAP, Child-Pugh, MELD/MELD-Na, SOFA, CIWA-Ar, Gorelick, PAS, edad gestacional por FUR y por ecografía, Bishop, índice de shock obstétrico, anion gap, osmolaridad, sodio corregido, déficit de agua libre, calcio corregido, superficie corporal, Parkland, regla de los 9 y goteo.
- Búsqueda por texto en la lista de calculadoras y campos de fecha para las calculadoras obstétricas.
- Pendientes sin fuente verificada: Rochester, Step-by-Step, Lund-Browder, conversión de opioides y Ranson.

## Lote adicional (inspirado en la lista de MDCalc)

- **76 calculadoras** en total. MDCalc solo se usó como lista de nombres: sus términos prohíben copiar o traducir su contenido. Cada score se implementó desde su publicación original, con texto propio en español.
- Nuevas: regla de Ottawa para HSA, ICH score, Hunt y Hess, WFNS, 4AT, RASS, regla de síncope de San Francisco, Canadian Syncope Risk Score, sPESI, YEARS, CRB-65, Centor/McIsaac, LRINEC, AIMS65, Maddrey, ABC (transfusión masiva), SIRS, QTc (Bazett, Fridericia y Framingham), gradiente A-a, Winter, FENa/FEUrea, peso predicho ARDSNet, Rumack-Matthew, PECARN lactante febril, PECARN trauma abdominal, Kocher, PRAM y criterios de Kawasaki.
- Con `[TODO]`: riesgo por categoría del Canadian Syncope Risk Score, mortalidad intermedia de AIMS65 y peso ajustado. Se dejaron fuera los instrumentos con derechos de autor (MMSE, CAM).

## Lote de urgencia, policlínico y hospitalización

- **92 calculadoras** en total. Urgencia: criterios de Light, IMC, equivalencia de corticoides, Bacterial Meningitis Score, gravedad de colangitis (Tokio 2018), factor R, CKiD U25, CAGE, PAINAD y RCRI. Policlínico y hospitalización: MDRD, FIB-4, APRI, Padua, Glasgow Prognostic Score y BODE.
- No incluidas por no poder verificar sus coeficientes en la fuente original: SCAP, ASCVD (Pooled Cohort Equations), Framingham 2008, Gupta MICA y ACEF II. Tampoco ISS (requiere AIS, con derechos de autor), Braden y MIDAS (licencia por revisar) ni biopsia de ganglio centinela en melanoma.

## App de Windows (.exe)

- Hecha con Electron: el .exe incluye su propio motor (Chromium) y todas sus librerías. **No necesita Python, Node ni instalar DLL** en el otro computador. Windows 10 u 11 de 64 bits.
- Dos formatos: **instalador** (`Urgencias-Molina-<versión>-instalador.exe`, crea acceso directo) y **portable** (`…-portable.exe`, se ejecuta sin instalar, p. ej. desde un pendrive).
- Se descargan desde la página de **Releases** del repositorio. Cada push a `main` con una versión nueva en `package.json` publica un release; los demás pushes dejan los .exe en **Actions → "App de Windows" → Artifacts**.
- Sin red: la app bloquea toda conexión externa; los datos (favoritos, contexto) quedan solo en ese computador.
- Como no está firmado digitalmente, Windows SmartScreen puede mostrar "Windows protegió su PC": **Más información → Ejecutar de todas formas**.
- Compilar localmente en Windows: `npm ci && npm run build:win` (queda en `release/`). Probar sin empaquetar: `npm run escritorio`.

## Indicaciones Molina (app compacta para Windows)

App **aparte** y muy liviana (`indicaciones/`) para computadores con pocos recursos: solo guarda textos de indicaciones por enfermedad, con un perfil por médico. **No reemplaza a la app completa** de arriba, que se sigue publicando en sus releases `v<versión>` (marcados como "Latest") para quien quiera el resto de las funciones. Ambas pueden convivir en el mismo computador y no comparten datos.

- Izquierda: buscador (Ctrl+F; busca en nombre y texto) y listado de enfermedades; "+ Agregar enfermedad". Derecha: el texto de la enfermedad elegida, que se guarda solo al dejar de escribir (Ctrl+S guarda de inmediato) y se puede copiar.
- Tema claro, oscuro o el del sistema (botón "Tema"; se recuerda la elección).
- Perfiles por médico (crear, renombrar, eliminar). Importar/exportar un perfil completo, una o varias enfermedades, o un respaldo de todos los perfiles (`.json`); ante nombres repetidos se elige omitir, reemplazar o duplicar.
- Hecha con Tauri: usa el WebView2 que ya trae Windows 10/11, sin motor propio ni dependencias, por lo que el .exe pesa pocos MB y consume poca memoria. Interfaz en HTML/CSS/JS sin librerías.
- Datos en un solo archivo `indicaciones.json` (escritura atómica y copia `indicaciones.bak.json` del guardado anterior; si el archivo se daña, se aparta y se recupera el respaldo). Modo portátil: si junto al .exe hay una carpeta `datos`, se usa esa.
- Releases `indicaciones-v<versión>` (versión en `indicaciones/src-tauri/tauri.conf.json` y `Cargo.toml`); los demás pushes dejan los .exe en **Actions → "Indicaciones (Windows)" → Artifacts**.
- Desarrollo: la interfaz se puede abrir en un navegador (`indicaciones/web/index.html` servido por HTTP; guarda en `localStorage`). `npm run indicaciones` abre la app de escritorio (requiere Rust); `npm run build:indicaciones` compila. Tests: `npx vitest run indicaciones` y `cargo test --manifest-path indicaciones/src-tauri/Cargo.toml`.

## Usarla

- En línea: `https://elronatri.github.io/Universal-Urg-Esp/` .
- **Instalar en el celular:** abrir la URL en Chrome (Android) → menú → _Instalar app_; en Safari (iPhone) → Compartir → _Agregar a pantalla de inicio_. Tras la primera carga funciona sin red.

## Desarrollo

```bash
git clone --recurse-submodules https://github.com/ElRonatri/Universal-Urg-Esp.git
cd Universal-Urg-Esp
npm install
npm run dev          # http://localhost:5173
```

| Comando                              | Qué hace                                                            |
| ------------------------------------ | ------------------------------------------------------------------- |
| `npm test`                           | Tests (Vitest)                                                      |
| `npm run validate`                   | Revisa la consistencia de los datos clínicos y lista lo no revisado |
| `npm run lint` / `npm run typecheck` | Calidad del código                                                  |
| `npm run build`                      | Compila la PWA en `dist/`                                           |
| `npm run e2e`                        | Tras `build`: comprueba que funciona sin red (requiere Playwright)  |
| `npm run sync:revision`              | Agrega a la capa de revisión los fármacos nuevos de PedMed          |

Convenciones y reglas de seguridad clínica: ver [`CLAUDE.md`](CLAUDE.md). Diseño: [`docs/superpowers/specs`](docs/superpowers/specs).

## Privacidad

Sin backend, sin analítica, sin cookies y sin llamadas de red con datos del paciente.
