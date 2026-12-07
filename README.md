# El rival más pendejo

Juego de fiesta de preguntas contra reloj en el que los jugadores se votan entre sí.
Hay tres pantallas: el panel del conductor, la pantalla de público para el proyector
y el celular de cada jugador. Los celulares se conectan por P2P.

## Propósito

Jugar en grupo un concurso de preguntas con cadena de dinero, banco y votación secreta,
sin instalar nada y sin servidor propio.
Sólo hace falta una compu para el conductor, un proyector o pantalla y los celulares.

## Tecnologías

- HTML, CSS y JavaScript sin frameworks ni compilación.
- [PeerJS](https://peerjs.com/) para la conexión P2P con WebRTC.
- [SheetJS](https://sheetjs.com/) para leer la hoja de preguntas en Excel.
- [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) para el QR de la sala.
- Web Audio para los sonidos.
- Pruebas con `node --test` y Playwright.
- Publicación con GitHub Pages, sin GitHub Actions.

## Cómo ejecutarlo

### En línea

Publica el repo con GitHub Pages y abre la dirección en la compu del conductor.
Los pasos están en [docs/05-mantenimiento.md](docs/05-mantenimiento.md).

### En local

Sirve la carpeta con cualquier servidor de archivos. Con Python:

```powershell
py -m http.server 8000
```

Abre `http://IP-de-la-compu:8000` en la compu del conductor.
Usa la IP y no `localhost` para que el QR funcione en los celulares de la misma Wi‑Fi.

### Cómo se juega

1. Sube la hoja de preguntas en el panel. **Descargar plantilla** baja el formato.
2. **Abrir tablero** y pasa esa ventana al proyector.
3. Los jugadores escanean el QR y escriben su nombre.
4. **Empezar partida** con 2 a 10 jugadores.

Las reglas completas están en [docs/01-requerimientos.md](docs/01-requerimientos.md).

## Estructura

```
index.html            panel del conductor
tablero.html          pantalla de público
jugador.html          celular del jugador
src/
  nucleo/             reglas del juego y frases del conductor
  red/                conexión P2P
  panel/              lógica y estilos del panel
  tablero/            lógica, sonidos y estilos de la pantalla de público
  jugador/            lógica y estilos del celular
  comun/              estilos compartidos
assets/               fuentes e imágenes
vendor/               librerías de terceros
tests/                pruebas de lógica y de navegador
docs/                 documentación por fase
```

## Fases de desarrollo

| Fase | Documento |
|---|---|
| Requerimientos | [docs/01-requerimientos.md](docs/01-requerimientos.md) |
| Diseño | [docs/02-diseno.md](docs/02-diseno.md) |
| Desarrollo | [docs/03-desarrollo.md](docs/03-desarrollo.md) |
| Pruebas | [docs/04-pruebas.md](docs/04-pruebas.md) |
| Mantenimiento | [docs/05-mantenimiento.md](docs/05-mantenimiento.md) |

## Estado de tareas

- [x] Reglas del juego con cadena, banco, votación, desempate y final
- [x] Panel, pantalla de público y celulares conectados por P2P
- [x] Reconexión de celulares y del panel
- [x] Botón Sala nueva
- [x] Protección contra intrusos en la sala
- [x] Frases del conductor revisadas
- [x] Estructura por característica y formato del código
- [x] Auditoría de diseño con ui-ux-pro-max, impeccable, taste-skill y hallmark
- [ ] Prueba con el servidor público de PeerJS y celulares reales
- [ ] Hoja con más preguntas

## Créditos y licencias

- SheetJS, Apache 2.0. Licencia en `vendor/`.
- PeerJS, MIT. Licencia en `vendor/`.
- qrcode-generator de Kazuhiko Arase, MIT.
- Fuentes DSEG7, Nunito e Inter, SIL OFL. Licencias en `assets/fuentes/`.
- Código del juego bajo la licencia del archivo `LICENSE`.
