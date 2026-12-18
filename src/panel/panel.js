// Panel del conductor
// Guarda la partida y manda a cada celular sólo lo suyo
const CLAVE = 'rmp-estado';
const CLAVE_PREG = 'rmp-preguntas';
const CLAVE_HIST = 'rmp-estado-hist';
const $ = sel => document.querySelector(sel);
const esc = J.esc;

function leer(k) {
  try {
    return JSON.parse(localStorage.getItem(k));
  } catch {
    return null;
  }
}
const codigoNuevo = () =>
  Array.from({ length: 4 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ'[Math.floor(Math.random() * 24)]).join(
    '',
  );

let s = leer(CLAVE) || J.nuevaSala(codigoNuevo());
s.preguntas = leer(CLAVE_PREG) || [];
let hist = leer(CLAVE_HIST) || [];

// Si se recarga a media ronda, el reloj espera a que vuelvan los celulares
if (J.corriendo(s)) J.pausar(s, Date.now());

// Las preguntas se guardan aparte para no llenar el almacenamiento
const sinPreguntas = () => JSON.stringify(Object.assign({}, s, { preguntas: undefined }));
function guardar() {
  try {
    localStorage.setItem(CLAVE, sinPreguntas());
    localStorage.setItem(CLAVE_HIST, JSON.stringify(hist));
  } catch {
    hist = [];
    localStorage.setItem(CLAVE_HIST, '[]');
    localStorage.setItem(CLAVE, sinPreguntas());
  }
}
function guardarPreguntas() {
  try {
    localStorage.setItem(CLAVE_PREG, JSON.stringify(s.preguntas));
  } catch {
    $('#config-error').textContent =
      'La hoja es demasiado grande para guardarse; si recargas habrá que subirla otra vez.';
  }
}

// Aplica una acción, la guarda y avisa a todos
function accion(fn, deshacible = true) {
  const antes = sinPreguntas();
  if (fn() === false) return false;
  if (deshacible) {
    hist.push(antes);
    if (hist.length > 30) hist.shift();
  }
  guardar();
  pintar();
  difundir();
  return true;
}

function deshacer() {
  const h = hist.pop();
  if (!h) return;
  const actual = s;
  s = JSON.parse(h);
  J.conservarReloj(s, actual, Date.now());
  s.preguntas = actual.preguntas;
  guardar();
  pintar();
  difundir();
}

// Red
let intentosOcupado = 0;
const red = Red.anfitrion(s.codigo, alMensaje, (estado, detalle) => {
  if (estado === 'abierto') intentosOcupado = 0;
  if (estado === 'ocupado') {
    // Al recargar se reintenta el mismo código
    // Sólo una sala nueva y vacía cambia de código
    intentosOcupado++;
    if (s.fase === 'lobby' && !s.jugadores.some(j => j.token) && intentosOcupado > 2) {
      s.codigo = codigoNuevo();
      guardar();
      pintar();
      setTimeout(() => red.reabrir(s.codigo), 500);
    } else setTimeout(() => red.reabrir(), 3000);
  }
  pintarRed(estado, detalle);
  if (estado === 'conexiones') {
    pintar();
    difundir();
  }
});

function conectados() {
  const ids = new Set();
  red.conexiones().forEach(c => {
    if (c.jugador) ids.add(c.jugador);
  });
  return ids;
}

function difundir() {
  red.conexiones().forEach(c => {
    if (c.jugador) red.enviar(c, { tipo: 'vista', v: J.vistaJugador(s, c.jugador) });
  });
}

// Mensajes de los celulares. Todo se valida antes de aplicarlo
function alMensaje(c, m) {
  if (!m || typeof m !== 'object' || typeof m.tipo !== 'string') return;
  if (m.tipo === 'unirse') {
    // Un celular es un solo jugador
    if (c.jugador) return;
    const token = typeof m.token === 'string' ? m.token.slice(0, 64) : null;
    const r = J.agregarJugador(s, typeof m.nombre === 'string' ? m.nombre : '', token);
    if (r.error) {
      red.enviar(c, { tipo: 'error', texto: r.error });
      return;
    }
    c.jugador = r.jugador.id;
    red.enviar(c, { tipo: 'bienvenida', nombre: r.jugador.nombre });
    pintarRed('conexiones');
    guardar();
    pintar();
    difundir();
    return;
  }
  const id = c.jugador;
  const para = typeof m.para === 'string' ? m.para : '';
  if (!id) return;
  if (m.tipo === 'banco') accion(() => J.bancar(s, id, Date.now()));
  else if (m.tipo === 'voto') accion(() => J.votar(s, id, para));
  else if (m.tipo === 'desempate') accion(() => J.desempatar(s, id, para));
  else if (m.tipo === 'inicio') accion(() => J.elegirInicio(s, id, para));
}

function pintarRed(estado, detalle) {
  const el = $('#red-estado');
  const txt = {
    abierto: 'Sala abierta',
    conexiones: 'Sala abierta',
    ocupado: 'Abriendo sala…',
    error: 'Problema de red: ' + (detalle || ''),
  };
  if (txt[estado]) el.textContent = `${txt[estado]}, ${conectados().size} conectados`;
  el.className = 'pill ' + (estado === 'error' ? 'mal' : estado === 'ocupado' ? 'espera' : 'bien');
}

// Configuración
function urlJugador() {
  const u = new URL('jugador.html', location.href);
  u.search = '';
  u.searchParams.set('sala', s.codigo);
  const srv = new URLSearchParams(location.search).get('servidor');
  if (srv) u.searchParams.set('servidor', srv);
  return u.href;
}

let qrDe = '';
function pintarSala() {
  const url = urlJugador();
  $('#codigo').textContent = s.codigo;
  $('#enlace').href = url;
  $('#enlace').textContent = url;
  if (qrDe !== url) {
    const q = qrcode(0, 'M');
    q.addData(url);
    q.make();
    $('#qr').innerHTML = q.createSvgTag({ cellSize: 6, margin: 2, scalable: true });
    qrDe = url;
  }
  const on = conectados();
  const filaJugador = j => {
    const estado = j.token ? (on.has(j.id) ? 'on' : 'off') : 'manual';
    const texto = j.token ? (on.has(j.id) ? 'conectado' : 'desconectado') : 'sin celular';
    return `
      <li>
        <span class="punto ${estado}"></span>
        ${esc(j.nombre)}
        <span class="estado-con">${texto}</span>
        <button class="mini" data-quitar="${esc(j.id)}" aria-label="Quitar a ${esc(j.nombre)}">✕</button>
      </li>`;
  };
  $('#lista-jug').innerHTML =
    s.jugadores.map(filaJugador).join('') || '<li class="vacio">Todavía no entra nadie.</li>';
  const n = s.jugadores.length;
  const faltan = [];
  if (!s.preguntas.length) faltan.push('sube la hoja de preguntas');
  const resto = J.MIN_JUG - n;
  if (resto === 1) faltan.push('falta 1 jugador');
  if (resto > 1) faltan.push(`faltan ${resto} jugadores`);
  $('#iniciar').disabled = faltan.length > 0;
  $('#config-error').textContent = faltan.length ? 'Para empezar: ' + faltan.join(' y ') + '.' : '';
  $('#banco-info').textContent = s.preguntas.length
    ? `${s.preguntas.length} preguntas cargadas.`
    : 'Sin preguntas todavía.';
}

$('#subir').addEventListener('click', () => $('#archivo').click());
$('#archivo').addEventListener('change', async e => {
  const f = e.target.files[0];
  e.target.value = '';
  if (!f) return;
  let r;
  try {
    const wb = XLSX.read(await f.arrayBuffer());
    r = J.validarFilas(
      XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, defval: '' }),
    );
  } catch {
    r = { preguntas: [], errores: ['No se pudo leer el archivo. ¿Es un .xlsx?'] };
  }
  $('#banco-errores').innerHTML = r.errores.map(x => `<li>${esc(x)}</li>`).join('');
  if (r.preguntas.length) {
    s.preguntas = r.preguntas;
    guardarPreguntas();
  }
  pintarSala();
});

$('#plantilla').addEventListener('click', () => {
  const ws = XLSX.utils.aoa_to_sheet([
    J.ENCABEZADOS,
    [
      '¿Cómo se llama la primera novela publicada por Stephen King, en la que una adolescente con poderes telequinéticos se desquita de sus acosadores durante el baile de graduación?',
      'Carrie',
      'Literatura',
    ],
  ]);
  ws['!cols'] = [{ wch: 80 }, { wch: 24 }, { wch: 16 }];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Preguntas');
  XLSX.writeFile(wb, 'plantilla-rival-mas-pendejo.xlsx');
});

$('#form-agregar').addEventListener('submit', e => {
  e.preventDefault();
  const r = J.agregarJugador(s, $('#nombre-manual').value);
  if (r.error) {
    $('#config-error').textContent = r.error;
    return;
  }
  $('#nombre-manual').value = '';
  guardar();
  pintar();
});

$('#lista-jug').addEventListener('click', e => {
  const id = e.target.dataset.quitar;
  if (!id) return;
  red.conexiones().forEach(c => {
    if (c.jugador === id) {
      red.enviar(c, { tipo: 'error', texto: 'El conductor te sacó de la sala.', fuera: true });
      c.jugador = null;
    }
  });
  J.quitarJugador(s, id);
  guardar();
  pintar();
});

// Sala nueva con código y QR nuevos
$('#nueva-sala').addEventListener('click', () => {
  if (
    s.jugadores.length &&
    !confirm(
      '¿Abrir una sala nueva? Se borra la lista de jugadores y tendrán que escanear el código nuevo.',
    )
  )
    return;
  red.conexiones().forEach(c =>
    red.enviar(c, {
      tipo: 'error',
      texto: 'El conductor abrió una sala nueva. Escanea el código nuevo.',
      fuera: true,
    }),
  );
  const preguntas = s.preguntas;
  s = J.nuevaSala(codigoNuevo());
  s.preguntas = preguntas;
  hist = [];
  guardar();
  // Espera a que salga el aviso antes de cerrar
  setTimeout(() => red.reabrir(s.codigo), 300);
  pintarRed('ocupado');
  pintar();
});

$('#iniciar').addEventListener('click', () => {
  hist = [];
  accion(() => J.empezar(s, s.preguntas), false);
});
document
  .querySelectorAll('.abrir-tablero')
  .forEach(b =>
    b.addEventListener('click', () => window.open('tablero.html' + location.search, 'tablero')),
  );
$('#deshacer').addEventListener('click', deshacer);
$('#terminar').addEventListener('click', () => {
  if (confirm('¿Terminar la partida? Los jugadores se quedan en la sala para jugar otra.'))
    volverASala();
});

function volverASala() {
  const jugadores = s.jugadores.map(j => Object.assign(j, { vivo: true }));
  const preguntas = s.preguntas;
  s = J.nuevaSala(s.codigo);
  s.jugadores = jugadores;
  s.preguntas = preguntas;
  hist = [];
  guardar();
  pintar();
  difundir();
}

// Juego
const fmtReloj = ms => {
  const t = Math.ceil(ms / 1000);
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
};
const nom = id => esc(J.nombre(s, id));
const boton = (acc, texto, clase = '', extra = '') =>
  `<button data-acc="${acc}" class="${clase}" ${extra}>${texto}</button>`;

function bloquePregunta() {
  const p = s.pregunta || {};
  return `
    ${p.categoria ? `<p class="etiqueta">${esc(p.categoria)}</p>` : ''}
    <p class="pregunta">${esc(p.pregunta)}</p>
    <p class="respuesta"><span>Respuesta</span> ${esc(p.respuesta)}</p>
    ${s.aviso ? `<p class="aviso">${esc(s.aviso)}</p>` : ''}`;
}

function vistaPrincipal() {
  switch (s.fase) {
    case 'ronda': {
      const corre = J.corriendo(s);
      const textoBanco = `Banco ${J.dinero(J.valorCadena(s))} <kbd>B</kbd>`;
      const textoReloj = corre
        ? '⏸ Pausar <kbd>Espacio</kbd>'
        : '▶ Arrancar reloj <kbd>Espacio</kbd>';
      return `
        <p class="turno">Turno de <strong>${nom(s.turno)}</strong></p>
        ${bloquePregunta()}
        <div class="fila acciones">
          ${boton('bien', '✓ Correcto <kbd>C</kbd>', 'bien')}
          ${boton('mal', '✕ Incorrecto <kbd>X</kbd>', 'mal')}
          ${boton('banco', textoBanco, 'primario', s.eslabon ? '' : 'disabled')}
          ${boton('reloj', textoReloj, corre ? '' : 'primario')}
        </div>`;
    }
    case 'votacion': {
      const falta = J.faltanVotos(s);
      return `
        <h2>Votación</h2>
        <p>Cada quien vota en su celular. Si a alguien se le murió el celular, vota por él aquí.</p>
        <ul class="votantes">${J.vivos(s)
          .map(
            j => `
          <li><span>${esc(j.nombre)}</span>
          ${
            s.votos[j.id]
              ? '<span class="ok">✓ ya votó</span>'
              : `
            <select data-votante="${j.id}" aria-label="Voto de ${esc(j.nombre)}">
              <option value="">— vota por —</option>
              ${J.vivos(s)
                .filter(o => o.id !== j.id)
                .map(o => `<option value="${o.id}">${esc(o.nombre)}</option>`)
                .join('')}
            </select>`
          }</li>`,
          )
          .join('')}
        </ul>
        ${boton('revelar', 'Revelar primer voto <kbd>V</kbd>', 'primario', falta.length ? 'disabled' : '')}
        ${falta.length ? `<p class="nota">Faltan ${falta.length} votos.</p>` : ''}`;
    }
    case 'revelando':
      return `
        <h2>Votos</h2>
        <ol class="votos">${s.ordenVotos
          .slice(0, s.revelados)
          .map(de => `<li>${nom(de)} → <strong>${nom(s.votos[de])}</strong></li>`)
          .join('')}</ol>
        ${boton('revelar', 'Revelar siguiente voto <kbd>V</kbd>', 'primario')}`;
    case 'desempate':
      return `
        <h2>Empate</h2>
        <p>
          Decide <strong>${nom(s.fuerte)}</strong> (el más fuerte) desde su celular.
          Si no puede, elige tú:
        </p>
        <div class="fila">
          ${s.empatados
            .map(id => boton('desempate', `Eliminar a ${nom(id)}`, 'peligro', `data-id="${id}"`))
            .join('')}
        </div>`;
    case 'eliminado':
      return `
        <p class="frase-adios">${J.texto('adiosPanel', { nombre: nom(s.eliminado) })}</p>
        ${boton('ronda', 'Siguiente ronda <kbd>N</kbd>', 'primario')}`;
    case 'eligeInicio':
      return `
        <h2>Final</h2>
        <p>
          Bolsa: <strong>${J.dinero(s.bolsa)}</strong>.
          <strong>${nom(s.fuerte)}</strong> elige en su celular quién empieza.
          Si no puede, elige tú:
        </p>
        <div class="fila">
          ${J.vivos(s)
            .map(j => boton('inicio', `Empieza ${esc(j.nombre)}`, '', `data-id="${j.id}"`))
            .join('')}
        </div>`;
    case 'final':
      return `
        <p class="turno">Final · turno de <strong>${nom(s.turno)}</strong></p>
        ${bloquePregunta()}
        <div class="fila acciones">
          ${boton('bien', '✓ Correcto <kbd>C</kbd>', 'bien')}
          ${boton('mal', '✕ Incorrecto <kbd>X</kbd>', 'mal')}
        </div>`;
    case 'ganador':
      return `
        <p class="frase-adios">${nom(s.ganador)} gana ${J.dinero(s.bolsa)}.</p>
        <p>Los demás se van sin nada.</p>
        ${boton('otra', 'Jugar otra con los mismos', 'primario')}`;
  }
  return '';
}

function vistaLateral() {
  const total = Math.max(1, s.jugadores.length - 1);
  const doble = J.vivos(s).length === 2 && s.fase === 'ronda';
  const ronda = Math.min(s.ronda, total);
  let h = `<p class="etiqueta">Ronda ${ronda} de ${total}${doble ? ' · vale doble' : ''}</p>`;

  // Reloj y cadena
  if (s.fase === 'ronda') {
    const eslabon = (v, i) => {
      const k = J.CADENA.length - i;
      const clase = k === s.eslabon ? 'actual' : k < s.eslabon ? 'subido' : '';
      return `<li class="${clase}">${J.dinero(v)}</li>`;
    };
    h += `
      <p class="reloj num" id="reloj-panel">${fmtReloj(J.restanteMs(s, Date.now()))}</p>
      <ol class="cadena-mini">
        ${J.CADENA.slice().reverse().map(eslabon).join('')}
      </ol>
      <p>Bancado en la ronda: <strong>${J.dinero(s.bolsaRonda)}</strong></p>`;
  }

  // Marcador de la final
  if (s.fase === 'final' || s.fase === 'ganador') {
    const marcas = id => s.final.r[id].map(ok => (ok ? '✓' : '✕')).join(' ') || '—';
    h += s.final.orden.map(id => `<p><strong>${nom(id)}</strong> ${marcas(id)}</p>`).join('');
  }

  h += `<p>Bolsa total: <strong>${J.dinero(s.bolsa || 0)}</strong></p>`;

  // Estadísticas de la ronda
  if (s.stats && s.fase !== 'final' && s.fase !== 'ganador') {
    const ids = s.ranking && s.fase !== 'ronda' ? s.ranking : Object.keys(s.stats);
    const insignia = id => {
      if (id === s.fuerte) return ` <span class="insignia fuerte">${J.texto('masFuerte')}</span>`;
      if (id === s.debil) return ` <span class="insignia debil">${J.texto('masDebil')}</span>`;
      return '';
    };
    const fila = id => {
      const st = s.stats[id];
      return `
        <tr>
          <td>${nom(id)}${insignia(id)}</td>
          <td>${st.aciertos}</td>
          <td>${st.fallos}</td>
          <td>${J.dinero(st.bancado)}</td>
          <td>${J.dinero(st.perdido)}</td>
        </tr>`;
    };
    h += `
      <table class="stats">
        <caption>Estadísticas de la ronda (sólo tú las ves)</caption>
        <thead>
          <tr>
            <th scope="col">Jugador</th>
            <th scope="col">✓</th>
            <th scope="col">✕</th>
            <th scope="col">Bancó</th>
            <th scope="col">Perdió</th>
          </tr>
        </thead>
        <tbody>
          ${ids
            .filter(id => s.stats[id])
            .map(fila)
            .join('')}
        </tbody>
      </table>`;
  }
  return h;
}

function pintar() {
  const lobby = s.fase === 'lobby';
  $('#config').hidden = !lobby;
  $('#juego').hidden = lobby;
  if (lobby) {
    pintarSala();
    return;
  }
  $('#principal').innerHTML = vistaPrincipal();
  $('#lateral').innerHTML = vistaLateral();
  $('#deshacer').disabled = !hist.length;
}

function ejecutar(acc, id) {
  const ahora = Date.now();
  switch (acc) {
    case 'bien':
      return accion(() => J.marcar(s, true, undefined, ahora));
    case 'mal':
      return accion(() => J.marcar(s, false, undefined, ahora));
    case 'banco':
      return accion(() => J.bancar(s, undefined, ahora));
    case 'reloj':
      return accion(() => (J.corriendo(s) ? J.pausar(s, ahora) : J.reanudar(s, ahora)), false);
    case 'revelar':
      return accion(() => J.revelarVoto(s));
    case 'desempate':
      return accion(() => J.desempatar(s, 'conductor', id));
    case 'ronda':
      return accion(() => J.iniciarRonda(s));
    case 'inicio':
      return accion(() => J.elegirInicio(s, 'conductor', id));
    case 'otra':
      return volverASala();
  }
}

$('#principal').addEventListener('click', e => {
  const b = e.target.closest('button[data-acc]');
  if (b && !b.disabled) ejecutar(b.dataset.acc, b.dataset.id);
});
$('#principal').addEventListener('change', e => {
  const de = e.target.dataset.votante;
  if (de && e.target.value) accion(() => J.votar(s, de, e.target.value));
});

document.addEventListener('keydown', e => {
  // Una tecla sostenida cuenta una sola vez
  if (e.repeat) return;
  if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest('input, select, textarea')) return;
  if (s.fase === 'lobby') return;
  const k = e.key.toLowerCase();
  if (k === 'z') {
    e.preventDefault();
    deshacer();
    return;
  }
  const mapa = { c: 'bien', x: 'mal', b: 'banco', ' ': 'reloj', v: 'revelar', n: 'ronda' };
  if (!mapa[k]) return;
  if ((k === 'c' || k === 'x') && s.fase !== 'ronda' && s.fase !== 'final') return;
  if ((k === 'b' || k === ' ') && s.fase !== 'ronda') return;
  e.preventDefault();
  ejecutar(mapa[k]);
});

// Reloj. Sólo el panel decide cuándo se acaba el tiempo
setInterval(() => {
  if (!J.corriendo(s)) return;
  if (J.restanteMs(s, Date.now()) <= 0) accion(() => J.tiempoAgotado(s, Date.now()), false);
  else {
    const r = $('#reloj-panel');
    if (r) r.textContent = fmtReloj(J.restanteMs(s, Date.now()));
  }
}, 200);

// Guarda al abrir para que el tablero vea la sala
guardar();
pintar();
pintarRed('ocupado');
