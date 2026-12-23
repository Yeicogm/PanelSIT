---
version: 1
slug: "src-ui-workspace-tsx"
primary_target: "src/ui/Workspace.tsx"
related_targets: ["src/ui/SidePanel.tsx","src/ui/Toolbar.tsx"]
---

# Panel SIT · editor

## Surface brief

- **Scope:** primera pantalla del editor de paneles (lienzo + inspector), no la landing ni la ficha de proyecto.
- **Mode:** operate.
- **Audience:** personal de comunicacion de la entidad; crea piezas para pantalla (web, redes, presentaciones).
- **Job:** componer un PANEL 512x384 con texto e imagenes y exportarlo al tamano exacto.
- **Proof:** el panel exportado coincide con lo que se ve, con la identidad de la entidad aplicada.
- **Constraints:** todo en el navegador, sin red; PANEL 512x384 por defecto; tamano libre de 16 a 4096; la guia de estilo se aplica hoy a mano (no hay kit de marca en la herramienta, solo el escudo en public/img).

## Direction contract

### THESIS

La herramienta se comporta como un muestrario de imprenta: el color es el dato y cada muestra es una capa. Rechaza el gris neutro con un unico azul de acento y las tarjetas grises apiladas.

### OWN-WORLD

Tinta negra #14181c sobre cartulina #f4f1ea, la tinta de la entidad #0090b1 y su papel #c9edf5 como unico acento, el blanco del escudo. Componentes: hojas separadas por filetes de un pelo en vez de tarjetas, tiras de color en lugar de etiquetas largas, cifras en monoespaciada tabular alineadas a la derecha, y una sombra suave con desplazamiento (nunca dura). Sin esquinas redondeadas de tarjeta, sin iconos sueltos, sin chips de estado grises.

### STORY

El equipo abre Panel SIT y reconoce su propio material: el panel que va a exportar aparece sobre una hoja de muestra con su codigo, y la tira de inks de la entidad esta a un clic, sin copiar nada de la guia.

### FIRST VIEWPORT

Barra superior de tinta negra con el escudo de Marbella como marca a la izquierda, las herramientas en fila (Texto, Imagen, Deshacer, Rehacer, Abrir, Guardar) y Exportar en teal a la derecha; en el centro, la hoja de muestra con el PANEL 512x384 escalado y su codigo de tinta arriba; a la derecha, el inspector en tres hojas apiladas (Tamano del panel, Muestras de color, Capas). La accion primaria es Exportar y vive arriba a la derecha.

### FORM

Muestrario de color de imprenta (print swatch book). Posicion 5 de la lista propia. seed:bc4080f148d62155. Tintas #0090b1 #14181c #f4f1ea #c9edf5.

### FINISH

"unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"

## Raises

- Del metro: el color es material, la barra y el panel de control se tinen con la tinta activa en vez de gris neutro.
- Del manual: cada seccion del inspector es una hoja de color propia y la pila de capas se lee como un tab rail escalonado.
- Del wayfinding: las capas se ordenan como lineas de un diagrama, con un interchange en la capa activa y solo su corredor desplegado.
- De la cinta: el panel y su ficha de proyecto son dos mitades de un mismo objeto y las cifras se alinean a la derecha contra el margen.
- Del catalogo: la lista de capas usa tiras de color en vez de nombres largos, solo la capa activa se decodifica a color.
- De Ikeda: las medidas van en monoespaciada tabular apretada y los filetes de un pelo sustituyen a las tarjetas.

## Open decisions

- Si la guia de estilo entra como kit de marca (solo el escudo esta disponible hoy).
- Si el PANEL 512x384 es el unico formato o convive con otros.
