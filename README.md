# El rival más pendejo

Juego de fiesta de preguntas contra reloj en el que los jugadores se votan entre sí. Página estática, sin instalación:
el panel del conductor, un tablero para el proyector y el celular de cada jugador, conectados por P2P (WebRTC con PeerJS).

## Cómo se juega
1. Abre `index.html` (panel del conductor) en la compu.
2. Sube tu hoja de preguntas (.xlsx). **Descargar plantilla** baja el formato con una pregunta de ejemplo.
3. **Abrir tablero** y arrastra esa ventana al proyector. Haz clic en el tablero para activar sonido y pantalla completa.
4. Los jugadores escanean el QR (o entran a `jugador.html` y escriben el código de 4 letras) y ponen su nombre.
   Si alguien no tiene celular, agrégalo a mano en el panel: el conductor banca y vota por él.
5. **Empezar partida** (de 3 a 10 jugadores).

El código de sala se conserva hasta que aprietes **Sala nueva** en la sala de espera: eso genera código y QR nuevos
y borra la lista de jugadores (cada quien vuelve a escanear).

Teclas en el panel: `C` correcto · `X` incorrecto · `B` banco · `Espacio` arrancar/pausar reloj · `V` revelar voto ·
`N` siguiente ronda · `Z` deshacer.

La partida se guarda sola. Si el panel se recarga, conserva el código de sala y los celulares se reconectan solos;
si un celular se recarga, recupera a su jugador.

## Reglas
- Rondas = jugadores − 1. La primera dura 3:00 y cada una 10 s menos. El reloj arranca cuando el conductor lo indica.
- El conductor lee la pregunta (la respuesta sólo la ve él) y el jugador en turno contesta en voz alta.
- Cadena: $500 · $1,000 · $2,000 · $5,000 · $10,000 · $15,000 · $20,000 · $25,000. Cada acierto sube un eslabón;
  un error la rompe y lo no bancado se pierde.
- **¡Banco!**: el jugador en turno lo pide desde su celular (o el conductor con `B`) y lo acumulado pasa al banco de la ronda.
  Al llegar a $25,000 la ronda termina. Si se acaba el tiempo, lo que estaba en la cadena se pierde.
- Al final de cada ronda todos votan en secreto en su celular; el conductor revela los votos uno por uno en el tablero.
  Sale el más votado: *"Eres el rival más pendejo… ¡Adiós!"*. Empate: decide el más fuerte de la ronda desde su celular.
- Las estadísticas (más fuerte / más pendejo) sólo las ve el conductor. La siguiente ronda la empieza el más fuerte que siga vivo.
- La ronda de 2 jugadores vale doble y no tiene votación. El más fuerte elige quién empieza la final.
- Final: 5 preguntas alternadas a cada uno (termina antes si ya no se puede alcanzar); si empatan, muerte súbita por pares.
  El ganador se lleva toda la bolsa; los demás, nada.

## Formato de la hoja
Primera hoja con encabezados `Pregunta | Respuesta | Categoría`. La categoría es opcional y se muestra en el tablero.
Las preguntas salen al azar sin repetirse; si se acaban, se rebarajan y el panel avisa.

## Publicar en GitHub Pages
Los celulares necesitan abrir la página desde una URL, así que conviene publicarla:
1. Si el repo es privado, hazlo público o usa una cuenta con GitHub Pro.
2. **Settings → Pages → Build and deployment → Deploy from a branch**, rama `main`, carpeta `/ (root)`.
3. Abre `https://<usuario>.github.io/<repo>/` en la compu del conductor.

Requiere internet: el servidor público de PeerJS sólo presenta a los dispositivos; después los datos van directo entre ellos.

## Ejecutar en local (Windows, PowerShell)
```powershell
py -m http.server 8000
```
```powershell
Start-Process http://localhost:8000
```
Para que los celulares entren, todos en la misma Wi‑Fi y abre el panel con la IP de la compu (por ejemplo
`http://192.168.1.20:8000`), no con `localhost`, para que el QR apunte a una dirección que el celular alcance.

Sin internet: levanta tu propio servidor PeerJS (`npx peer --port 9000 --host 0.0.0.0`) y abre el panel con
`?servidor=IP-de-la-compu:9000` (por ejemplo `http://192.168.1.20:8000/?servidor=192.168.1.20:9000`). El QR ya incluye ese parámetro.

## Créditos
SheetJS (Apache 2.0), PeerJS (MIT), qrcode-generator de Kazuhiko Arase (MIT), fuentes DSEG7, Nunito e Inter (SIL OFL);
licencias en `vendor/` y `fonts/`.
