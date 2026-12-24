# AGENTS.md

Panel SIT es un creador de paneles que corre entero en el navegador: React 19 + TypeScript + Vite 8 + MUI 9, con Konva/react-konva para el lienzo. Sin servidor, sin cuentas y sin IA.

## Comandos

- Instalar dependencias: `npm install`
- Arrancar en desarrollo:  `npm run dev`
- Compilar:               `npm run build` (tsc -b y luego vite build en dist/)
- Tests unitarios:        `npm run test:run`
- Tests E2E:              `npm run test:e2e` (requiere `npx playwright install chromium`)
- Lint:                   `npm run lint`
- Tipos:                  `npm run typecheck`

## Estructura del proyecto

- `src/model/` — logica pura sin React ni Konva: tipos, presets de tamano, geometria, historial, serializacion, validacion, composicion del panel (`composition.ts`) y recorte de color de fondo (`chroma.ts`). Es lo que cubren los tests unitarios.
- `src/storage/` — IndexedDB con `idb` (almacen `projects` con la clave `current` y almacen `assets` con los blobs), autoguardado con debounce de 600 ms y almacen de imagenes en memoria.
- `src/canvas/` — Stage de Konva, nodos de texto e imagen, medicion de texto y exportacion al tamano exacto.
- `src/ui/` — barra superior, panel lateral (tamano del panel, propiedades de la capa, lista de capas) y el asistente de composicion (`OnboardingWizard.tsx`).
- `src/state/` — reducer del proyecto con historial y contexto de React.
- `src/brand.ts` — activo de marca: el escudo de Marbella (`public/img/escudo-marbella.png`).
- `src/theme.ts` — tokens del mundo visual (tinta `#0090b1`, cartulina, papel de la entidad) y la paleta `ENTITY_INKS`.
- `src/fonts.ts` — las 9 familias OFL autohospedadas (`@fontsource`): Archivo, Inter, Montserrat, Playfair Display, Bebas Neue, Lora, Roboto Mono, Kalam y Anton.
- `scripts/` — generacion de iconos PWA y de la fixture de imagen de las pruebas, capturas de pantalla, paleta de PNG y comprobacion de la web ya publicada.
- `tests/unit/`, `tests/e2e/` — tests unitarios (Vitest) y end to end (Playwright, con `app.spec.ts` de escritorio y `mobile.spec.ts` de movil).
- `ARCHITECTURE.md` — mapa tecnico: flujo de datos, que responsabilidad tiene cada carpeta, donde tocar cada cosa e invariantes que no se pueden romper.

## Convenciones de codigo

- TypeScript en modo estricto (`strict: true`), `verbatimModuleSyntax` y `noUnusedLocals` activos.
- ESLint con configuracion plana (`eslint.config.js`): `npm run lint` debe pasar sin errores antes de commitear.
- No hay Prettier: el formato lo marca ESLint y el estilo del codigo existente. Comillas simples, dos espacios, sin punto y coma.
- Los imports de tipos van con `import type`.
- La interfaz esta en espanol; los codigos y los identificadores tecnicos, en ingles.
- Lo que depende del navegador (`document`, `indexedDB`, `canvas`) vive en `src/storage/`, `src/canvas/`, `src/fonts.ts`, `src/brand.ts` y `src/ui/`; el modelo no.
- Las reglas de diseno (colores, tipografia, mundo visual) estan en `DESIGN.md` y la verdad de producto en `PRODUCT.md`: consultalas antes de tocar la interfaz.
- Antes de cambiar el flujo de datos o la estructura de archivos, lee `ARCHITECTURE.md`: ahi esta el mapa de capas, el patron de las acciones y la lista de invariantes.

## Reglas del dominio

- El tamano por defecto es **PANEL 512x384**; el lienzo va de 16 a 4096 px por lado.
- El estado del proyecto es un unico `Project` en un reducer. El Stage solo lee y despacha; no guarda estado de negocio.
- La geometria se guarda ya horneada: tras cada transformacion los `scaleX`/`scaleY` de Konva se convierten en `width`/`height` y la escala vuelve a 1. El modelo no guarda escalas.
- Las imagenes se referencian por `assetId`; los blobs viven aparte, nunca dentro del `Project`.
- La exportacion fija el Stage a escala 1 y al tamano logico antes de generar el blob, y restaura despues: el archivo mide exactamente los pixeles del panel.
- El historial son instantaneas del `Project` sin blobs, con un maximo de 50 pasos y agrupacion de la escritura de texto (ventana de 1 s).
- El asistente de composion (`src/model/composition.ts`) decide donde cae la imagen (izquierda, derecha, arriba o abajo) y ajusta el tamano de fuente al hueco; el texto se compone en el modelo, no con medidas fijas.
- Quitar el color de fondo es una operacion sobre pixeles (`src/model/chroma.ts`): se aplica al recurso original en el lienzo y se deshace con Ctrl+Z.
- El mundo visual viene del escudo de la entidad: la tinta `#0090b1` y el papel `#c9edf5` estan en `src/theme.ts` y el activo en `src/brand.ts`.
- El `base` de Vite es `/PanelSIT/` y debe coincidir con el nombre del repositorio.

## Tests

- Unitarios: `npm run test:run` (Vitest, con `fake-indexeddb` para el almacenamiento).
- E2E: `npm run test:e2e` (Playwright contra `vite preview`). El E2E decodifica el PNG exportado para comprobar el tamano y los pixeles.
- Anade tests para cada comportamiento nuevo, junto a los `*.test.ts` existentes.
- Todos los tests deben pasar antes de abrir un PR.

## PR y commits

- Rama desde `main`; nunca se hace push directo a `main`.
- Mensajes en formato conventional commits (`feat:`, `fix:`, `docs:`, `refactor:`).
- PR con `gh pr create` cuando CI esta en verde.

## Seguridad

- Nunca se commitean secretos; `.env` esta en `.gitignore`.
- La aplicacion no envia nada a ningun servidor: no se anaden analiticas ni llamadas a APIs externas.
