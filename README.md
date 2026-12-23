# TextToImg

Compositor web de texto e imagenes que funciona por completo en el navegador: sin servidor, sin cuentas y sin IA. Escribes un texto, eliges colores, defines el tamano, anades tus imagenes y mueves cada elemento hasta componer la imagen final, que se descarga como archivo.

Publicada en <https://yeicogm.github.io/text-to-img/>.

## Que hace

- Varios bloques de texto: contenido, fuente, tamano, grosor, alineacion, color, rotacion y ancho de ajuste de linea.
- Lienzo de 16 a 4096 px por lado, con presets de web y banners y tamano libre.
- Imagenes propias por selector de archivos, arrastrar y soltar o pegar desde el portapapeles. Se mueven, escalan, rotan, reordenan y borran.
- Exportacion en PNG, JPG y WebP al tamano exacto del lienzo.
- Autoguardado en el navegador (IndexedDB) y archivo de proyecto `.json` autocontenido.
- Deshacer y rehacer con 50 pasos y atajos de teclado.
- PWA instalable: tras la primera visita sigue funcionando sin conexion, fuentes incluidas.

## Stack

React 19, TypeScript, Vite 8, MUI 9, Konva y react-konva para el lienzo, `idb` para el almacenamiento local y `vite-plugin-pwa` para el modo sin conexion.

## Desarrollo

```bash
npm install
npm run dev        # servidor de desarrollo
npm run lint       # ESLint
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
tests/
  unit/       tests unitarios (Vitest)
  e2e/        tests end to end (Playwright)
```

## Publicacion

Cada push a `main` dispara `.github/workflows/deploy.yml`: instala dependencias, pasa el linter y los tests unitarios, compila y publica `dist/` en GitHub Pages.

El `base` de Vite es `/text-to-img/`, asi que si se renombra el repositorio hay que actualizar `base` en `vite.config.ts` y el manifiesto de la PWA.

## Privacidad

Nada sale del navegador: no hay peticiones de red mas alla de la carga inicial de la propia pagina. Los proyectos de cada visitante viven solo en su dispositivo.

## Licencia

MIT
