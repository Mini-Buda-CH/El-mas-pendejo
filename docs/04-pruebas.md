# 04. Pruebas

## Pruebas de lógica

Prueban las reglas en `src/nucleo/juego.js` sin abrir ninguna página.
Requieren Node.js 18 o superior.

```powershell
node --test tests/juego.test.js
```

Cubren:

- Lectura de la hoja de preguntas con y sin categoría.
- Alta de jugadores, nombres repetidos, tope de 10 y reconexión por clave.
- Cadena, banco, meta de $25,000 y tiempo agotado.
- Estadísticas del más fuerte y del más pendejo.
- Votación, empate y desempate.
- Ronda de dos jugadores que vale doble.
- Final con fin anticipado y muerte súbita.
- Preguntas sin repetir y rebarajadas.
- Que la vista del celular no muestre respuestas, votos ajenos ni claves.

## Pruebas de navegador

Abren el panel, la pantalla de público y varios celulares en Chromium con Playwright.

| Archivo | Qué prueba |
|---|---|
| `tests/e2e/partida.js` | Una partida completa de 3 jugadores, con recarga de un celular y del panel |
| `tests/e2e/dos-jugadores.js` | Una partida de 2 jugadores, con la ronda doble y la final |
| `tests/e2e/sala-nueva.js` | El botón Sala nueva |
| `tests/e2e/intrusos.js` | Que nadie entre a media partida, que un celular no meta jugadores extra y que el formulario no se desborde |

### Cómo correrlas

1. Instala Playwright una vez:

```powershell
npm install --global playwright
```

```powershell
npx playwright install chromium
```

2. Sirve la carpeta del proyecto:

```powershell
py -m http.server 8000
```

3. En otra ventana levanta un servidor PeerJS local:

```powershell
npx peer --port 9000 --host 0.0.0.0
```

4. Indica a Node dónde quedó Playwright:

```powershell
$env:NODE_PATH = (npm root --global)
```

5. Corre cada prueba:

```powershell
node tests/e2e/partida.js
```

Variables opcionales:

| Variable | Valor por omisión | Para qué |
|---|---|---|
| `BASE` | `http://localhost:8000/` | Dirección del juego |
| `SERVIDOR` | `localhost:9000` | Servidor PeerJS |
| `CAPTURAS` | Carpeta temporal del sistema | Dónde guardar las capturas |

## Prueba a mano antes de jugar

- [ ] El panel muestra Sala abierta.
- [ ] La pantalla de público muestra el QR y el código.
- [ ] Un celular entra con el QR y aparece conectado en el panel.
- [ ] El reloj arranca y el banco funciona desde el celular.
- [ ] Se escucha el sonido en la pantalla de público.
