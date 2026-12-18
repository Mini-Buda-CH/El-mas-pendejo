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
- Publicación con GitHub Pages, sin GitHub Actions.

### Cómo se juega

1. Sube la hoja de preguntas en el panel. **Descargar plantilla** baja el formato.
2. **Proyector** abre la pantalla de público. Pasa esa ventana al proyector.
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
docs/                 requerimientos
```

## Créditos y licencias

- SheetJS, Apache 2.0. Licencia en `vendor/`.
- PeerJS, MIT. Licencia en `vendor/`.
- qrcode-generator de Kazuhiko Arase, MIT.
- Fuentes DSEG7, Nunito e Inter, SIL OFL. Licencias en `assets/fuentes/`.
- Código del juego bajo la licencia del archivo `LICENSE`.
