# 02. Diseño

## Dirección

El estilo sigue la guía de diseño tipo Discord que dio el usuario.

- Fondo índigo oscuro en todas las pantallas.
- Blurple sólo en la acción principal y en el estado activo.
- Títulos gruesos en mayúsculas.
- Texto de lectura en un lila claro, no en blanco puro.
- Sin sombras. La profundidad sale del contraste entre fondo y tarjetas.
- Esquinas redondeadas de 12, 16 y 24 píxeles.

## Colores

Definidos en `src/comun/base.css`.

| Variable | Valor | Uso |
|---|---|---|
| `--cosmos` | `#0e0f2d` | Fondo de página |
| `--cosmos-luz` | `#1d2170` | Brillo superior del fondo |
| `--chrome` | `#23272a` | Campos de texto y avisos |
| `--blurple` | `#5865f2` | Acción principal y estado activo |
| `--blurple-claro` | `#8891f2` | Etiquetas y foco |
| `--verde` | `#57f287` | Aciertos, banco y conexión |
| `--naranja` | `#fda220` | Reloj y avisos |
| `--rojo` | `#de2761` | Errores y eliminación |
| `--rojo-claro` | `#ff8fb0` | Texto de error sobre fondo oscuro |
| `--blanco` | `#ffffff` | Títulos |
| `--niebla` | `#babcd9` | Texto de lectura |
| `--greyple` | `#99aab5` | Texto secundario |

## Tipografía

| Uso | Fuente |
|---|---|
| Títulos | Nunito 800 y 900, en mayúsculas |
| Texto | Inter 400, 500 y 700 |
| Reloj | DSEG7, estilo de display digital |

Las fuentes vienen en `assets/fuentes/` para que el juego no dependa de servicios externos.

## Pantallas

- **Panel:** dos columnas. A la izquierda el turno, la pregunta, la respuesta y los botones. A la derecha el reloj, la cadena, la bolsa y las estadísticas.
- **Pantalla de público:** pensada para verse de lejos. Cadena a la izquierda, reloj y pregunta al centro, avisos grandes abajo.
- **Celular:** una sola columna con botones grandes para el pulgar.

## Accesibilidad

- Contraste de texto de al menos 4.5 a 1.
- Botones de al menos 44 píxeles de alto.
- Foco visible con borde blurple claro.
- Aciertos y fallos se marcan con símbolo además del color.
- Se respeta la opción de movimiento reducido del sistema.

## Auditoría

Revisión de las tres pantallas con las cuatro skills de `.claude/skills/`.

### Herramientas y resultado

| Skill | Cómo se usó | Resultado |
|---|---|---|
| impeccable | Detector sobre las páginas en el navegador, a 1280 y a 390 píxeles | Un problema de contraste, corregido. Ahora sin hallazgos |
| hallmark | Revisión de HTML y CSS con `sloplint` | Varios hallazgos reales, corregidos. Ver abajo |
| ui-ux-pro-max | Búsquedas de guías para cada hallazgo | Confirmó contraste, regiones en vivo y títulos con acentos |
| taste-skill | Revisión de textos con `copy-lint` | Sin hallazgos. Su revisión de diseño es para sitios de marketing y no aplica a pantallas de juego |

### Corregido

- El texto de ejemplo de los campos tenía contraste de 3.3 a 1. Ahora usa `--greyple` y pasa de 4.5 a 1.
- El reloj del tablero se anunciaba en el lector de pantalla cada décima de segundo. Ahora no se anuncia.
- Seis colores y la fuente del reloj estaban escritos a mano. Ahora son variables en `:root`.
- Los títulos en mayúsculas tenían interlineado menor a 1 y los acentos chocaban con la línea de arriba. Ahora es 1.
- Los títulos reparten sus líneas de forma pareja con `text-wrap: balance`.
- Los espacios fuera de la escala de 4 píxeles ahora están en la escala.
- Cada página tiene su descripción para cuando se comparte el enlace.
- Los textos unidos con punto medio ahora usan comas, y los atajos del panel son una lista.
- `html` y `body` recortan el desborde horizontal.

### Se queda como está

- Etiquetas en mayúsculas con espaciado, como "RONDA 1". Hallmark prefiere minúsculas, pero es parte del estilo actual.
- Títulos en blanco puro. Lo pide la guía de diseño.
- Sello de Hallmark en el CSS. Sólo aplica a páginas creadas con Hallmark.
- Hallazgos de foco visible, movimiento reducido y estado activo en los CSS de cada pantalla. Están definidos en `base.css`; el revisor lee cada archivo por separado.
