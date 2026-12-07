# 05. Mantenimiento

## Publicar en GitHub Pages

El juego se publica directo desde la rama, sin GitHub Actions.

1. El repo tiene que ser público, o la cuenta tiene que tener GitHub Pro.
2. En el repo entra a **Settings**, luego **Pages**.
3. En **Build and deployment** elige **Deploy from a branch**.
4. Rama `main` y carpeta `/ (root)`. Guarda.
5. Espera un par de minutos y abre `https://<usuario>.github.io/<repo>/`.

El archivo `.nojekyll` hace que Pages sirva los archivos tal cual, sin procesarlos.

Cada vez que subas cambios a `main`, Pages se actualiza solo.

## Montar el repo público con el ZIP

`el-rival-mas-pendejo-publico.zip` trae todo el proyecto salvo las herramientas de trabajo.

1. Crea un repo público vacío.
2. Descomprime el ZIP y sube el contenido de la carpeta `el-rival-mas-pendejo/` a la raíz.
3. Activa Pages como se explica arriba.

Para volver a generar el ZIP desde el repo privado:

```powershell
git archive --format=zip --prefix=el-rival-mas-pendejo/ -o el-rival-mas-pendejo-publico.zip HEAD -- . ":!.claude" ":!.impeccable" ":!el-rival-mas-pendejo-publico.zip"
```

## Jugar sin internet

PeerJS usa su servidor público sólo para presentar a los dispositivos.
Sin internet se puede usar un servidor PeerJS propio en la misma Wi‑Fi:

```powershell
npx peer --port 9000 --host 0.0.0.0
```

Abre el panel con el parámetro `servidor`, por ejemplo
`http://192.168.1.20:8000/?servidor=192.168.1.20:9000`.
El QR ya incluye ese parámetro.

## Seguridad

- Nadie entra a una partida que ya empezó, salvo los celulares que ya estaban.
- Un celular es un solo jugador.
- El panel valida todo lo que llega de los celulares.
- Riesgo que queda: si la compu del conductor se suspende un buen rato a media partida,
  alguien que conozca el código y modifique el juego podría ocupar la sala.
  Conviene que esa compu no se suspenda durante el juego.

## Herramientas de diseño

Las skills de auditoría de diseño están en `.claude/skills/` y no van en el ZIP público.

| Skill | Origen |
|---|---|
| ui-ux-pro-max | github.com/nextlevelbuilder/ui-ux-pro-max-skill |
| impeccable | github.com/pbakaus/impeccable |
| taste-skill | github.com/leonxlnx/taste-skill |
| hallmark | github.com/nutlope/hallmark |

## Pendientes

- [ ] Probar con el servidor público de PeerJS y celulares reales.
- [ ] Hoja con más preguntas.
