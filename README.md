# Panel SIT

Creador de paneles que funciona por completo en el navegador: sin servidor, sin cuentas y sin IA. Escribes un texto, eliges colores, defines el tamano del panel, anades tus imagenes y mueves cada elemento hasta componer el panel final, que se descarga como archivo.

Publicada en <https://yeicogm.github.io/PanelSIT/>.

## El panel

El tamano por defecto es **PANEL 512x384** (4:3). Desde el panel lateral puedes elegir otro tamano con los presets o escribir ancho y alto a mano, entre 16 y 4096 px por lado.

| Preset | Medidas |
| --- | --- |
| **PANEL 512x384** (por defecto) | 512 x 384 |
| PANEL HD 1024x768 | 1024 x 768 |
| PANEL 16:9 1280x720 | 1280 x 720 |
| PANEL vertical 384x512 | 384 x 512 |
| PANEL 1920x1080 | 1920 x 1080 |
| BANNER 1500x500 | 1500 x 500 |

Al cambiar el tamano, las capas conservan su posicion y su tamano absolutos. El boton **Escalar capas al nuevo tamano** aplica la escala proporcional y reubica los centros.

## Que hace

- **Asistente de composicion**: al abrir la herramienta un asistente guiado pides el texto, eliges la fuente y decides si quieres imagen (propia o el escudo de Marbella) y donde colocarla. El panel se compone solo: el texto se ajusta al hueco disponible y la imagen conserva su proporcion.
- Varios bloques de texto: contenido, fuente, tamano, grosor, alineacion, color, rotacion, posicion y ancho de ajuste de linea.
- Imagenes propias por selector de archivos, arrastrar y soltar o pegar desde el portapapeles. Se mueven, escalan, rotan, reordenan y borran.
- **Quitar color de fondo**: eliges con la pipeta un color de la imagen y se vuelve transparente, con tolerancia y suavizado para que el recorte no deje escalones. El original se conserva y el recorte se deshace con Ctrl+Z.
- Exportacion en PNG, JPG y WebP al tamano exacto del panel.
- Autoguardado en el navegador (IndexedDB) y archivo de proyecto `.json` autocontenido con las imagenes en base64.
- Deshacer y rehacer con 50 pasos y atajos de teclado.
- PWA instalable: tras la primera visita sigue funcionando sin conexion, fuentes incluidas.
- Interfaz en espanol con el mundo visual de la entidad (tinta `#0090b1` y papel `#c9edf5` del escudo) y panel lateral desplegable en movil.

## Stack

React 19, TypeScript, Vite 8, MUI 9, Konva y react-konva para el lienzo, `idb` para el almacenamiento local y `vite-plugin-pwa` para el modo sin conexion.

## Desarrollo

```bash
npm install
npm run dev        # servidor de desarrollo
npm run lint       # ESLint
npm run typecheck  # comprobacion de tipos
npm run test:run   # tests unitarios (Vitest)
npm run test:e2e   # tests E2E (Playwright, necesita npx playwright install chromium)
npm run build      # build de produccion en dist/
npm run preview    # sirve dist/ con el mismo base que produccion
node scripts/smoke-live.mjs   # comprueba la web ya publicada (descarga un PNG y verifica sus medidas)
node scripts/capture-screens.mjs   # capturas de escritorio y movil en .impeccable/shots
node scripts/extract-palette.mjs <png>   # extrae la paleta de un PNG
```

## Estructura

Para el mapa tecnico (flujo de datos, fronteras entre carpetas, donde tocar cada
cosa e invariantes del modelo), ver [`ARCHITECTURE.md`](ARCHITECTURE.md).

```
src/
  model/      logica pura: tipos, presets, geometria, historial, serializacion,
              validacion, composicion del panel y recorte de color de fondo
  storage/    IndexedDB, autoguardado y almacen de imagenes
  canvas/     Stage de Konva, nodos de texto e imagen y exportacion
  ui/         barra de herramientas, panel lateral, asistente y listas
  state/      reducer del proyecto y contexto de React
  brand.ts    activo de marca (escudo de Marbella)
  theme.ts    tokens del mundo visual (tinta, cartulina, papel de la entidad)
  fonts.ts    las 9 familias OFL autohospedadas
public/
  icons/      iconos PWA (192, 512, maskable y apple-touch-icon)
  img/        escudo de la entidad
scripts/      generacion de iconos y de la fixture de pruebas, capturas de
              pantalla, paleta de PNG y comprobacion de la web publicada
tests/
  unit/       tests unitarios (Vitest)
  e2e/        tests end to end (Playwright, escritorio y movil)
```

## Publicacion

Cada push a `main` dispara `.github/workflows/deploy.yml`: instala dependencias, pasa el linter y los tests unitarios, compila y publica `dist/` en GitHub Pages.

El `base` de Vite es `/PanelSIT/`, asi que si se renombra el repositorio hay que actualizar `base` en `vite.config.ts`, el `baseURL` de `playwright.config.ts` y el manifiesto de la PWA.

## Privacidad

Nada sale del navegador: no hay peticiones de red mas alla de la carga inicial de la propia pagina. Los proyectos de cada visitante viven solo en su dispositivo.

## Licencia

MIT
