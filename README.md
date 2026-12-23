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

- Varios bloques de texto: contenido, fuente, tamano, grosor, alineacion, color, rotacion, posicion y ancho de ajuste de linea.
- Imagenes propias por selector de archivos, arrastrar y soltar o pegar desde el portapapeles. Se mueven, escalan, rotan, reordenan y borran.
- **Quitar color de fondo**: eliges con la pipeta un color de la imagen y se vuelve transparente, con tolerancia y suavizado para que el recorte no deje escalones. El original se conserva y el recorte se deshace con Ctrl+Z.
- Exportacion en PNG, JPG y WebP al tamano exacto del panel.
- Autoguardado en el navegador (IndexedDB) y archivo de proyecto `.json` autocontenido con las imagenes en base64.
- Deshacer y rehacer con 50 pasos y atajos de teclado.
- PWA instalable: tras la primera visita sigue funcionando sin conexion, fuentes incluidas.
- Interfaz en espanol, tema claro u oscuro segun el sistema y panel inferior desplegable en movil.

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
```

## Estructura

```
src/
  model/      logica pura: tipos, presets, geometria, historial, serializacion y validacion
  storage/    IndexedDB, autoguardado y almacen de imagenes
  canvas/     Stage de Konva, nodos de texto e imagen y exportacion
  ui/         barra de herramientas, panel lateral y listas
  state/      reducer del proyecto y contexto de React
  fonts.ts    las 8 familias OFL autohospedadas
public/
  icons/      iconos PWA (192, 512, maskable y apple-touch-icon)
scripts/      generacion de iconos y de la fixture de pruebas
tests/
  unit/       tests unitarios (Vitest)
  e2e/        tests end to end (Playwright)
```

## Publicacion

Cada push a `main` dispara `.github/workflows/deploy.yml`: instala dependencias, pasa el linter y los tests unitarios, compila y publica `dist/` en GitHub Pages.

El `base` de Vite es `/PanelSIT/`, asi que si se renombra el repositorio hay que actualizar `base` en `vite.config.ts`, el `baseURL` de `playwright.config.ts` y el manifiesto de la PWA.

## Privacidad

Nada sale del navegador: no hay peticiones de red mas alla de la carga inicial de la propia pagina. Los proyectos de cada visitante viven solo en su dispositivo.

## Licencia

MIT
