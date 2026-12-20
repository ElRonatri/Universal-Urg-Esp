# CLAUDE.md — Urgencias Molina

App de apoyo clínico para Urgencias (adulto, pediatría y gineco-obstetricia). PWA offline en React 18 + Vite + TypeScript. Interfaz en **español de Chile**, sistema métrico. Diseño: `docs/superpowers/specs/2026-12-17-urgencias-app-design.md`.

## Reglas de seguridad clínica (no negociables)

- Aviso visible y permanente: herramienta de apoyo, no reemplaza el criterio clínico; verificar siempre las dosis.
- **Todo dato clínico debe tener una fuente.** Si no hay una fuente fiable para un dato, no inventarlo: dejarlo como `TODO` y avisar al usuario.
- Cada entrada clínica (dosis, score, interacción, esquema) lleva `fuente`, `año` y `revisado` (booleano). Todo dato nuevo nace con `revisado: false`; la interfaz lo marca en amarillo. Solo el médico usuario cambia `revisado` a `true`.
- Validaciones de entrada: rangos fisiológicos para el peso según la edad (advertir si es improbable), evitar confusiones kg/g y mg/mL, redondeo práctico para dosis en mL.
- Las dosis muestran siempre mg/kg, dosis total, mL de la presentación y tope máximo, y avisan en rojo cuando el tope recorta la dosis.
- Tests unitarios para cada calculadora y cada cálculo de dosis; `npm run validate` revisa ids, unidades y fuentes.
- Sin analítica, sin cookies y sin llamadas a red con datos del paciente. **Ningún campo para nombre, RUT, dirección o teléfono.**
- **No reescribir ni "corregir" dosis de PedMed** sin mostrar antes al usuario el cambio exacto con su fuente. Nunca editar `vendor/pedmed`.
- No crear una tabla de dosis pediátricas paralela: los módulos referencian fármacos de PedMed por `id` y usan su `computeDose`/`getAgeSafety` (vía `src/pedmed`).

## Estructura

- `vendor/pedmed/` — submodule de PedMed (solo lectura), importado como `@pedmed/*`.
- `src/pedmed/` — adaptador tipado (`medicamentos`, `dosisPediatrica`, `fuentesDe`, `revisionDe`) y esquema Zod.
- `src/data/revision-pedmed.json` — `año` y `revisado` de cada fármaco de PedMed, sin tocar PedMed.
- `src/patologias/` — fármacos por patología (motor de dosis, alertas, texto del alta); vista `src/vistas/Patologias.tsx`.
- `src/interacciones/` — catálogo, motor y medicación actual; vista `src/vistas/Interacciones.tsx`.
- `src/motivos/` — apoyo diagnóstico por motivo de consulta; vista `src/vistas/Diagnostico.tsx`.
- `src/paciente/` — contexto del paciente (persistido en `localStorage`, clave `urg:paciente:v1`; se borra con "Nuevo").
- `src/calculadoras/` — una calculadora por archivo + su `.test.ts`; registro en `catalogo.ts`; formulario genérico `FormCalculadora.tsx`.
- `src/busqueda/` — índice global. `src/db/` — Dexie (favoritos, recientes; nunca datos del paciente).
- `scripts/validate.ts` — validación de datos; `scripts/e2e-offline.mjs` — prueba sin red.

## Cómo agregar una calculadora

1. Crear `src/calculadoras/<id>.ts` que exporte por defecto un `Calculadora` (ver `tipos.ts`): `campos` declarativos (`opciones`, `booleano`, `numero` con `min`/`max`/`unidad`, `desdeContexto` y `opcional`, `sexo`, `fecha` 'AAAA-MM-DD' con `hoy` para prellenar; helpers en `_util.ts`: `num`, `op`, `bool`, `diaUTC`, `fechaChile`), `fuentes` con cita y año, `revisado: false` y `calcular(valores)` puro que devuelva `{ puntaje, valorTexto, nivel, tramo, interpretacion, conducta, textoFicha }`.
   Si un corte o criterio no se pudo verificar con la fuente, no inventarlo: mostrar el puntaje sin tramos (`nivel: 'info'`) o dejar la calculadora fuera y avisar. `aritmetica: true` solo para conversiones sin dato clínico (permite fuente sin año).
2. Escribir primero `src/calculadoras/<id>.test.ts` con **casos publicados** (o casos construidos desde los criterios, documentados como tales) y límites de cada tramo. Usar `ok()` de `_test-utils.ts`.
3. Registrar en `catalogo.ts` y actualizar `catalogo.test.ts`.
4. `npm test && npm run validate`.

## Cómo actualizar PedMed

```bash
git submodule update --remote vendor/pedmed
git -C vendor/pedmed log --oneline -5   # revisar qué cambió
git diff vendor/pedmed                   # mostrar al usuario los cambios de dosis
npm run sync:revision                    # ids nuevos quedan revisado:false
npm test && npm run validate
```

## Plantillas de alta (Fase 2)

- Modelo: `src/plantillas/esquema.ts` (Zod). Se guardan en IndexedDB (`db.plantillas`); las de ejemplo están en `src/plantillas/ejemplos.ts` y se siembran una sola vez (`meta.semilla-v1`).
- Cada texto va **una indicación por línea**. Variables: `{peso}`, `{edad}`, `{fecha}`, `{dosis:<id PedMed>}` (`src/plantillas/variables.ts`). Un dato faltante produce un marcador entre corchetes (`[falta peso]`), nunca NaN.
- `componerAlta` arma el texto plano (sin PDF ni impresión): deduplica líneas, omite secciones vacías y usa la licencia mayor.
- Ejemplos: `ejemplo: true`, `revisado: false`, fuente con año. Dosis de adultos o específicas por patología como `[TODO …]` hasta tener fuente (Fase 3). Plazos que decide el médico como `[completar]`.
- Exportar/importar: formato `{ formato: 'urgencias-plantillas', version: 1, plantillas }`; se valida todo antes de escribir y un id existente entra como copia.
- `npm run validate` revisa los ejemplos (esquema, fuentes y que cada `{dosis:x}` exista en PedMed).

## Fármacos por patología (Fase 3)

- Datos: `src/data/patologias.json` y `src/data/presentaciones-cl.json`, esquema Zod en `src/patologias/esquema.ts`. Cada ítem lleva `fuente` (cita y año); la patología y cada presentación llevan `revisado`.
- Ítem `dosis.tipo: 'fija'` (texto, adultos o dosis no ponderales) o `'peso'` (solo pediátrico): referencia un `pedmedId`. Sin `indicacion` se usa la dosis de PedMed tal cual; con `indicacion` (`base: 'dia' | 'dosis'`, `mgKgMin/Max`, `tomasDia`, topes opcionales) se calcula sobre una copia derivada del fármaco (con `computeDose` para las banderas de tope; los mg se recalculan sin el redondeo a 0,1 de PedMed). Cada tope (`topeDosisMg`, `topeDiaMg`) viene de la indicación si lo declara y si no de PedMed; la UI muestra el tope de PedMed que se reemplaza. La toma nunca supera tope diario ÷ tomas. Un esquema con `edadMin/MaxMeses` exige la edad.
- Motor en `src/patologias/dosis.ts` (`dosisPeso`, `tramoRenal`, `clcrDelPaciente`, `redondeoPractico`), alertas en `alertas.ts`, línea del alta en `texto.ts`. Redondeo práctico de mL: convención de la app (< 1 mL a 0,01; 1–5 a 0,1; 5–10 a 0,5; ≥ 10 a 1), nunca sobre el tope ni con más de 10 % de diferencia.
- Ajuste renal: `ajusteRenal` (tramos `clcrMenorQue`) exige `fuenteRenal`. Embarazo/lactancia: si el ítem no trae dato, la UI avisa "Sin información… [TODO]".
- "Agregar al alta": `src/alta/extras.ts` (`localStorage` `urg:alta-extra:v1`, se borra con "Nuevo"). Agregar de nuevo el mismo ítem reemplaza su línea; si los datos del paciente cambiaron después de agregar, el alta avisa en rojo. La línea lleva la concentración de los mL, el tope si recortó la dosis y las alertas (rojas como `[revisar alerta: …]`, amarillas como `[precaución: …]`).
- Para agregar una patología: editar el JSON, `npm test && npm run validate` (revisa ids de PedMed, presentaciones del mismo fármaco, unidades y cuenta los `[TODO]`).

## Interacciones (Fase 4)

- Datos curados (no se importa DDInter: CC BY-NC-SA; openFDA es CC0 pero texto libre, se cita vía DailyMed):
  - `src/data/farmacos-interaccion.json`: catálogo (id, nombre, sinónimos, `grupos`, `efectos` con fuente: `qt`, `serotoninergico`, `depresor-snc`).
  - `src/data/interacciones.json`: `participantes` = lista de conjuntos de ids o `@grupo`; se activa si cada conjunto aporta un fármaco distinto (pares y tríos). Severidad `contraindicada | grave | moderada`, efecto, mecanismo, conducta, categoría, `fuente` con año, `revisado: false`.
  - `src/data/efectos-aditivos.json`: regla de clase cuando 2+ fármacos comparten un efecto; no se repite si un par curado de la misma categoría ya cubre todos los pares. `fuente` de la combinación puede ser `null` ([TODO]): la UI lo avisa (`sinFuenteCombinacion`).
  - No se extrapolan interacciones entre fármacos parecidos (warfarina→acenocumarol, AINE→aspirina). `tieneCobertura`/`sinCobertura` avisan cuando un fármaco no tiene nada cargado: nunca mostrar "sin interacciones" en ese caso.
- Motor `src/interacciones/motor.ts` (`buscarInteracciones`, `interaccionesDe`, `idPorNombre`). Medicación actual en `localStorage` `urg:medicacion:v1` (se borra con "Nuevo").
- La UI muestra siempre "Base de interacciones incompleta: la ausencia de alerta no significa ausencia de interacción". En "Fármacos por patología" cada fármaco se cruza con la medicación actual y la línea del alta lleva `[revisar interacción (…): …]`.
- Solo agregar interacciones con fuente citable; nunca inventarlas. `npm run validate` revisa referencias y cuenta las no revisadas.

## Apoyo diagnóstico (Fase 5)

- Datos: `src/data/motivos.json`, esquema en `src/motivos/esquema.ts`, utilidades en `src/motivos/index.ts` (`porGravedad`, `aplica`, `textoRedFlags`); vista `src/vistas/Diagnostico.tsx` (`#/dx/<id>`).
- Cada diferencial, red flag y examen lleva `fuente` = clave de `motivo.fuentes`, o `null` (la UI muestra "TODO fuente"). `poblacion` opcional filtra por edad. `edadDias` (con fuente y aviso) limita el motivo a un rango de edad; fuera de él la UI avisa en rojo. El texto copiado nunca afirma ausencia de signos de alarma.
- Para agregar un motivo: editar el JSON y `npm test && npm run validate` (revisa claves de fuente usadas y existentes, calculadoras y patologías enlazadas, y cuenta los ítems sin fuente).
- Sin IA generativa; nunca enviar datos del paciente a servicios externos.

## Dosis diarias en PedMed

Los `weightDose` con `maxDailyMax` y sin `maxDailyPerKg` (28 fármacos, `esRangoDiario`) tienen su rango en mg/kg/**día**; la app los muestra como dosis diaria con aviso. Corregirlo en PedMed, no aquí.

## Indicaciones Molina (`indicaciones/`)

- App aparte y liviana (Tauri v2 + WebView2) para textos de indicaciones por enfermedad y perfil de médico. Sin React, sin bundler, sin dependencias en la interfaz: `indicaciones/web/` (`logica.js` puro con `logica.test.js`, `plataforma.js` = disco/diálogos con Tauri o `localStorage` en navegador, `app.js` = interfaz, `tema.js` = tema claro/oscuro, script clásico en `<head>` para aplicarlo antes de pintar; colores solo vía variables CSS de `estilos.css`).
- No trae indicaciones precargadas: `ENFERMEDADES_BASE` son solo nombres; los textos los escribe cada médico. No agregar textos clínicos de ejemplo sin fuente.
- Archivo `indicaciones.json` (formato `indicaciones-molina` v1). Las exportaciones llevan solo `{ nombre, texto }`, nunca ids; al importar se valida todo antes de escribir.
- Rust (`indicaciones/src-tauri/src/main.rs`): comandos `cargar`, `cargar_respaldo`, `apartar_danado`, `guardar` (atómico + `.bak`), `ruta_datos`, `leer_archivo`/`escribir_archivo` (solo `.json`, con tope de tamaño) y `salir`. Al cerrar la ventana, Rust detiene el cierre y llama a `__antesDeCerrar` (guarda lo pendiente); si no responde en 3 s, cierra igual. Permisos mínimos en `capabilities/default.json`; CSP sin red.
- Workflow `indicaciones.yml`: tests + build en Windows; release `indicaciones-v<versión>` desde `main` si no existe.

## Comandos

`npm run dev | test | validate | lint | typecheck | build | e2e | sync:revision`. CI (`.github/workflows/ci.yml`): lint, typecheck, test, validate, build. Despliegue a Pages desde `main` (`deploy.yml`).

## Ver lo pendiente de revisión

`npm run validate` imprime cuántas calculadoras y fármacos tienen `revisado: false`.
