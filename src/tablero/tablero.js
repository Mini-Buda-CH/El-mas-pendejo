// Pantalla de público
// Sólo lee la partida que guarda el panel
const CLAVE = 'rmp-estado';
const $ = sel => document.querySelector(sel);
const esc = J.esc;
let s = null;
let ultimoEvento = null;
let ultimoSeg = null;
let timerDestello = null;
let qrDe = '';
let qrSvg = '';

function leer() {
  try {
    return JSON.parse(localStorage.getItem(CLAVE));
  } catch {
    return null;
  }
}
const nom = id => esc(J.nombre(s, id));
const fmtReloj = ms => {
  const t = Math.ceil(ms / 1000);
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
};

function urlJugador() {
  const u = new URL('jugador.html', location.href);
  u.search = '';
  u.searchParams.set('sala', s.codigo);
  const srv = new URLSearchParams(location.search).get('servidor');
  if (srv) u.searchParams.set('servidor', srv);
  return u.href;
}

function cadena() {
  const eslabon = (v, i) => {
    const k = J.CADENA.length - i;
    const clase = k === s.eslabon ? 'actual' : k < s.eslabon ? 'subido' : '';
    return `<li class="${clase}">${J.dinero(v)}</li>`;
  };
  return `
    <ol class="cadena" aria-label="Cadena de dinero">
      ${J.CADENA.slice().reverse().map(eslabon).join('')}
      <li class="banco-ronda">
        <span>Banco</span>
        ${J.dinero(s.bolsaRonda)}
      </li>
    </ol>`;
}

function pregunta() {
  const p = s.pregunta || {};
  const categoria = p.categoria ? `<p class="etiqueta">${esc(p.categoria)}</p>` : '';
  return `
    <div class="cuerpo">
      ${categoria}
      <p class="pregunta">${esc(p.pregunta)}</p>
    </div>`;
}

// Bolsa y jugadores que siguen, abajo de la pantalla
function pie() {
  const vivos = J.vivos(s)
    .map(j => esc(j.nombre))
    .join(', ');
  return `
    <p class="pie">
      <span>Bolsa <strong>${J.dinero(s.bolsa || 0)}</strong></span>
      <span>Vivos: ${vivos}</span>
    </p>`;
}

// Bolitas de aciertos y fallos de la final
function filasFinal() {
  const f = s.final;
  const bolita = valor => {
    if (valor === true) return '<i class="ok" aria-label="acierto">✓</i>';
    if (valor === false) return '<i class="no" aria-label="fallo">✕</i>';
    return '<i aria-label="pendiente"></i>';
  };
  const fila = id => {
    const r = f.r[id];
    const n = Math.max(J.PREG_FINAL, r.length);
    const activa = s.fase === 'final' && s.turno === id ? 'activa' : '';
    return `
      <div class="fila-final ${activa}">
        <span class="nombre">${nom(id)}</span>
        <span class="bolitas">
          ${Array.from({ length: n }, (_, i) => bolita(r[i])).join('')}
        </span>
      </div>`;
  };
  return `
    <div class="marcador">
      ${f.orden.map(fila).join('')}
    </div>`;
}

function vista() {
  switch (s.fase) {
    case 'lobby': {
      const url = urlJugador();
      if (qrDe !== url) {
        const q = qrcode(0, 'M');
        q.addData(url);
        q.make();
        qrDe = url;
        qrSvg = q.createSvgTag({ cellSize: 8, margin: 2, scalable: true });
      }
      const jugadores =
        s.jugadores.map(j => `<li>${esc(j.nombre)}</li>`).join('') ||
        `<li class="vacio">${J.texto('salaVacia')}</li>`;
      return `
        <section class="sala">
          <div class="qr">${qrSvg}</div>
          <div>
            <p class="etiqueta">${esc(url.split('?')[0])}</p>
            <p class="codigo-sala">${esc(s.codigo)}</p>
            <p class="frase-grande">${J.texto('salaTitulo')}</p>
            <p>${J.texto('salaFoto')}</p>
            <ul class="chips">
              ${jugadores}
            </ul>
          </div>
        </section>`;
    }

    case 'ronda': {
      const doble = J.vivos(s).length === 2 ? ' · vale doble' : '';
      return `
        <section class="escena">
          ${cadena()}
          <div class="centro">
            <div class="cabecera">
              <p class="etiqueta">Ronda ${s.ronda} · turno de ${nom(s.turno)}${doble}</p>
              <p class="reloj num" id="reloj" aria-live="off">${fmtReloj(J.restanteMs(s, Date.now()))}</p>
            </div>
            ${pregunta()}
            ${pie()}
          </div>
        </section>`;
    }

    case 'votacion': {
      const total = J.vivos(s).length;
      const ya = s.ordenVotos.length;
      const chip = j => {
        const voto = s.votos[j.id];
        return `<li class="${voto ? 'listo' : ''}">${esc(j.nombre)} ${voto ? '✓' : '…'}</li>`;
      };
      return `
        <section class="mensaje">
          <p class="titular">${esc(J.frase('votacion', s.ronda))}</p>
          <p>${J.texto('votacionSub')}</p>
          <ul class="chips">
            ${J.vivos(s).map(chip).join('')}
          </ul>
          <p class="etiqueta">${ya} de ${total} votos</p>
        </section>`;
    }

    case 'revelando':
    case 'desempate': {
      const c = J.conteo(s);
      const revelados = s.ordenVotos.slice(0, s.revelados);
      const ult = revelados[revelados.length - 1];
      const renglon = id => `
        <li>
          <span>${nom(id)}</span>
          <strong aria-label="${c[id]} votos">${'●'.repeat(c[id])}</strong>
        </li>`;
      const ultimo = ult
        ? `<p class="voto-grande">${nom(ult)} vota por <strong>${nom(s.votos[ult])}</strong></p>`
        : `<p class="titular">${J.texto('revelandoInicio')}</p>`;
      const empate =
        s.fase === 'desempate'
          ? `
            <p class="titular">${J.texto('empateTitulo')}</p>
            <p>${J.texto('empateSub')}</p>`
          : '';
      return `
        <section class="mensaje">
          ${ultimo}
          <ul class="conteo">
            ${Object.keys(c)
              .sort((a, b) => c[b] - c[a])
              .map(renglon)
              .join('')}
          </ul>
          ${empate}
        </section>`;
    }

    case 'eliminado':
      return `
        <section class="mensaje adios">
          <p class="titular gigante">${nom(s.eliminado)}</p>
          <p class="titular">${J.texto('eliminado')}</p>
          <p class="titular gigante rojo">${J.texto('adios')}</p>
        </section>`;

    case 'eligeInicio':
      return `
        <section class="mensaje">
          <p class="titular">${J.texto('finalTitulo')}</p>
          <p class="duelo">
            ${J.vivos(s)
              .map(j => esc(j.nombre))
              .join(' <span>vs</span> ')}
          </p>
          <p>
            ${J.texto('finalVaquita', {
              bolsa: `<strong>${J.dinero(s.bolsa)}</strong>`,
              nombre: `<strong>${nom(s.fuerte)}</strong>`,
            })}
          </p>
        </section>`;

    case 'final': {
      const subita = s.final.i >= 2 * J.PREG_FINAL ? ' · muerte súbita' : '';
      return `
        <section class="escena-final">
          <div class="cabecera">
            <p class="etiqueta">Final · turno de ${nom(s.turno)}${subita}</p>
          </div>
          ${filasFinal()}
          ${pregunta()}
          ${pie()}
        </section>`;
    }

    case 'ganador':
      return `
        <section class="mensaje">
          <p class="titular gigante">${nom(s.ganador)}</p>
          <p class="titular">${J.texto('ganadorTitulo', { bolsa: `<span class="verde">${J.dinero(s.bolsa)}</span>` })}</p>
          <p>${J.texto('ganadorSub')}</p>
          ${filasFinal()}
        </section>`;
  }
  return '';
}

// Aviso corto al marcar una respuesta, bancar o acabarse el tiempo
function destello(ev) {
  const u = s.ultima;
  const aviso = (titulo, color, tipo) => `
    <p class="titular ${color}">${titulo}</p>
    <p>${esc(J.frase(tipo, ev.n))}</p>`;
  const textos = {
    acierto: u && aviso(`✓ ${esc(u.respuesta)}`, 'verde', 'acierto'),
    error: u && aviso(`✕ Era: ${esc(u.respuesta)}`, 'rojo', 'error'),
    banco: aviso(`Banco ${J.dinero(ev.monto || 0)}`, 'verde', 'banco'),
    tiempo: aviso('¡Tiempo!', 'rojo', 'tiempo'),
    meta: aviso(
      ev.respuesta ? `✓ ${esc(ev.respuesta)}<br>¡${J.dinero(J.META)}!` : `¡${J.dinero(J.META)}!`,
      'verde',
      'meta',
    ),
    ganador:
      ev.respuesta &&
      (ev.ok
        ? aviso(`✓ ${esc(ev.respuesta)}`, 'verde', 'acierto')
        : aviso(`✕ Era: ${esc(ev.respuesta)}`, 'rojo', 'error')),
  };
  const html = textos[ev.tipo];
  const el = $('#destello');
  clearTimeout(timerDestello);
  // Votos y eliminación tienen su propia pantalla
  if (!html) {
    el.hidden = true;
    return;
  }
  el.innerHTML = html;
  const color = ev.tipo === 'ganador' ? (ev.ok ? 'acierto' : 'error') : ev.tipo;
  el.className = 'destello ' + color;
  el.hidden = false;
  timerDestello = setTimeout(() => {
    el.hidden = true;
  }, 2500);
}

function sonar(ev) {
  const mapa = {
    acierto: 'acierto',
    error: 'error',
    banco: 'banco',
    tiempo: 'error',
    meta: 'fanfarria',
    voto: 'voto',
    adios: 'adios',
    ganador: 'fanfarria',
    empate: 'voto',
  };
  if (mapa[ev.tipo]) Sonido[mapa[ev.tipo]]();
}

function pintar() {
  s = leer();
  if (!s) {
    $('#vista').innerHTML =
      '<section class="mensaje"><p class="titular">Abre el panel del conductor.</p></section>';
    return;
  }
  const ev = s.evento || { n: 0 };
  if (ultimoEvento !== null && ev.n > ultimoEvento) {
    destello(ev);
    sonar(ev);
  }
  ultimoEvento = ev.n;
  $('#vista').innerHTML = vista();
}

// Reloj y tictac de los últimos 10 segundos
setInterval(() => {
  if (!s || !J.corriendo(s)) return;
  const ms = J.restanteMs(s, Date.now());
  const seg = Math.ceil(ms / 1000);
  const r = $('#reloj');
  if (r) {
    r.textContent = fmtReloj(ms);
    r.classList.toggle('urgente', seg <= 10);
  }
  if (seg <= 10 && seg > 0 && seg !== ultimoSeg) Sonido.tic();
  ultimoSeg = seg;
}, 100);

const velo = $('#velo');
function activar() {
  Sonido.activar();
  if (document.documentElement.requestFullscreen)
    document.documentElement.requestFullscreen().catch(() => {});
  velo.hidden = true;
}
velo.addEventListener('click', activar);
velo.addEventListener('keydown', e => {
  if (e.key === 'Enter' || e.key === ' ') activar();
});

window.addEventListener('storage', e => {
  if (e.key === CLAVE) pintar();
});
pintar();
