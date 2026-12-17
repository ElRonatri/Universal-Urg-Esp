# Diseño — App de apoyo clínico para Urgencias (Hospital de Molina)

Estado: aprobado por el usuario · Fecha: 2026-12-17

## 1. Intención

Herramienta de bolsillo para un médico de turno de urgencia (adulto, pediatría, gineco-obstetricia) de un hospital público chileno. Debe ser rápida, funcionar sin red y usarse con una mano. Sirve para orientar el diagnóstico, calcular scores, dosificar (en pediatría por peso, reutilizando PedMed), revisar interacciones y generar la hoja de alta con plantillas propias.

### Objetivos
- Resolver una tarea típica (score, dosis o alta) en pocos toques, desde el celular o el PC del box.
- Que cada dato clínico sea trazable: `fuente`, `año` y `revisado`.
- Que el médico pueda ampliar el contenido (motivos de consulta, esquemas, plantillas) sin tocar componentes.

### No objetivos
- No es una ficha clínica ni un registro de pacientes.
- No usa IA generativa en esta versión (el diseño deja un punto de extensión, sin enviar datos del paciente afuera).
- No tiene backend ni sincronización en la nube.

### Anti-objetivos (fracaso aunque "funcione")
- Guardar datos identificables (nombre, RUT, dirección, teléfono). La app no tiene campos para ellos.
- Mostrar una dosis sin mg/kg, total, mL y tope, o recortar por el tope sin avisar en rojo.
- Dato clínico inventado o sin fuente. Lo que no tenga fuente queda como `TODO` y se informa.
- Cualquier llamada de red con datos del paciente, analítica o cookies.
- Una tabla de dosis pediátricas paralela a PedMed.

## 2. Restricciones

- Offline al 100 % (PWA), mobile-first, modo oscuro, interfaz en español de Chile y sistema métrico.
- PedMed (React/JS) es la fuente de verdad de los fármacos pediátricos: identidad del fármaco, mg/kg base, topes y seguridad por edad. No se modifican sus dosis sin mostrar antes el cambio con su fuente.
- Despliegue en GitHub Pages. Desarrollo en la rama `claude/magical-keller-u61bh8`; el despliegue corre al hacer merge a `main`.

## 3. Hallazgos de PedMed que condicionan el diseño

- 229 fármacos: 112 ambulatorios, 80 hospitalarios (`venue: 'hospital'`) y 37 neonatales (`venue: 'neonatal'`).
- `doseType`: weightDose 161, neonatalTier 20, ageTier 15, infusion 11, standard 8, fixed 5, neonatalWeightTier 5, weightTier 3, azithromycin 1.
- Los mL solo se calculan en `standard` y `azithromycin` (con `concentrationMgPerMl`). Los `weightDose` no tienen presentación.
- Cada fármaco tiene un único rango de mg/kg **por dosis**. Las dosis según la patología están en texto libre (`generalWarning`).
- La fuente es `{label, url?}` o un arreglo. No hay `año` ni `revisado`. No hay tests, solo `npm run validate`. No hay LICENSE (el autor es el mismo usuario).

## 4. Enfoques considerados

### 4.1 Integración con PedMed
| Opción | Ventajas | Desventajas |
|---|---|---|
| **Git submodule fijado a un commit (elegido)** | No modifica PedMed; las actualizaciones son explícitas y se ven en un diff; un solo origen de los datos | Hay que clonar con `--recurse-submodules` y el CI necesita `submodules: true` |
| Paquete npm desde git | Versionado semántico | Obliga a reestructurar PedMed (exports, build) |
| Copia con script de sincronización | Simple | Dos copias que pueden divergir; contradice "no duplicar" |

### 4.2 Dosis por patología en pediatría (decidido por el usuario: **en esta app**)
| Opción | Elegida |
|---|---|
| **Registro de indicación en esta app que referencia `pedmedId`; se calcula con `computeDose` de PedMed sobre un fármaco derivado** | ✅ |
| Agregar `indicaciones` dentro de PedMed | ✗ (dos repos por cambio) |

Regla: la indicación solo puede **sobrescribir** `mgPerKg` (o `mgKgDia` + `dosisPorDia`), frecuencia, duración y vía. Los topes (`maxSingle`, `maxDailyMax`) y los `ageFlags` siguen viniendo de PedMed, salvo que la indicación declare un tope propio con su fuente. En ese caso la interfaz muestra "tope distinto a PedMed". Todo registro nuevo nace con `revisado: false`.

### 4.3 Presentaciones (decidido: **habituales en Chile**)
Tabla `presentaciones` en esta app (`pedmedId → [{ mgPorMl, etiqueta, fuente }]`), alimentada con presentaciones comerciales habituales en Chile. Se buscarán en fuentes verificables (registro ISP o fichas de productos); lo que no se pueda verificar queda como `TODO`. Si hay varias, el usuario elige una en la tarjeta y se calculan los mL. Los mL se redondean a 0,5 mL por debajo de 10 mL y a 1 mL por encima. La regla de redondeo es una propuesta (`revisado: false`).

## 5. Arquitectura

### Stack
React 18 + Vite + TypeScript (`allowJs` para PedMed), `vite-plugin-pwa` (Workbox, precache total), Dexie (IndexedDB), Zod, Vitest + Testing Library, ESLint y Prettier. Navegación por hash, sin librería de router pesada. CSS propio con variables y tema oscuro por defecto.

### Estructura
```
vendor/pedmed/                  ← submodule (solo lectura)
src/
  pedmed/                       adaptador tipado: index.ts, pedmed.d.ts, schema.ts (Zod)
  paciente/                     contexto en memoria (React context), validaciones de peso/edad, APLS
  calculadoras/
    catalogo.ts                 registro { id, nombre, categoria, tags, poblacion, componente, calcular, fuente, año, revisado }
    <id>/calc.ts + calc.test.ts + Form.tsx
  data/
    patologias/*.json           esquemas por patología (Fase 3)
    presentaciones.json         (Fase 3)
    interacciones/*.json        (Fase 4)
    motivos/*.json              (Fase 5)
    plantillas-ejemplo/*.json   (Fase 2)
    revision-pedmed.json        pedmedId → { año, revisado } (capa de revisión sin tocar PedMed)
  schemas/                      Zod para todo lo de data/
  busqueda/                     índice global (calculadoras, motivos, fármacos, plantillas)
  alta/                         editor de plantillas, render, impresión (Fase 2)
  db/                           Dexie: plantillas, favoritos, recientes, preferencias
scripts/validate.ts             ids referenciados, unidades, fuentes, `revisado`, más el validate de PedMed
```

### Contexto del paciente
- Se guarda en `localStorage` (solo datos clínicos no identificables), así que sobrevive a una recarga o a cerrar la pestaña. Se borra únicamente con "Nuevo paciente". (Cambio pedido por el usuario.)
- Campos: edad (años, meses o días, normalizada a meses), peso en kg (o "estimado APLS", marcado **ESTIMADO**), sexo, embarazo (no / sí + semanas) y alergias como texto libre con detección de palabras clave (por ejemplo, "penicilina" o "PNC" activa la alerta de betalactámicos).
- Validación: peso fuera de los percentiles plausibles para la edad → advertencia (no bloquea). Un valor que parece estar en gramos (por ejemplo, 3200 para un lactante) → avisa "¿ingresó gramos?".

### Seguridad clínica en la interfaz
- Aviso permanente en el pie de pantalla.
- Badge amarillo "No revisado" en todo dato con `revisado: false`.
- Una dosis siempre muestra: mg/kg usado, dosis total, mL de la presentación, tope por dosis y diario, y aviso rojo cuando el tope recorta la dosis.

### Calculadoras
Cada una es una función pura `calcular(entradas) → { puntaje, tramo, interpretacion, conducta, textoFicha }` con un esquema Zod de entradas. Tienen tests con casos publicados (o, si la fuente no publica casos, casos construidos a partir de los criterios, documentados como tales). El botón "Copiar" usa `textoFicha`.

## 6. Pantallas (wireframe)

```
┌──────────────────────────────────────┐
│ 4a 2m · 16 kg ESTIMADO · ♂ · 🤰–  [Nuevo]│ barra del paciente (toque → editar)
│ Alergias: PNC ⚠                       │
├──────────────────────────────────────┤
│ 🔍 Buscar calculadora, fármaco, motivo…│
│ ★ Favoritos  [Glasgow] [PECARN] [Tal] │
│ ⏱ Recientes  [HEART] [Alvarado]       │
├──────────────────────────────────────┤
│ (contenido de la sección)             │
├──────────────────────────────────────┤
│ [Dx] [Scores] [Fármacos] [Interacc] [Alta]│ barra inferior
└──────────────────────────────────────┘
⚠ Apoyo clínico: no reemplaza el criterio. Verifique las dosis.

Calculadora (ejemplo HEART):
┌──────────────────────────────────────┐
│ ← HEART               ★  Adulto       │
│ Historia     (0)(1)(2)                │ botones segmentados grandes
│ ECG          (0)(1)(2)                │
│ Edad         auto: 0 ← del contexto   │
│ …                                     │
│ ══ 4 puntos · RIESGO INTERMEDIO ══    │
│ Conducta: observación, troponinas…   │
│ [Copiar para ficha]                   │
│ Fuente: Six AJ et al., 2008 ✓revisado │
└──────────────────────────────────────┘
```

## 7. Fases

| Fase | Contenido |
|---|---|
| 0 | Este documento ✅ |
| 1 | Esqueleto PWA (offline, manifest, tema oscuro), contexto del paciente con APLS y validaciones, submodule PedMed + adaptador tipado + vista de fármacos PedMed, búsqueda global, favoritos y recientes, CI (lint, test, validate, build) y despliegue a Pages, `CLAUDE.md` y README. **Calculadoras:** Glasgow adulto, Glasgow pediátrico, HEART, Wells TEP, PERC, CURB-65, NEWS2, qSOFA, PECARN TEC, Tal modificada, Westley, Alvarado, Cockcroft-Gault, CKD-EPI 2021, Holliday-Segar (más el peso APLS dentro del contexto) |
| 2 | Plantillas (Dexie), editor, variables `{peso}`/`{edad}`/`{dosis:x}`, generación del alta como **bloque de texto plano editable con botón Copiar** (sin PDF ni impresión), 12 plantillas de ejemplo, exportar e importar JSON |
| 3 | Medicamentos por patología: indicaciones que referencian PedMed, tabla de presentaciones habituales en Chile, adultos con ajuste renal, alertas de embarazo, lactancia y alergias, "Agregar al alta" |
| 4 | Interacciones: evaluar la licencia de DDInter y openFDA; estructura, set inicial `revisado:false` y aviso de base incompleta |
| 5 | Apoyo diagnóstico por motivo de consulta (datos JSON) |
| 6 | Resto de calculadoras, pulido de la interfaz y despliegue |

Al cerrar cada fase: tests, build, instrucciones de prueba y lista de datos con `revisado: false`.

## 8. Decisiones del usuario
- Las dosis por indicación viven en esta app (4.2).
- Presentaciones habituales en Chile (4.3).
- Calculadoras de la Fase 1 según lo propuesto, más Alvarado.
- Las interacciones se investigan en la Fase 4 con verificación de licencia.
- El contexto del paciente persiste en `localStorage` hasta "Nuevo paciente" (no hay datos identificables).
- El alta es solo texto copiable: sin PDF ni impresión.

## 9. Decisiones mías (revisables)
- Submodule en lugar de paquete o copia.
- TypeScript con `allowJs`; navegación por hash.
- Capa `revision-pedmed.json` para marcar `año` y `revisado` de los fármacos de PedMed sin editarlos. Todos parten con `revisado: false`.
- Detección de alergias por palabras clave sobre el texto libre (lista en datos, ampliable).
- Redondeo de mL: 0,5 mL bajo 10 mL y 1 mL sobre 10 mL (marcado como no revisado).
- Alvarado en la Fase 1 en su versión original (adulto). El PAS pediátrico queda para la Fase 6.

## 10. Queda a criterio del implementador
Estilos visuales concretos, nombres internos de componentes, librería de íconos (o ninguna) y estructura fina de los tests.
