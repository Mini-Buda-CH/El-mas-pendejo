# 03. Desarrollo

## Cómo está armado

El juego es una página estática. No hay compilación ni servidor propio.

```
Panel (index.html)
  guarda la partida en el navegador
  manda a cada celular sólo su vista
        |                          |
   localStorage                 PeerJS
        |                          |
Pantalla de público          Celulares
(tablero.html)               (jugador.html)
```

- El **panel** es la única fuente de verdad. Aplica las reglas y guarda la partida.
- La **pantalla de público** corre en la misma compu y sólo lee lo que guarda el panel.
- Los **celulares** mandan lo que hace el jugador y dibujan lo que el panel les responde.

## Carpetas

| Carpeta | Contenido |
|---|---|
| `src/nucleo/` | `juego.js` con las reglas y `frases.js` con las frases del conductor. No usan la página. |
| `src/red/` | `red.js` con la conexión P2P del panel y de los celulares. |
| `src/panel/` | Lógica y estilos del panel. |
| `src/tablero/` | Lógica, sonidos y estilos de la pantalla de público. |
| `src/jugador/` | Lógica y estilos del celular. |
| `src/comun/` | Colores, fuentes, botones y cajas que comparten las tres pantallas. |

## Datos guardados

| Clave | Dónde | Contenido |
|---|---|---|
| `rmp-estado` | Navegador del panel | La partida completa, sin las preguntas |
| `rmp-preguntas` | Navegador del panel | Las preguntas cargadas |
| `rmp-estado-hist` | Navegador del panel | Copias para el botón Deshacer |
| `rmp-jugador` | Navegador del celular | Sala, nombre y clave del jugador |

## Mensajes entre celular y panel

Del celular al panel:

| Mensaje | Para qué |
|---|---|
| `unirse` | Entrar con nombre y clave |
| `banco` | Pedir banco en su turno |
| `voto` | Votar por otro jugador |
| `desempate` | Elegir a quién se elimina en un empate |
| `inicio` | Elegir quién empieza la final |

Del panel al celular:

| Mensaje | Para qué |
|---|---|
| `bienvenida` | Confirmar que entró |
| `vista` | Lo que debe mostrar la pantalla del celular |
| `error` | Explicar por qué no pudo entrar |
| `ping` | Latido para notar si el panel se cae |

El panel valida cada mensaje antes de aplicarlo.
Un celular nunca recibe respuestas, votos ajenos ni claves de otros.

## Cómo cambiar las frases

Edita `src/nucleo/frases.js`. Cada momento tiene una lista y el juego va rotando entre ellas.
Puedes agregar o quitar frases sin tocar nada más.

## Formato del código

- Una variable, propiedad, sentencia o elemento por línea.
- Una línea en blanco entre bloques y reglas.
- Comentarios sólo donde aclaran algo, cortos y sin símbolos de relleno.
- El formato se aplica con Prettier y la configuración de `.prettierrc.json`:

```powershell
npx prettier@3.3.3 --write "src/**/*.{js,css}" "*.html" "tests/**/*.js"
```

Prettier no queda como dependencia del proyecto. Se usa sólo cuando hace falta.
