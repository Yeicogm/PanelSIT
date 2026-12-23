---
name: Panel SIT
description: Mesa de trabajo del taller para componer paneles con texto e imagenes y exportarlos al tamano exacto.
colors:
  tinta: "#14181c"
  cartulina: "#f4f1ea"
  papel-entidad: "#c9edf5"
  tinta-entidad: "#0090b1"
  tinta-entidad-texto: "#00718f"
  blanco: "#ffffff"
typography:
  ui:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 500
  cifras:
    fontFamily: "IBM Plex Mono, ui-monospace, monospace"
    fontSize: "14px"
    fontWeight: 400
  micro-label:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "11px"
    fontWeight: 600
    letterSpacing: "0.14em"
rounded:
  sm: "2px"
  md: "3px"
spacing:
  sm: "8px"
  md: "16px"
components:
  barra:
    backgroundColor: "{colors.tinta}"
    textColor: "{colors.cartulina}"
  exportar:
    backgroundColor: "{colors.tinta-entidad}"
    textColor: "{colors.tinta}"
    rounded: "{rounded.sm}"
    padding: "6px 12px"
  hoja-muestra:
    backgroundColor: "{colors.cartulina}"
    textColor: "{colors.tinta}"
  inspector:
    backgroundColor: "{colors.blanco}"
    textColor: "{colors.tinta}"
  campo-cifra:
    backgroundColor: "{colors.blanco}"
    textColor: "{colors.tinta}"
    typography: "{typography.cifras}"
---

# Design System: Panel SIT

## Overview

**Creative North Star: "La mesa de trabajo del taller"**

Panel SIT se presenta como el banco de trabajo de un taller de imprenta: una mesa de papel de la entidad, la hoja de muestra rotulada con su codigo de tinta y las herramientas de composicion al alcance de la mano. El mundo no es decorativo: el papel es el soporte, la tinta es el color y cada capa es una muestra que se puede levantar, medir y volver a colocar.

El mundo viene de la entidad: la tinta `#0090b1` y el papel `#c9edf5` estan tomados del escudo, que vive en `public/img/escudo-marbella.png` y aparece como marca en la barra. El color es el dato: la tira de muestras es el control principal del inspector y el color de fondo y del texto se eligen ahi, no en un selector generico.

Se rechaza el gris neutro con un unico azul de acento, las tarjetas grises apiladas, los numeros en sans-serif y las sombras duras. Se acepta el borde recto de la hoja troquelada, el filete de un pelo como unico separador y la cifra monoespaciada tabular alineada a la derecha.

**Key Characteristics:**
- El papel de la entidad como mesa, la cartulina como hoja de muestra, el blanco como panel.
- La tinta de la entidad como unico acento, jamas como gris con color.
- Filetes de un pelo en lugar de tarjetas; ninguna sombra salvo bajo la hoja.
- Cifras en tabular, alineadas a la derecha, con su unidad a la vista.
- Un solo momentotipografico: la muestra activa se levanta del resto.

## Colors

Tinta de imprenta sobre papel: la entity aporta el teal y su papel, el resto es cartulina y tinta negra.

### Primary

- **Tinta de la entidad** (#0090b1): el unico acento. Boton Exportar, estados activos inundados, marcas del inspector y cualquier elemento vivo. Sobre cartulina, usarla solo como fondo o con `#00718f` si es texto.
- **Tinta de la entidad en texto** (#00718f): la misma tinta oscurecida para rótulos sobre papel, donde el teal puro no alcanza el contraste AA.

### Neutral

- **Tinta** (#14181c): la barra superior y todo el texto de primer nivel. Sobre cartulina, 13:1.
- **Cartulina** (#f4f1ea): la hoja de muestra que rodea al panel y el papel de las piezas.
- **Papel de la entidad** (#c9edf5): la mesa de trabajo, el fondo del area de composicion.
- **Blanco** (#ffffff): el panel en si y el inspector, la superficie mas limpia.
- **Tinta suave** (#6f6a5f): texto secundario, 5:1 sobre cartulina y blanco.

### Named Rules

**La regla de la tinta unica.** Si un color no viene del escudo o de la cartulina, no entra. La mesa, la hoja y el panel son tres papeles, no tres colores de interfaz.

**La regla del estado inundado.** Un estado activo se inunda con la tinta de la entity: fondo teal, texto de tinta. Nunca un chip gris ni un borde de color.

## Typography

Dos voces, una para el texto y otra para las cifras.

- **Interfaz** (Archivo 400/500/700, autoalojada): etiquetas, botones y titulos. Micro-etiquetas en 11px con `letter-spacing: .14em` y versalitas: son rotulos de imprenta, no texto de cuerpo.
- **Cifras** (IBM Plex Mono 400/500, autoalojada): toda medida, Toda posicion y todo codigo de color. Tabular, alineado a la derecha contra el margen, con la unidad o el nombre al lado.
- El texto del panel es eleccion del usuario: nueve familias OFL autoalojadas (Archivo, Inter, Montserrat, Playfair Display, Bebas Neue, Lora, Roboto Mono, Kalam, Anton).

## Layout

- **Barra de tinta** arriba: escudo, marca, herramientas en fila, estado de guardado y Exportar a la derecha. La accion primaria vive alla.
- **Mesa** al centro: la hoja de muestra con el panel dentro y su rotulo (`PANEL 512x384` a la izquierda, `TINTA #0090B1` a la derecha) sobre una reticula de medidor de 48 px.
- **Inspector** a la derecha, 348 px, blanco, dividido en tres hojas por filetes: Tamano del panel, Muestras de color, Capas.
- En movil el inspector pasa a hoja inferior desplegable y la mesa ocupa el ancho.

## Elevation & Depth

**Una sola sombra suave bajo la hoja.** Todo lo demas es plano: los filetes de un pelo separan, el color tine.

- La hoja de muestra proyecta `0 12px 30px rgba(20,24,28,.18)`: es el unico elemento lifted de la pantalla.
- Ninguna tarjeta, ninguna sombra difusa de ambiente, ningun borde de color en un solo lado.
- La elevation se declara una vez: o filete o sombra, nunca las dos.

## Shapes

Rectos. La hoja es una hoja, no una tarjeta: radio 0 en hojas y chips, 2px en campos y botones, 3px como maximo en superficies MUI.

## Components

- **Barra superior**: fondo tinta, texto cartulina, botones sin borde; el activo se inunda de teal.
- **Hoja de muestra**: cartulina con filete, rotulo monoespaciado y la sombra unica.
- **Muestra de color**: cuadrado de 24x24 con borde de tinta al 35%, el color activo se levanta 3 px con sombra suave. Es el unico momento animado: 180 ms con `cubic-bezier(.2,.8,.3,1)`.
- **Campo de cifra**: sin caja, solo filete inferior; al enfocar el filete pasa a teal.
- **Fila de capa**: tira de tres muestras de color a la izquierda y el nombre; solo la capa activa decodifica su nombre a tinta completa.
- **Pipeta de color**: boton con icono de color; al activarse, el lienzo muestra el aviso "Modo pipeta" y el siguiente clic sobre la imagen elige el color que se volvera transparente.
- **Preset de tamano**: rectangulo con filete; el activo, tinta sólida con texto de cartulina.

## Do's and Don'ts

- **Do**: usa el papel de la entity (#c9edf5) y el escudo como referencias de color; el escudo manda en la barra.
- **Do**: escribe las medidas en tabular y alineadas a la derecha.
- **Do**: separa con filetes de un pelo y deja una sola sombra, la de la hoja.
- **Don't**: introduzcas grises de interfaz, tarjetas apiladas ni chips de estado.
- **Don't**: uses la tinta de la entity como texto sobre papel claro sin oscurecerla a #00718f.
- **Don't**: anadas sombras, uses esquinas redondeadas grandes ni esquinas de color en un solo lado.
- **Don't**: bajes el texto funcional de 11px: los micro-rotulos son de 11px con tracking amplio.
