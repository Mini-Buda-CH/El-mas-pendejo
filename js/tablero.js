// Vista del proyector: sólo lee el estado que guarda el panel (localStorage) y lo dibuja. Nunca muestra estadísticas.
const CLAVE = 'rmp-estado';
const $ = sel => document.querySelector(sel);
const esc = J.esc;
let s = null, ultimoEvento = null, ultimoSeg = null, timerDestello = null, qrDe = '', qrSvg = '';

function leer() {
  try { return JSON.parse(localStorage.getItem(CLAVE)); } catch { return null; }
}
const nom = id => esc(J.nombre(s, id));
const fmtReloj = ms => { const t = Math.ceil(ms / 1000); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };

function urlJugador() {
  const u = new URL('jugador.html', location.href);
  u.search = '';
  u.searchParams.set('sala', s.codigo);
  const srv = new URLSearchParams(location.search).get('servidor');
  if (srv) u.searchParams.set('servidor', srv);
  return u.href;
}

function cadena() {
  return `<ol class="cadena" aria-label="Cadena de dinero">${J.CADENA.slice().reverse().map((v, i) => {
    const k = J.CADENA.length - i;
    return `<li class="${k === s.eslabon ? 'actual' : k < s.eslabon ? 'subido' : ''}">${J.dinero(v)}</li>`;
  }).join('')}<li class="banco-ronda"><span>Banco</span>${J.dinero(s.bolsaRonda)}</li></ol>`;
}

function pregunta() {
  const p = s.pregunta || {};
  return `${p.categoria ? `<p class="etiqueta">${esc(p.categoria)}</p>` : ''}<p class="pregunta-grande">${esc(p.pregunta)}</p>`;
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
      return `<section class="lobby">
        <div class="qr qr-grande">${qrSvg}</div>
        <div>
          <p class="titular">Cámara mi niño, no se raje.</p>
          <p>Tómale foto papi, o si puedes escribir date.</p><p class="etiqueta">${esc(url.split('?')[0])}</p>
          <p class="codigo-sala">${esc(s.codigo)}</p>
          <ul class="chips">${s.jugadores.map(j => `<li>${esc(j.nombre)}</li>`).join('') || '<li class="vacio">Esperando a los posibles pendejos…</li>'}</ul>
        </div></section>`;
    }
    case 'ronda':
      return `<section class="escena-ronda">
        ${cadena()}
        <div class="centro">
          <p class="etiqueta">Ronda ${s.ronda}${J.vivos(s).length === 2 ? ' · vale doble' : ''}</p>
          <p class="reloj num" id="reloj">${fmtReloj(J.restanteMs(s, Date.now()))}</p>
          <p class="turno-grande">Turno de <strong>${nom(s.turno)}</strong></p>
          ${pregunta()}
        </div></section>`;
    case 'votacion': {
      const total = J.vivos(s).length, ya = s.ordenVotos.length;
      return `<section class="mensaje">
        <p class="titular">${esc(J.frase('votacion', s.ronda))}</p>
        <p>Vamos a ver a quién le faltó más ácido fólico.</p>
        <ul class="chips">${J.vivos(s).map(j => `<li class="${s.votos[j.id] ? 'listo' : ''}">${esc(j.nombre)} ${s.votos[j.id] ? '✓' : '…'}</li>`).join('')}</ul>
        <p class="etiqueta">${ya} de ${total} votos</p></section>`;
    }
    case 'revelando':
    case 'desempate': {
      const c = J.conteo(s), revelados = s.ordenVotos.slice(0, s.revelados), ult = revelados[revelados.length - 1];
      const tabla = `<ul class="conteo">${Object.keys(c).sort((a, b) => c[b] - c[a]).map(id =>
        `<li><span>${nom(id)}</span><strong aria-label="${c[id]} votos">${'●'.repeat(c[id])}</strong></li>`).join('')}</ul>`;
      return `<section class="mensaje">
        ${ult ? `<p class="voto-grande">${nom(ult)} vota por <strong>${nom(s.votos[ult])}</strong></p>` : '<p class="titular">Vamos a ver quién es Judas…</p>'}
        ${tabla}
        ${s.fase === 'desempate' ? `<p class="titular">Cámara mis ñeros, están igual de mensos.</p><p>El menos wey de ustedes decide quién se muere…</p>` : ''}
      </section>`;
    }
    case 'eliminado':
      return `<section class="mensaje adios">
        <p class="titular gigante">${nom(s.eliminado)}</p>
        <p class="titular">Tú eres el rival más pendejo…</p>
        <p class="titular gigante rojo">¡Adiós!</p></section>`;
    case 'eligeInicio':
      return `<section class="mensaje">
        <p class="titular">Ya vamos por la última vuelta, vamos mis niños.</p>
        <p class="duelo">${J.vivos(s).map(j => esc(j.nombre)).join(' <span>vs</span> ')}</p>
        <p>La vaquita es de <strong>${J.dinero(s.bolsa)}</strong>; el más ñero dice quién empieza… <strong>${nom(s.fuerte)}</strong></p></section>`;
    case 'final':
    case 'ganador': {
      const f = s.final;
      const filas = f.orden.map(id => {
        const r = f.r[id], n = Math.max(J.PREG_FINAL, r.length);
        return `<div class="fila-final ${s.fase === 'final' && s.turno === id ? 'activa' : ''}">
          <span class="nombre">${nom(id)}</span>
          <span class="bolitas">${Array.from({ length: n }, (_, i) =>
            `<i class="${r[i] === true ? 'ok' : r[i] === false ? 'no' : ''}" aria-label="${r[i] === true ? 'acierto' : r[i] === false ? 'fallo' : 'pendiente'}">${r[i] === true ? '✓' : r[i] === false ? '✕' : ''}</i>`).join('')}</span></div>`;
      }).join('');
      if (s.fase === 'ganador') {
        return `<section class="mensaje">
          <p class="titular gigante">${nom(s.ganador)}</p>
          <p class="titular">Bravo papi, te llevas <span class="verde">${J.dinero(s.bolsa)}</span></p>
          <p>Los alérgicos al conocimiento se van en 0. Por pendejos.</p>${filas}</section>`;
      }
      return `<section class="escena-final">
        <p class="etiqueta">Final · ${J.dinero(s.bolsa)}${f.i >= 2 * J.PREG_FINAL ? ' · muerte súbita' : ''}</p>
        ${filas}
        <p class="turno-grande">Turno de <strong>${nom(s.turno)}</strong></p>
        ${pregunta()}</section>`;
    }
  }
  return '';
}

// Destello de 2.5 s al marcar una respuesta, bancar o acabarse el tiempo.
function destello(ev) {
  const u = s.ultima;
  const textos = {
    acierto: u && `<p class="titular verde">✓ ${esc(u.respuesta)}</p><p>${esc(J.frase('acierto', ev.n))}</p>`,
    error: u && `<p class="titular rojo">✕ Era: ${esc(u.respuesta)}</p><p>${esc(J.frase('error', ev.n))}</p>`,
    banco: `<p class="titular verde">Banco ${J.dinero(ev.monto || 0)}</p><p>${esc(J.frase('banco', ev.n))}</p>`,
    tiempo: `<p class="titular rojo">¡Tiempo!</p><p>${esc(J.frase('tiempo', ev.n))}</p>`,
    meta: `<p class="titular verde">¡${J.dinero(J.META)}!</p><p>${esc(J.frase('meta', ev.n))}</p>`,
  };
  const html = textos[ev.tipo], el = $('#destello');
  clearTimeout(timerDestello);
  if (!html) { el.hidden = true; return; } // votos, eliminación y ganador tienen su propia pantalla
  el.innerHTML = html;
  el.className = 'destello ' + ev.tipo;
  el.hidden = false;
  timerDestello = setTimeout(() => { el.hidden = true; }, 2500);
}

function sonar(ev) {
  const mapa = { acierto: 'acierto', error: 'error', banco: 'banco', tiempo: 'error', meta: 'fanfarria', voto: 'voto', adios: 'adios', ganador: 'fanfarria', empate: 'voto' };
  if (mapa[ev.tipo]) Sonido[mapa[ev.tipo]]();
}

function pintar() {
  s = leer();
  if (!s) { $('#vista').innerHTML = '<section class="mensaje"><p class="titular">Abre el panel del conductor.</p></section>'; return; }
  const ev = s.evento || { n: 0 };
  if (ultimoEvento !== null && ev.n > ultimoEvento) { destello(ev); sonar(ev); }
  ultimoEvento = ev.n;
  $('#vista').innerHTML = vista();
  $('#bolsa').innerHTML = s.fase !== 'lobby' ? `<span>Bolsa</span> ${J.dinero(s.bolsa || 0)}` : '';
}

// Reloj y tic-tac de los últimos 10 segundos.
setInterval(() => {
  if (!s || !J.corriendo(s)) return;
  const ms = J.restanteMs(s, Date.now()), seg = Math.ceil(ms / 1000), r = $('#reloj');
  if (r) { r.textContent = fmtReloj(ms); r.classList.toggle('urgente', seg <= 10); }
  if (seg <= 10 && seg > 0 && seg !== ultimoSeg) Sonido.tic();
  ultimoSeg = seg;
}, 100);

const velo = $('#velo');
function activar() {
  Sonido.activar();
  if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {});
  velo.hidden = true;
}
velo.addEventListener('click', activar);
velo.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') activar(); });

window.addEventListener('storage', e => { if (e.key === CLAVE) pintar(); });
pintar();
