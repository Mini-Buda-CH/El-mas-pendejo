// Pantalla del celular del jugador
// Manda al panel lo que hace el jugador y muestra lo que el panel le responde
const CLAVE = 'rmp-jugador';
const $ = sel => document.querySelector(sel);
const esc = J.esc;

function leer() {
  try {
    return JSON.parse(localStorage.getItem(CLAVE)) || {};
  } catch {
    return {};
  }
}
function guardar(d) {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(d));
  } catch {
    // Sin almacenamiento no hay reconexión automática
  }
}
const nuevoToken = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join(
    '',
  );

const params = new URLSearchParams(location.search);
let datos = leer();
const salaUrl = (params.get('sala') || '').toUpperCase().slice(0, 4);
if (salaUrl && salaUrl !== datos.sala)
  datos = { sala: salaUrl, nombre: datos.nombre || '', token: nuevoToken(), nuevo: true };
let cliente = null;
let dentro = false;
let eraMiTurno = false;

function mostrarFormulario(error) {
  dentro = false;
  $('#entrar').hidden = false;
  $('#vista').innerHTML = '';
  $('#sala').value = datos.sala || '';
  $('#nombre').value = datos.nombre || '';
  $('#error').textContent = error || '';
}

function conectar() {
  cliente = Red.cliente(datos.sala, unirse, alMensaje, estado => {
    const txt = {
      conectando: 'Conectando…',
      conectado: 'Conectado',
      'sin-sala': 'No encuentro la sala',
      error: 'Problema de red',
    };
    $('#estado').textContent = txt[estado] || estado;
    $('#estado').className =
      'pill ' + (estado === 'conectado' ? 'bien' : estado === 'conectando' ? 'espera' : 'mal');
  });
}

// Al conectar manda su clave para recuperar su lugar
function unirse() {
  if (datos.nombre && !datos.nuevo)
    cliente.enviar({ tipo: 'unirse', nombre: datos.nombre, token: datos.token });
}

function alMensaje(m) {
  if (!m || typeof m !== 'object') return;
  if (m.tipo === 'bienvenida') {
    dentro = true;
    datos.nombre = m.nombre;
    guardar(datos);
    $('#entrar').hidden = true;
  } else if (m.tipo === 'error') {
    mostrarFormulario(m.texto);
  } else if (m.tipo === 'vista' && dentro) {
    pintar(m.v);
  }
}

$('#entrar').addEventListener('submit', e => {
  e.preventDefault();
  const sala = $('#sala').value.trim().toUpperCase();
  const nombre = $('#nombre').value.trim();
  if (!/^[A-Z]{4}$/.test(sala)) {
    $('#error').textContent = 'El código son 4 letras.';
    return;
  }
  if (!nombre) {
    $('#error').textContent = 'Escribe tu nombre.';
    return;
  }
  if (cliente && sala !== datos.sala) {
    guardar({ sala, nombre, token: nuevoToken() });
    const u = new URL(location.href);
    u.searchParams.set('sala', sala);
    location.replace(u.href);
    return;
  }
  datos = { sala, nombre, token: datos.token || nuevoToken() };
  guardar(datos);
  $('#error').textContent = 'Entrando…';
  if (!cliente) conectar();
  else unirse();
});

// Vistas
const btn = (tipo, id, texto, clase = '') =>
  `<button class="opcion ${clase}" data-tipo="${tipo}" data-para="${esc(id)}">${texto}</button>`;

function contenido(v) {
  const espectador = `
    <p class="titular">Vete a dar una vuelta mi niño, ya aquí no juegas.</p>
    <p class="sub">Ponte en mute mi niño.</p>`;

  switch (v.fase) {
    case 'lobby':
      return `
        <p class="titular">Como dijo una fina dama, ya estás dentro ${esc(v.nombre)}.</p>
        <p class="sub">Aguante mi niño, ¿cuál es la prisa?</p>
        <ul class="chips">
          ${v.jugadores.map(n => `<li>${esc(n)}</li>`).join('')}
        </ul>`;

    case 'ronda': {
      if (!v.vivo) return espectador;
      const turno = v.miTurno
        ? `
          <p class="titular gigante">Vas</p>
          <p class="sub">Si quieres, banca antes de oír la pregunta.</p>`
        : `
          <p class="titular">Turno de ${esc(v.turnoDe)}</p>`;
      return `
        <p class="etiqueta">Ronda ${v.ronda}, en la cadena ${J.dinero(v.cadena)}</p>
        ${turno}
        <button class="banco" data-tipo="banco" ${v.puedeBancar ? '' : 'disabled'}>
          ¡Banco!
          <span>${J.dinero(v.cadena)}</span>
        </button>
        <p class="sub">Bancado en la ronda: ${J.dinero(v.bolsaRonda)}</p>`;
    }

    case 'votacion':
      if (!v.vivo) return espectador;
      if (v.yaVote) {
        return `
          <p class="titular">Ya estás papi</p>
          <p class="sub">Vamos a ver quién fue tu Judas mi niño…</p>`;
      }
      return `
        <p class="titular">¿Quién es el rival más pendejo?</p>
        <p class="sub">Tu voto es secreto, hasta que vayamos a fusilar a alguien.</p>
        <div class="opciones">
          ${v.opciones.map(o => btn('voto', o.id, esc(o.nombre))).join('')}
        </div>`;

    case 'revelando':
      return `
        <p class="titular">Vamos a ver cuántos te apuñalaron por la espalda…</p>
        <p class="sub">Mira la pantalla grande.</p>`;

    case 'desempate':
      if (v.opciones) {
        return `
          <p class="titular">Milagro mis niños, les faltan las mismas neuronas.</p>
          <p class="sub">${esc(v.nombre)} eres el más ñero; tú decides a quién le vas a dar el tiro de gracia.</p>
          <div class="opciones">
            ${v.opciones.map(o => btn('desempate', o.id, `Se muere ${esc(o.nombre)}`, 'peligro')).join('')}
          </div>`;
      }
      return `
        <p class="titular">Milagro mis niños, les faltan las mismas neuronas.</p>
        <p class="sub">Lo ejecuta ${esc(v.decideNombre)}.</p>`;

    case 'eliminado':
      if (v.soyEliminado) {
        return `
          <p class="titular gigante rojo">Tú eres el rival más pendejo…</p>
          <p class="titular gigante">¡Adiós!</p>`;
      }
      return `
        <p class="titular">Se murió ${esc(v.eliminadoNombre)}.</p>
        <p class="sub">
          ${v.vivo ? 'No inventes, mi niño, quién sabe cómo sobreviviste, ni morir sabes…' : ''}
        </p>`;

    case 'eligeInicio':
      if (v.opciones) {
        const opcion = o =>
          o.nombre === v.nombre
            ? btn('inicio', o.id, 'A los culos no les hacen corridos…')
            : btn('inicio', o.id, `Que se hunda primero ${esc(o.nombre)}`);
        return `
          <p class="titular">Eres el más ñero.</p>
          <p class="sub">¿Quién la bebe y quién la derrama por ${J.dinero(v.bolsa)}?</p>
          <div class="opciones">
            ${v.opciones.map(opcion).join('')}
          </div>`;
      }
      return `
        <p class="titular">La final</p>
        <p class="sub">${esc(v.decideNombre)} el más ñero, decide quién empieza.</p>`;

    case 'final':
      if (!v.vivo) return espectador;
      if (v.miTurno) {
        return `
          <p class="titular gigante">Vas papi</p>
          <p class="sub">Háblele con huevos…</p>`;
      }
      return `
        <p class="titular">${esc(v.turnoDe)} rífate…</p>
        <p class="sub">La vaquita es de ${J.dinero(v.bolsa)}</p>`;

    case 'ganador':
      if (v.gane) {
        return `
          <p class="titular gigante verde">Ganaste</p>
          <p class="titular">${J.dinero(v.bolsa)}</p>`;
      }
      return `
        <p class="titular">Ganó ${esc(v.ganadorNombre)}.</p>
        <p class="sub">Ya vimos que te faltó oxígeno al nacer mi niño…</p>`;
  }
  return '';
}

function pintar(v) {
  if (v.fase === 'fuera') {
    mostrarFormulario('Ya no estás en la sala. Vuelve a entrar.');
    return;
  }
  $('#vista').innerHTML =
    `<section class="pantalla ${v.vivo ? '' : 'fuera'}">${contenido(v)}</section>`;
  const toca = !!v.miTurno;
  if (toca && !eraMiTurno && navigator.vibrate) navigator.vibrate(200);
  eraMiTurno = toca;
}

$('#vista').addEventListener('click', e => {
  const b = e.target.closest('button[data-tipo]');
  if (!b || b.disabled) return;
  if (!cliente.enviar({ tipo: b.dataset.tipo, para: b.dataset.para })) {
    $('#estado').textContent = 'Sin conexión, reintenta';
    return;
  }
  // Evita dobles toques hasta que llegue la vista nueva
  $('#vista')
    .querySelectorAll('button')
    .forEach(x => {
      x.disabled = true;
    });
  b.classList.add('enviado');
});

// Entra solo si ya tiene nombre para esta sala
if (datos.sala && datos.nombre && !datos.nuevo) conectar();
else {
  mostrarFormulario();
  if (datos.sala) conectar();
}
