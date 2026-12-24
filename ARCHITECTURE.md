# Arquitectura

Mapa técnico de Panel SIT: cómo circula el dato, qué responsabilidad tiene cada
archivo y qué invariantes no se pueden romper. Complementa a `AGENTS.md` (normas
y reglas), `PRODUCT.md` (verdad de producto) y `DESIGN.md` (mundo visual).

Si vienes a tocar el proyecto y solo tienes 5 minutos, lee en este orden:
**Modelo de datos → Capas y fronteras → Dónde tocar cada cosa**.

---

## 1. Resumen en una frase

Es una app de una sola página donde **todo el estado es un objeto `Project`** que
viaja de un reducer a un lienzo Konva, se guarda en IndexedDB y se exporta como
imagen. No hay servidor, ni red, ni base de datos: el navegador es la única
infraestructura.

```
┌──────────────┐  acciones   ┌────────────────┐  capas   ┌──────────────┐
│  Interfaz    │ ──────────► │     Estado     │ ───────► │  Lienzo      │
│ React + MUI  │             │ useReducer +   │ ◄─────── │    Konva     │
│ Toolbar,     │ ◄────────── │ historial (50) │ selección│ Stage, Text, │
│ panel, wizard│  selección  └────────────────┘  estado  │ Image, Trans │
└──────┬───────┘                                │      └──────┬───────┘
       │ assets (blob + canvas)                  │             │ stage.toCanvas()
       │                                         ▼             ▼
       │                              ┌────────────────┐  ┌──────────────┐
       └──────────────────────────────►│    Modelo      │  │   Exportar   │
                funciones puras        │  puro (TS)    │  │ PNG/JPG/WebP │
                                       └────────────────┘  └──────────────┘
                                                     │ assets (blobs)
                                                     ▼
                                            ┌────────────────┐
                                            │   IndexedDB    │
                                            │ projects/assets│
                                            └────────────────┘
```

Tres datos viajan por separado y nunca se mezclan:

| Dato | Dónde vive | Por qué |
| --- | --- | --- |
| `Project` (geometría y texto) | estado en memoria → `projects` en IndexedDB | es lo que se serializa, valida y exporta |
| `Blob` de imagen | `assets` en IndexedDB + `AssetEntry.canvas` en memoria | binario fuera del modelo; el `Project` solo guarda `assetId` |
| `HTMLCanvasElement` | solo en memoria (`AssetEntry.canvas`) | es la versión decodificada que se pinta en Konva |

---

## 2. Modelo de datos

Todo vive en `src/model/project.ts` y no depende de React ni de Konva.

```ts
Project {
  version: 1
  canvas: CanvasSpec { width, height, background }
  layers: Layer[]
}

Layer = TextLayer | ImageLayer
  comun: id, x, y, rotation
  TextLayer:  text, fontFamily, fontSize, fontWeight(400|700), fill, align, width
  ImageLayer: assetId, width, height
```

Invariantes del modelo:

1. **La geometría va horneada.** No existen `scaleX`/`scaleY` en el modelo. Cuando
   Konva devuelve una escala tras un `transformEnd`, el nodo la convierte en
   `width`/`height` reales, pone la escala a 1 y el patch llega al reducer ya en
   píxeles absolutos (`TextNode.tsx`, `ImageNode.tsx`).
2. **El `Project` no contiene binarios.** Las imágenes se referencian por
   `assetId`; el blob vive en `assets` de IndexedDB.
3. **Un texto no tiene `height`.** Su altura la decide Konva a partir del ancho
   (`width`), el tamaño de fuente y `lineHeight = 1.25`. Si necesitas predecir
   la altura, usa el modelo de composición, no el nodo.
4. **`rotation` en grados**, el `Transformer` usa `rotationSnaps` cada 45°.

---

## 3. Capas y fronteras

La regla que manda sobre el resto: **el navegador es el entorno sucio**.

| Carpeta | Contiene | No puede contener |
| --- | --- | --- |
| `src/model/` | lógica pura, funciones deterministas, tipos, constantes | `document`, `window`, `indexedDB`, `canvas`, React |
| `src/state/` | reducer, historial, contexto y acciones del proyecto | acceso directo al DOM o a IndexedDB sin pasar por `src/storage` |
| `src/canvas/` | Stage de Konva, nodos, medición de texto, exportación | decisiones de negocio (tamaño de panel, política de capas) |
| `src/storage/` | IndexedDB, autoguardado, decodificación de imágenes | reglas de composición o de interfaz |
| `src/ui/` | barra superior, panel lateral, wizard, listas, tema | estado de negocio (lee del contexto, despacha acciones) |

Todo lo que depende del navegador (`document`, `indexedDB`, `canvas`) está en
`src/storage/`, `src/canvas/`, `src/fonts.ts`, `src/brand.ts` y `src/ui/`. Esa
frontera es la que permite que `src/model/` se testee en Node con Vitest sin
jsdom.

---

## 4. Ciclo de vida de la app

Todo orquestado desde `src/ui/Workspace.tsx`:

1. **Arranque**: `loadFonts()` (espera a las familias OFL) → `setReady(true)`.
   Mientras no haya fuentes cargadas se muestra el spinner "Cargando fuentes...".
2. **Persistencia**: se comprueba `isIndexedDbAvailable()`. Si no hay IndexedDB,
   el autoguardado queda en estado `disabled` y se avisa al usuario.
3. **Restauración**: `loadProject()` lee la clave `current` del almacén
   `projects`. El resultado pasa por `validateProject()`; si no es válido se
   descarta con aviso. Después se recuperan los blobs de `assets`, se decodifican
   con `decodeImageBlob()` y se cargan en memoria.
4. **Limpieza**: `pruneAssets(ids)` borra los assets que ya no usa ninguna capa.
5. **Wizard**: si no hay proyecto guardado (y el usuario no ha tocado nada), se
   abre `OnboardingWizard`.
6. **Autoguardado**: cada cambio de `project` programa el guardado con 600 ms de
   debounce (`createAutosave`).

### Atajos de teclado (registrados en `Workspace.tsx`)

| Atajo | Acción |
| --- | --- |
| `Ctrl/Cmd+Z` | deshacer |
| `Ctrl/Cmd+Shift+Z` / `Ctrl+Y` | rehacer |
| `Supr` / `Retroceso` | borrar la capa seleccionada |
| `Esc` | deseleccionar |
| Flechas | mover 1 px (`Shift` = 10 px) |
| `Ctrl/Cmd+V` | pegar imagen del portapapeles |

Los atajos con letra se ignoran mientras el foco está en un `input`, `textarea`
o un elemento editable.

---

## 5. Renderizado del lienzo

`src/canvas/CanvasStage.tsx`:

- Un `<Stage>` de Konva con **dos `<Layer>`**: la primera dibuja el fondo y las
  capas, la segunda aloja el `Transformer`.
- El `Transformer` se llama `selection-transformer`; la exportación lo busca por
  ese nombre para poder ocultarlo (`src/canvas/export.ts`).
- Anchos de transformación: el texto solo admite `middle-left`/`middle-right`
  (cambia el ancho de ajuste de línea); las imágenes admiten las cuatro esquinas
  con `keepRatio`.
- `useStageScale` calcula la escala de vista: encaja el panel en el contenedor
  con 32 px de padding, **sin ampliar nunca** (`Math.min(..., 1)`). La escala es
  solo de visualización; el modelo sigue en píxeles del panel.
- Las imágenes se pintan desde `AssetEntry.canvas` (un `HTMLCanvasElement`), no
  desde la URL del blob. Por eso no hay parpadeo al restaurar.

---

## 6. Exportación

`src/canvas/export.ts` → `exportStageToBlob(stage, canvas, format)`:

1. Se guardan ancho, alto y escala actuales del Stage.
2. Se oculta el `Transformer`.
3. El Stage se fija a `canvas.width` × `canvas.height` con escala 1.
4. `stage.toCanvas({ x: 0, y: 0, width, height, pixelRatio: 1 })`.
5. Se restaura el Stage y su escala en un `finally` (también si algo falla).
6. `canvas.toBlob(...)` con `image/png`, `image/jpeg` o `image/webp` (calidad
   0.92).

Resultado: **el archivo mide exactamente los píxeles del panel**. El nombre del
archivo es `panel-sit-<ancho>x<alto>-<AAAAMMDD-HHMM>.<ext>`.

Si añades un formato, actualiza los tres sitios de `export.ts`: `ExportFormat`,
`EXPORT_MIME` y `EXPORT_EXTENSION`.

---

## 7. Persistencia

### IndexedDB (`src/storage/db.ts`)

- Base: `panel-sit`, versión 1.
- Almacén `projects`, clave `current` → un único `Project` (el actual).
- Almacén `assets`, clave = `assetId` → `{ id, blob, name, mime, createdAt }`.

### Autoguardado (`src/storage/autosave.ts`)

`createAutosave()` expone `schedule()`, `flush()` y `cancel()`. Cada `schedule()`
reinicia el temporizador de 600 ms, así que una ráfaga de cambios escribe una
sola vez. Tras guardar ejecuta `pruneAssets()` para borrar binarios huérfanos.

### Archivo de proyecto `.json` (`src/model/serialize.ts`)

Formato `panel-sit` versión 1: `{ format, version, canvas, layers, assets }`,
donde cada asset es `{ name, mime, dataURL }` en base64. `deserializeProjectFile()`
valida el archivo con `validateProjectFile()` **antes** de confiar en él, y
`Workspace` descarta la capa si su imagen no se puede decodificar.

Límite: 50 MB por archivo (`MAX_PROJECT_FILE_BYTES` en `Workspace.tsx`).

---

## 8. Dos pipelines especiales

### Quitar color de fondo (`src/model/chroma.ts`)

1. La pipeta lee **un píxel del `AssetEntry.canvas`** de la capa seleccionada
   (`getImageData` en `CanvasStage.handleStagePointerDown`).
2. `applyColorKey()` recorre los píxeles con distancia perceptiva *redmean*
   (`colorDistance`): los que caen dentro de la tolerancia se vuelven
   transparentes; los que están en la banda de suavizado (`feather`) reciben
   alfa proporcional para que el recorte no deje un escalón.
3. El resultado se convierte a PNG y **se guarda como un asset nuevo**; la capa
   apunta al `assetId` nuevo. El original se conserva.
4. Como el cambio pasa por el reducer, se deshace con `Ctrl+Z`.

### Composición automática (`src/model/composition.ts`)

`composePanel(input, measurer)` decide la disposición:

- La imagen va a la izquierda, derecha, arriba o abajo según `imagePlacement`;
  ocupa una columna/fila de ~46 % del área interior.
- El texto ocupa la caja restante y `fitTextInBox()` busca por bisección el
  **mayor tamaño de fuente** que cabe sin desbordar (mínimo 8 px, con un margen
  de seguridad del 4 %).
- La medición real la inyecta `browserTextMeasurer` (`src/canvas/measure.ts`),
  que usa `ctx.measureText` con un canvas fuera de pantalla. Por eso el modelo
  sigue siendo puro: recibe un `TextMeasurer` como parámetro.

---

## 9. Dónde tocar cada cosa

| Para cambiar… | Toca |
| --- | --- |
| un campo del panel o de una capa | `src/model/project.ts` (+ `src/model/validation.ts`) |
| cómo se compone el panel al abrir | `src/model/composition.ts` |
| el recorte de color de fondo | `src/model/chroma.ts` |
| presets de tamaño y límites del lienzo | `src/model/presets.ts` |
| qué se guarda y cómo se revalida | `src/model/serialize.ts`, `src/model/validation.ts` |
| el comportamiento de deshacer/rehacer | `src/model/history.ts` |
| una acción nueva (o su deshacer) | `src/state/context.ts` (interfaz) + `src/state/ProjectContext.tsx` (implémentación) |
| cómo se ve o se mueve una capa | `src/canvas/TextNode.tsx`, `src/canvas/ImageNode.tsx` |
| el tamaño de la exportación | `src/canvas/export.ts` |
| el guardado automático | `src/storage/autosave.ts`, `src/storage/db.ts` |
| un panel de la interfaz | `src/ui/` (`Toolbar`, `SizePanel`, `PropertiesPanel`, `LayerList`, `OnboardingWizard`) |
| colores, tipografías y mundo visual | `src/theme.ts`, `src/fonts.ts`, `src/brand.ts` |

### Acciones: el patrón que hay que seguir

Añadir una acción al proyecto son tres pasos, siempre en este orden:

1. Declarar el método en la interfaz `ProjectActions` (`src/state/context.ts`).
2. Implementarlo en `src/state/ProjectContext.tsx` con `useCallback` y
   `dispatch({ type: 'apply', updater })`.
3. Exponerlo en el objeto `actions` (interfaz **y** array de dependencias del
   `useMemo`).

El `updater` recibe el `Project` actual y devuelve el siguiente: nunca se muta
el estado en sitio. Para agrupar pasos de historial (p. ej. escribir texto) se
pasa `coalesceKey`; la ventana de agrupación es de 1 s.

---

## 10. Invariantes: qué rompe la app si se violan

- [ ] El modelo **no** toca el navegador. Si necesitas `document` o `canvas`, la
      función va a `src/canvas/` o `src/storage/`.
- [ ] El `Project` **no** guarda blobs ni `HTMLCanvasElement`.
- [ ] Ningún nodo de Konva guarda estado de negocio: solo lee props y despacha.
- [ ] Toda mutación pasa por `dispatch`, nunca por `setState` paralelo: si no,
      el historial y el autoguardado se desincronizan.
- [ ] Las coordenadas del modelo son píxeles **del panel**, no del Stage
      escalado.
- [ ] La exportación se hace siempre fijando el Stage a escala 1 y restaurando
      después.
- [ ] No se añaden llamadas de red, analítica ni APIs externas: la app es
      offline por diseño (`PRODUCT.md`, principio 3).

---

## 11. Dónde va cada tipo de test

| Tipo | Ubicación | Qué cubre |
| --- | --- | --- |
| Unitarios (Vitest) | `tests/unit/*.test.ts` | `src/model/` y `src/storage/`: historial, geometría, presets, composición, chroma, serialización, almacenamiento (con `fake-indexeddb`) |
| E2E (Playwright) | `tests/e2e/app.spec.ts` (escritorio), `tests/e2e/mobile.spec.ts` (móvil) | flujo real en navegador; el E2E decodifica el PNG exportado y comprueba tamaño y píxeles |

Al añadir comportamiento nuevo, el test va junto a los `*.test.ts` existentes.
Antes de abrir un PR: `npm run lint`, `npm run typecheck`, `npm run test:run` y
`npm run test:e2e`.

---

## 12. Detalles que solemos olvidar

- **El `base` de Vite es `/PanelSIT/`** y debe coincidir con el nombre del
  repositorio. Si se renombra, hay que actualizar `vite.config.ts`,
  `playwright.config.ts` y el manifiesto de la PWA.
- El tema es **claro único**; la interfaz está en **español** y los
  identificadores técnicos en **inglés**.
- El texto nuevo elige negro o blanco según la luminancia del fondo
  (`contrastingTextColor` en `src/model/geometry.ts`).
- `src/fonts.ts` carga 9 familias OFL con `@fontsource`; si añades una fuente,
  actualiza también la lista del asistente y la del `FontPicker`.
- El tamaño de un archivo de proyecto está limitado a 50 MB.
- No hay Prettier: el formato lo fija ESLint (comillas simples, dos espacios,
  sin punto y coma).
