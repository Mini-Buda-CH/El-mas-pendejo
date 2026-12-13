# 01. Requerimientos

## Objetivo

Un juego de fiesta inspirado en el formato de concurso de preguntas con eliminación por votos.
Nombre, textos y diseño son propios.

## Pantallas

| Pantalla | Archivo | Quién la usa |
|---|---|---|
| Panel del conductor | `index.html` | El conductor, en su compu |
| Pantalla de público | `tablero.html` | El público, en el proyector |
| Celular del jugador | `jugador.html` | Cada jugador, en su celular |

## Decisiones de la entrevista

- El celular sirve para votar en secreto y para pedir **¡Banco!** en su turno.
- Las respuestas se dicen en voz alta y el conductor marca bien o mal.
- Los celulares se conectan por P2P con PeerJS. Se entra con QR o con un código de 4 letras.
- De 2 a 10 jugadores.
- La pantalla de público muestra la pregunta y la categoría, pero no la respuesta.
- Las estadísticas de más fuerte y más pendejo sólo las ve el conductor.
- Los votos se revelan uno por uno en la pantalla de público.
- Tono sarcástico y con groserías. Las frases están en `src/nucleo/frases.js`.
- La partida se guarda sola y los celulares se reconectan solos.
- El código de sala sólo cambia con el botón **Sala nueva**.
- Un celular es un solo jugador y nadie entra a media partida.

## Reglas

### Rondas

- Hay tantas rondas como jugadores menos uno.
- La primera ronda dura 3:00 y cada una dura 10 segundos menos.
- El reloj arranca cuando el conductor lo indica.

### Cadena y banco

- Cadena: $500, $1,000, $2,000, $5,000, $10,000, $15,000, $20,000 y $25,000.
- Cada acierto sube un eslabón y un error rompe la cadena.
- El jugador en turno puede pedir **¡Banco!** y lo acumulado pasa al banco de la ronda.
- Al llegar a $25,000 la ronda termina.
- Si se acaba el tiempo, lo que estaba en la cadena sin bancar se pierde.

### Votación

- Al terminar la ronda todos votan en secreto desde su celular.
- El conductor revela los votos uno por uno.
- Sale el más votado con la frase "Tú eres el rival más pendejo… ¡Adiós!".
- Si hay empate, decide el más fuerte de la ronda desde su celular.
- La siguiente ronda la empieza el más fuerte que siga en juego.

### Final

- La ronda de dos jugadores vale doble y no tiene votación.
- Con 2 jugadores la partida es una sola ronda que vale doble y luego la final.
- El más fuerte elige quién empieza la final.
- Cinco preguntas alternadas para cada uno.
- Termina antes si uno ya no puede alcanzar al otro.
- Si empatan, sigue la muerte súbita por pares.
- El ganador se lleva toda la bolsa y los demás se van sin nada.

## Hoja de preguntas

- Primera hoja del archivo `.xlsx`.
- Encabezados `Pregunta`, `Respuesta` y `Categoría`. La categoría es opcional.
- Las preguntas salen al azar y sin repetirse.
- Si se acaban, se vuelven a barajar y el panel avisa.
- Hay un ejemplo en `tests/e2e/preguntas-ejemplo.xlsx`.
