---
name: SGP Psicopedagogía
description: Sistema de gestión de información psicopedagógica para una Pyme; interfaz de trabajo diario para profesionales y administración.
colors:
  rosa-expediente: "#b8496f"
  rosa-expediente-oscuro: "#9e3b60"
  rosa-expediente-presionado: "#86324f"
  rosa-enlace: "#a13c63"
  lateral-rosa: "#fdf1f5"
  lateral-rosa-activo: "#f8dde8"
  lateral-rosa-presionado: "#f2cddc"
  edicion-fondo: "#fbe9f0"
  edicion-hover: "#f6d8e4"
  fondo-app: "#faf7f8"
  superficie: "#ffffff"
  superficie-suave: "#f6f2f4"
  superficie-hover: "#fbf6f8"
  informativo-fondo: "#f3f0f1"
  informativo-hover: "#e8e2e5"
  tinta: "#2b2328"
  tinta-suave: "#6a6065"
  tinta-tenue: "#7a6f74"
  deshabilitado: "#8f868a"
  borde-campo: "#8a7f84"
  borde-suave: "#e7dfe3"
  borde-rosado: "#ead6de"
  borde-boton: "#dccbd2"
  exito: "#05603a"
  exito-fondo: "#ecfdf3"
  exito-borde: "#a6dcbf"
  advertencia: "#93370d"
  advertencia-fondo: "#fffaeb"
  advertencia-borde: "#f5c26b"
  error: "#a33333"
  error-oscuro: "#8a2828"
  error-fondo: "#fdf5f5"
  error-borde: "#e2b4b4"
  info: "#1d4f86"
  info-fondo: "#eef4fb"
  info-borde: "#b6cde8"
typography:
  display:
    fontFamily: "'Atkinson Hyperlegible Next', system-ui, 'Segoe UI', Roboto, Arial, sans-serif"
    fontSize: "1.75rem"
    fontWeight: 600
    lineHeight: 1.2
  headline:
    fontFamily: "'Atkinson Hyperlegible Next', system-ui, 'Segoe UI', Roboto, Arial, sans-serif"
    fontSize: "1.3125rem"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "-0.01em"
  title:
    fontFamily: "'Atkinson Hyperlegible Next', system-ui, 'Segoe UI', Roboto, Arial, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 600
    lineHeight: 1.25
  body:
    fontFamily: "'Atkinson Hyperlegible Next', system-ui, 'Segoe UI', Roboto, Arial, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "'Atkinson Hyperlegible Next', system-ui, 'Segoe UI', Roboto, Arial, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 600
    lineHeight: 1.3
  meta:
    fontFamily: "'Atkinson Hyperlegible Next', system-ui, 'Segoe UI', Roboto, Arial, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 600
    lineHeight: 1.3
rounded:
  control: "8px"
  panel: "12px"
  pill: "999px"
spacing:
  "1": "4px"
  "2": "8px"
  "3": "12px"
  "4": "16px"
  "5": "20px"
  "6": "24px"
  "8": "32px"
  "10": "40px"
components:
  button-primary:
    backgroundColor: "{colors.rosa-expediente}"
    textColor: "{colors.superficie}"
    typography: "{typography.body}"
    rounded: "{rounded.control}"
    padding: "0 18px"
    height: "40px"
  button-primary-hover:
    backgroundColor: "{colors.rosa-expediente-oscuro}"
  button-primary-active:
    backgroundColor: "{colors.rosa-expediente-presionado}"
  button-secondary:
    backgroundColor: "{colors.superficie}"
    textColor: "{colors.tinta}"
    rounded: "{rounded.control}"
    padding: "0 18px"
    height: "40px"
  button-secondary-hover:
    backgroundColor: "{colors.lateral-rosa}"
    textColor: "{colors.rosa-expediente-oscuro}"
  button-edit:
    backgroundColor: "{colors.edicion-fondo}"
    textColor: "{colors.rosa-enlace}"
    rounded: "{rounded.control}"
    padding: "0 18px"
    height: "40px"
  button-info:
    backgroundColor: "{colors.informativo-fondo}"
    textColor: "{colors.tinta}"
    rounded: "{rounded.control}"
    padding: "0 18px"
    height: "40px"
  button-danger:
    backgroundColor: "{colors.superficie}"
    textColor: "{colors.error}"
    rounded: "{rounded.control}"
    padding: "0 18px"
    height: "40px"
  button-danger-hover:
    backgroundColor: "{colors.error}"
    textColor: "{colors.superficie}"
  button-destructive:
    backgroundColor: "{colors.error}"
    textColor: "{colors.superficie}"
    rounded: "{rounded.control}"
    padding: "0 18px"
    height: "40px"
  row-action:
    textColor: "{colors.rosa-enlace}"
    rounded: "6px"
    padding: "0 10px"
    height: "32px"
  row-action-hover:
    backgroundColor: "{colors.lateral-rosa}"
    textColor: "{colors.rosa-expediente-oscuro}"
  input:
    backgroundColor: "{colors.superficie}"
    textColor: "{colors.tinta}"
    typography: "{typography.body}"
    rounded: "{rounded.control}"
    padding: "8px 12px"
    height: "40px"
  panel:
    backgroundColor: "{colors.superficie}"
    rounded: "{rounded.panel}"
    padding: "20px"
  chip-success:
    backgroundColor: "{colors.exito-fondo}"
    textColor: "{colors.exito}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "2px 10px"
  chip-warning:
    backgroundColor: "{colors.advertencia-fondo}"
    textColor: "{colors.advertencia}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "2px 10px"
  chip-neutral:
    backgroundColor: "{colors.superficie-suave}"
    textColor: "{colors.tinta-suave}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "2px 10px"
  nav-item:
    textColor: "{colors.tinta}"
    rounded: "{rounded.control}"
    padding: "8px 12px"
    height: "40px"
  nav-item-active:
    backgroundColor: "{colors.lateral-rosa-activo}"
    textColor: "{colors.rosa-expediente-oscuro}"
---

# Design System: SGP Psicopedagogía

## Overview

**Creative North Star: "El expediente sereno"**

La interfaz funciona como un expediente bien llevado: ordenado, tranquilo y sin ruido, para que la atención quede en el caso del menor y no en la herramienta. Las superficies son blancas sobre un fondo apenas rosado. El rosado de la identidad se reserva para lo que importa: la acción principal, la sección en la que se está, el foco del teclado y la marca. Cada pantalla se lee de un vistazo: título, estado y acciones arriba; contenido en paneles con bordes finos debajo.

Es una interfaz de trabajo diario (modo Operate) para profesionales que no necesariamente dominan la informática. La densidad es moderada, la jerarquía tipográfica es estable y los estados (borrador, vigente, inactivo, PDF al día) se comunican con color y texto a la vez. Los componentes son claros y serenos: formas suaves, bordes finos y sombras mínimas. El color aparece al actuar o al mostrar un estado, nunca como decoración.

El sistema nació de los mockups del proyecto: paleta rosada, barra lateral tintada, paneles con encabezado. El rediseño conservó esa identidad y redujo su dosis. La regla rosada de 2 px que estaba bajo cada encabezado, panel y tabla quedó solo en la navegación activa y las pestañas.

**Key Characteristics:**
- Superficies blancas sobre fondo `fondo-app`, con bordes neutros de 1 px y radios de 12 px.
- Un solo acento (`rosa-expediente`) para acciones principales, selección y foco.
- Estados semánticos con fondo, borde y texto propios (éxito, advertencia, error, información).
- Una sola familia tipográfica de alta legibilidad, con escala fija y cifras tabulares.
- Barra lateral fija de la altura de la ventana; en celular y tablet vertical, menú desplegable.

## Colors

Neutros con un leve tinte rosado y un único acento; los estados usan su propia familia de colores.

### Primary
- **Rosa expediente** (`rosa-expediente`): botón principal, ítem de navegación activo (ícono), indicador de pestaña, foco del teclado, la sigla «SGP» y el cursor de texto. Con texto blanco tiene 4,98:1.
- **Rosa expediente oscuro** (`rosa-expediente-oscuro`): hover del botón principal, texto del ítem de navegación activo y de los títulos seleccionados.
- **Rosa enlace** (`rosa-enlace`): enlaces, acciones de fila y texto de los botones de edición (6,28:1 sobre blanco).

### Neutral
- **Tinta** (`tinta`): texto principal y títulos (14,4:1 sobre `fondo-app`).
- **Tinta suave** (`tinta-suave`): etiquetas de datos, encabezados de tabla, ayudas y metadatos (≥5,5:1 sobre blanco, `fondo-app` y `lateral-rosa`).
- **Tinta tenue** (`tinta-tenue`): marcadores de posición y numeración secundaria (4,8:1).
- **Fondo de la aplicación** (`fondo-app`): lienzo detrás de los paneles.
- **Superficie** (`superficie`) y **superficie suave** (`superficie-suave`): paneles, y luego encabezados de tabla, campos de solo lectura y apartados anidados.
- **Lateral rosa** (`lateral-rosa`): la barra lateral, el panel de marca del Login y los fondos de hover de las acciones.
- **Borde suave** (`borde-suave`): bordes de paneles, separadores de filas y divisores.
- **Borde de campo** (`borde-campo`): contorno de los campos de formulario (3,9:1, cumple el mínimo de 3:1 para controles).

### Named Rules
**The One Accent Rule.** El rosado solo marca acciones, selección, foco y marca. Un panel, una tabla o un separador nunca llevan borde rosado.

**The Two Signals Rule.** Ningún estado se comunica solo con color: el chip «Borrador» es ámbar y además dice «Borrador»; un error lleva ícono y texto.

## Typography

**Body Font:** Atkinson Hyperlegible Next (servida desde el proyecto, sin CDN; respaldo `system-ui, 'Segoe UI', Roboto, Arial`)

**Character:** una sola familia diseñada para la legibilidad. Distingue 0/O e I/l/1, algo útil en RUT, fechas y correos, y conserva un tono humano sin decoración. El cero con barra es parte de su identidad.

### Hierarchy
- **Display** (600, 1.75 rem): cifras de los indicadores del inicio y el título del Login.
- **Headline** (600, 1.3125 rem, -0.01 em): el título de cada pantalla, uno por página.
- **Title** (600, 1.0625 rem): títulos de panel y de ventana modal, en tipo de frase (sin mayúsculas sostenidas).
- **Body** (400, 0.9375 rem, interlineado 1.5): texto, celdas y controles.
- **Label** (600, 0.8125 rem): etiquetas de campo, encabezados de tabla, chips y ayudas.
- **Meta** (600, 0.75 rem): grupos de navegación y contadores de pestaña.

### Named Rules
**The Weight Carries Rank Rule.** El peso 700 se reserva para la sigla de marca. Títulos y énfasis usan 600, y el cuerpo usa 400, para que el peso vuelva a jerarquizar.

**The Tabular Rule.** Tablas, fechas, horas y cifras usan `font-variant-numeric: tabular-nums`.

## Layout

- **Estructura de escritorio:** barra lateral de 232 px fija, con `position: sticky` y alto `100dvh`, más el contenido a la derecha. La lista de navegación se desplaza por dentro si no cabe, y el bloque de cuenta con «Cerrar sesión» queda siempre visible abajo.
- **Celular y tablet vertical (menos de 1024 px):** la barra lateral se reemplaza por una barra superior fija de 56 px con el botón de menú. Ese botón abre la misma barra como cajón sobre el contenido.
- **Encabezado de pantalla:** altura mínima de 72 px, con la ruta de navegación sobre el título, un chip de estado junto al título y las acciones a la derecha. En celular las acciones bajan a una fila propia.
- **Ritmo:** escala de 4 px (4, 8, 12, 16, 20, 24, 32, 40).
  - 24 px entre paneles.
  - 20 px de relleno interno de panel (16 px en celular).
  - 32 px de margen lateral en escritorio.
- **Tablas de listados:** bajo los 768 px se apilan como tarjetas, una por fila, con la etiqueta de cada columna (`data-label`). La página nunca se desplaza de lado.
- **Puntos de corte:** 768 px (celular) y 1023 px (tablet vertical).

## Elevation & Depth

La profundidad es mínima y funcional. Los paneles descansan con una sombra ambiental casi imperceptible. Solo lo que flota sobre la página (ventanas modales, menú desplegable, avisos y listas de búsqueda) usa una sombra elevada. Los botones sólidos tienen una sombra tintada que crece al pasar el cursor.

### Shadow Vocabulary
- **Panel** (`box-shadow: 0 1px 2px rgba(43,35,40,.04), 0 2px 8px rgba(43,35,40,.04)`): paneles, tablas en tarjeta e indicadores.
- **Elevada** (`box-shadow: 0 4px 12px rgba(43,35,40,.08), 0 16px 40px rgba(43,35,40,.14)`): modales, cajón de navegación, avisos y desplegables.
- **Botón** (`box-shadow: 0 1px 2px rgba(110,30,60,.16), 0 2px 6px rgba(184,73,111,.18)`): botón principal en reposo.

### Named Rules
**The Flat Until It Floats Rule.** Un elemento solo se eleva si está sobre otro contenido. Las tarjetas dentro de tarjetas no existen.

## Shapes

- **Radios:** 8 px para controles (botones, campos, acciones de fila, ítems de navegación) y 12 px para contenedores (paneles, modales, avisos, tablas en tarjeta). Los chips y los filtros son píldoras.
- **Bordes:** siempre de 1 px. La única excepción es la zona de carga de archivos, con borde discontinuo de 1,5 px porque invita a soltar algo ahí.
- **Prohibiciones:** no hay franjas laterales gruesas de color en tarjetas, avisos ni ítems.

## Components

### Buttons
- **Shape:** esquinas suaves (8 px), 40 px de alto (44 px en celular), ícono de 18 px a 8 px del texto.
- **Primary:** relleno rosa expediente con texto blanco. En hover se oscurece y se eleva 1 px; al presionar baja y se oscurece más. Una sola acción principal por zona.
- **Secondary:** blanco con borde `borde-boton` y texto tinta. En hover toma fondo lateral rosa y borde rosado. Para Cancelar, Volver y la navegación.
- **Edición:** tonal rosado con texto `rosa-enlace`, para Editar, Editar ficha y Modificar.
- **Informativo:** tonal neutro, para Vista previa, Ampliar y Descargar.
- **Peligro:** blanco con borde y texto rojos; en hover se rellena de rojo.
- **Destructivo:** rojo sólido, solo para el botón que confirma una eliminación.
- **Focus:** anillo doble de 2 px (blanco y luego rosado) en todos los controles.
- **Carga:** un indicador giratorio reemplaza al ícono.
- **Disabled:** opacidad de 0,5, sin sombra ni elevación.
- **Acción de fila:** compacta (32 px), ícono de 16 px más texto, sin fondo en reposo y con fondo tonal en hover. Va en rojo si es destructiva.

### Chips
- **Style:** píldora con fondo, borde y texto del mismo tono semántico, en tamaño label.
- **Tonos de estado:** Vigente, Activo y PDF al día usan éxito. Borrador usa advertencia. Inactivo usa neutro. Administrador usa primario.
- **Filtros:** píldoras con `aria-pressed`. La activa toma fondo `lateral-rosa-activo` y borde rosado.

### Cards / Containers
- **Corner Style:** 12 px.
- **Background:** superficie blanca sobre `fondo-app`.
- **Shadow Strategy:** sombra de panel (ver Elevation & Depth).
- **Border:** 1 px `borde-suave`.
- **Internal Padding:** 20 px. El encabezado del panel mide 56 px y tiene su título en tamaño title, separado del cuerpo por una línea fina.

### Inputs / Fields
- **Style:** 40 px de alto (44 px en celular), fondo blanco, borde de 1 px `borde-campo` y radio de 8 px. La etiqueta va arriba, en tamaño label y color tinta.
- **Focus:** el borde pasa a rosado, con un halo de 3 px `lateral-rosa-activo`.
- **Error / Disabled:**
  - Error: borde rojo, fondo `error-fondo` y mensaje debajo en tamaño label.
  - Solo lectura y deshabilitado: fondo `superficie-suave`.
- **Selectores:** flecha propia, para que se vean iguales en todos los navegadores.

### Navigation
- **Barra lateral:** fondo `lateral-rosa`, marca arriba, ítems de 40 px con ícono de línea y un grupo «Administración» para las opciones de esa área.
- **Ítem activo:** fondo `lateral-rosa-activo` y texto e ícono rosados, sin franja lateral.
- **Cuenta:** avatar con iniciales, nombre y rol, más enlaces compactos a contraseña, datos profesionales y Cerrar sesión.
- **Celular:** cajón con fondo oscurecido. Se cierra con Escape, al tocar el fondo o al navegar, y mantiene el foco dentro mientras está abierto.

### Alerts and toasts
- **Alerta:** caja tonal con el ícono del tipo (éxito, advertencia, error, información) y el texto a su lado.
- **Aviso emergente:** tarjeta blanca elevada arriba a la derecha (arriba a todo el ancho en celular), con el ícono en un círculo tonal. Queda sobre cualquier ventana.

### Confirmation dialog
- **Composición:** ícono en un círculo tonal (advertencia roja si la acción es destructiva), título, mensaje y botones a la derecha (apilados en celular).
- **Foco:** el foco inicial va a «Cancelar».

## Do's and Don'ts

### Do:
- **Do** usar `Panel`, `EncabezadoPanel` y `CuerpoPanel` para todo bloque de contenido, con 24 px entre paneles.
- **Do** dar a cada pantalla su `EncabezadoPagina`, con ruta de navegación cuando hay un nivel superior y el chip de estado junto al título.
- **Do** poner las acciones de fila en `GrupoAcciones` con `BotonAccion` más ícono, y los «Ver» como `EnlaceAccion`.
- **Do** marcar las tablas de listados como apilables (`$apilable` y `data-label` en cada celda).
- **Do** tomar todo color, tamaño, radio y espacio de `styles/theme.js`.

### Don't:
- **Don't** poner bordes rosados de 2 px bajo encabezados, paneles o tablas: el rosado es para acciones, selección y foco.
- **Don't** usar franjas laterales de color de más de 1 px en tarjetas, avisos o ítems de lista.
- **Don't** usar caracteres (✓, ✕, ›, +) como íconos: usar `Icono`, de trazo 1,8 y `currentColor`.
- **Don't** escribir colores, tamaños de letra ni radios a mano en los componentes.
- **Don't** usar mayúsculas sostenidas en los títulos de sección.
- **Don't** cambiar la tipografía Helvetica de la vista previa del PDF: imita el documento que genera el servidor.
