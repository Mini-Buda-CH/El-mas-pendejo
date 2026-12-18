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

// Si lo sacaron, ya no entra solo al reconectar
function olvidarLugar() {
  datos.nuevo = true;
  guardar(datos);
}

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
    if (m.fuera) olvidarLugar();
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
    <p class="titular">${J.texto('espectador')}</p>
    <p class="sub">${J.texto('espectadorSub')}</p>`;

  switch (v.fase) {
    case 'lobby':
      return `
        <p class="titular">${J.texto('dentro', { nombre: esc(v.nombre) })}</p>
        <p class="sub">${J.texto('dentroSub')}</p>
        <ul class="chips">
          ${v.jugadores.map(n => `<li>${esc(n)}</li>`).join('')}
        </ul>`;

    case 'ronda': {
      if (!v.vivo) return espectador;
      const turno = v.miTurno
        ? `
          <p class="titular gigante">${J.texto('teToca')}</p>
          <p class="sub">${J.texto('teTocaSub')}</p>`
        : `
          <p class="titular">Turno de ${esc(v.turnoDe)}</p>`;
      return `
        <p class="etiqueta">Ronda ${v.ronda} · en la cadena ${J.dinero(v.cadena)}</p>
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
          <p class="titular">${J.texto('yaVotaste')}</p>
          <p class="sub">${J.texto('yaVotasteSub')}</p>`;
      }
      return `
        <p class="titular">${J.texto('votar')}</p>
        <p class="sub">${J.texto('votarSub')}</p>
        <div class="opciones">
          ${v.opciones.map(o => btn('voto', o.id, esc(o.nombre))).join('')}
        </div>`;

    case 'revelando':
      return `
        <p class="titular">${J.texto('revelando')}</p>
        <p class="sub">${J.texto('revelandoSub')}</p>`;

    case 'desempate':
      if (v.opciones) {
        return `
          <p class="titular">${J.texto('empateCel')}</p>
          <p class="sub">${J.texto('empateDecides', { nombre: esc(v.nombre) })}</p>
          <div class="opciones">
            ${v.opciones.map(o => btn('desempate', o.id, J.texto('seMuere', { nombre: esc(o.nombre) }), 'peligro')).join('')}
          </div>`;
      }
      return `
        <p class="titular">${J.texto('empateCel')}</p>
        <p class="sub">${J.texto('loEjecuta', { nombre: esc(v.decideNombre) })}</p>`;

    case 'eliminado':
      if (v.soyEliminado) {
        return `
          <p class="titular gigante rojo">${J.texto('eliminado')}</p>
          <p class="titular gigante">${J.texto('adios')}</p>`;
      }
      return `
        <p class="titular">${J.texto('seMurio', { nombre: esc(v.eliminadoNombre) })}</p>
        <p class="sub">
          ${v.vivo ? J.texto('sobreviviste') : ''}
        </p>`;

    case 'eligeInicio':
      if (v.opciones) {
        const opcion = o =>
          o.nombre === v.nombre
            ? btn('inicio', o.id, J.texto('empiezoYo'))
            : btn('inicio', o.id, J.texto('empiezaOtro', { nombre: esc(o.nombre) }));
        return `
          <p class="titular">${J.texto('eresFuerte')}</p>
          <p class="sub">${J.texto('eligeSub', { bolsa: J.dinero(v.bolsa) })}</p>
          <div class="opciones">
            ${v.opciones.map(opcion).join('')}
          </div>`;
      }
      return `
        <p class="titular">La final</p>
        <p class="sub">${J.texto('decideOtro', { nombre: esc(v.decideNombre) })}</p>`;

    case 'final':
      if (!v.vivo) return espectador;
      if (v.miTurno) {
        return `
          <p class="titular gigante">${J.texto('vasFinal')}</p>
          <p class="sub">${J.texto('vasFinalSub')}</p>`;
      }
      return `
        <p class="titular">${J.texto('rifate', { nombre: esc(v.turnoDe) })}</p>
        <p class="sub">${J.texto('vaquita', { bolsa: J.dinero(v.bolsa) })}</p>`;

    case 'ganador':
      if (v.gane) {
        return `
          <p class="titular gigante verde">${J.texto('ganaste')}</p>
          <p class="titular">${J.dinero(v.bolsa)}</p>`;
      }
      return `
        <p class="titular">${J.texto('gano', { nombre: esc(v.ganadorNombre) })}</p>
        <p class="sub">${J.texto('perdisteSub')}</p>`;
  }
  return '';
}

function pintar(v) {
  if (v.fase === 'fuera') {
    olvidarLugar();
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
