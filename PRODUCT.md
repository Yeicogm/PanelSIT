# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Personal de comunicación de una entidad, con una guía de estilo propia ya establecida. Crea piezas de forma puntual: abre la herramienta, compone un panel, lo exporta y lo lleva a su destino. Su familiarity con la guía de estilo de la casa es alta y la herramienta, hoy, no la refleja.

## Product Purpose

Permitir componer un panel —texto, imágenes y color— íntegramente en el navegador y exportarlo al tamaño exacto, sin cuentas, sin servidor y sin conexión obligatoria. El panel por defecto es PANEL 512x384 (4:3). El destino habitual de la pieza es pantalla: web, redes sociales y presentaciones.

El éxito significa que la pieza exportada se ve exactamente como en pantalla, con las medidas correctas, y que el equipo puede repetir su propia identidad en ella sin salir del navegador.

## Positioning

Un compositor de capas con horneado de geometría y exportación a la resolución exacta del panel: nada se reescala al exportar, y cada proyecto vive solo en el dispositivo de quien lo hace. El panel es la unidad de trabajo —no un lienzo libre— y su tamaño por defecto es un formato cerrado y reconocible.

## Operating Context

Flujo habitual: elegir tamaño de panel, escribir el texto, pegar o cargar una imagen, colocar cada elemento, revisar y exportar a PNG, JPG o WebP. La pieza sale hacia una red social, una presentación o una página. La entidad tiene una guía de estilo propia (logos, color corporativo, tipografías) que hoy se aplica a mano fuera de la herramienta.

## Capabilities and Constraints

- Composición por capas de texto e imágenes; mover, escalar, rotar, reordenar y borrar.
- Texto: contenido, fuente, tamaño, grosor, alineación, color, rotación, posición y ancho de ajuste de línea.
- Asistente de composición inicial: texto, tipografía y colocación de la imagen (propia o escudo de la entidad), con ajuste automático del texto al hueco.
- Quitar color de fondo de una imagen eligiéndolo con la pipeta, con tolerancia y suavizado.
- Nueve familias OFL autohospedadas (Archivo, Inter, Montserrat, Playfair Display, Bebas Neue, Lora, Roboto Mono, Kalam, Anton).
- Lienzo de 16 a 4096 px por lado; PANEL 512x384 por defecto; presets de panel y banner.
- Exportación a PNG, JPG y WebP al tamaño exacto del panel.
- Autoguardado en IndexedDB, archivo de proyecto .json autocontenido y deshacer/rehacer de 50 pasos.
- PWA instalable y operativa sin conexión tras la primera visita.
- Todo en el navegador: sin cuentas, sin analítica, sin llamadas a servidores.
- Interfaz en español con el mundo visual de la entidad (tinta `#0090b1` y papel `#c9edf5` del escudo); tema claro único.
- Decisión abierta: si la guía de estilo de la entidad entra en la herramienta como plantillas y presets, o se mantiene manual.

## Brand Commitments

- Nombre del producto: Panel SIT.
- Activo de marca disponible: el escudo de la entidad en `public/img/escudo-marbella.png`, con su tinta #0090b1 y su papel #c9edf5. Es la unica guia de marca que hay hoy.
- La interfaz está en español; los identificadores técnicos, en inglés.
- El color de fondo por defecto es blanco y el texto nuevo elige negro o blanco según la luminancia del fondo.
- El repositorio no contiene activos de marca de la entidad: el logotipo y los colores corporativos尚未 están disponibles y deben aportarlos la entidad.

## Evidence on Hand

- Fixture de imagen de las pruebas (tests/e2e/fixtures/sample.png) y juego de tipografías OFL completo.
- El escudo de la entidad (public/img/escudo-marbella.png), del que se han extraido la tinta #0090b1 y el papel #c9edf5.
- No hay piezas reales de clientes, ni plantillas, ni guia de estilo de la entidad en el repositorio.

## Product Principles

1. El panel manda: cada pieza se compone sobre un formato cerrado y se exporta a su medida exacta.
2. Lo que se ve en pantalla es lo que sale: nada se reescala ni se recolorea al exportar.
3. Sin servidor: la herramienta funciona sin cuentas, sin red y sin conexión, y el trabajo vive en el dispositivo.
4. La identidad de la casa entra en la pieza: el panel debe poder salir con la guía de estilo de la entidad, no con una genérica.
5. Cero fricción: de abrir la herramienta a exportar el archivo, sin pasos que no añadan valor.
