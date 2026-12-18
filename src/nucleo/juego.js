// Reglas del juego
// No usa la página, así también corre en las pruebas
// Cada acción cambia el estado y devuelve true si se aplicó
(function (raiz) {
  const CADENA = [500, 1000, 2000, 5000, 10000, 15000, 20000, 25000];
  const META = 25000;
  const MIN_JUG = 2;
  const MAX_JUG = 10;
  const PREG_FINAL = 5;
  const MAX_NOMBRE = 20;
  const ENCABEZADOS = ['Pregunta', 'Respuesta', 'Categoría'];

  // Frases
  const FRASES =
    typeof module !== 'undefined' && module.exports ? require('./frases.js') : raiz.FRASES;
  const frase = (tipo, n) => {
    const l = FRASES[tipo] || [''];
    return l[Math.abs(n | 0) % l.length];
  };

  // Texto fijo con sus datos; los datos llegan ya escapados
  const texto = (clave, datos = {}) =>
    FRASES.pantalla[clave].replace(/\{(\w+)\}/g, (_, k) => datos[k]);

  const dinero = n => '$' + Math.round(n).toLocaleString('es-MX');
  const esc = t =>
    String(t == null ? '' : t).replace(
      /[&<>"']/g,
      c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    );

  // Lee las filas de la hoja. La primera fila son los encabezados
  function validarFilas(filas) {
    const preguntas = [];
    const errores = [];
    filas.slice(1).forEach((fila, i) => {
      const c = [0, 1, 2].map(k => (fila[k] == null ? '' : String(fila[k]).trim()));
      if (c.every(v => v === '')) return;
      const err = [];
      if (!c[0]) err.push('falta la pregunta');
      if (!c[1]) err.push('falta la respuesta');
      if (err.length) errores.push(`Fila ${i + 2}: ${err.join('; ')}`);
      else preguntas.push({ pregunta: c[0], respuesta: c[1], categoria: c[2] });
    });
    return { preguntas, errores };
  }

  function barajar(arr, rng) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function nuevaSala(codigo) {
    return {
      fase: 'lobby',
      codigo,
      jugadores: [],
      preguntas: [],
      mazo: [],
      pos: 0,
      ronda: 0,
      evento: { n: 0, tipo: '' },
    };
  }

  function evento(s, tipo, extra) {
    s.evento = Object.assign({ n: s.evento.n + 1, tipo }, extra);
  }

  const jug = (s, id) => s.jugadores.find(j => j.id === id);
  const vivos = s => s.jugadores.filter(j => j.vivo);
  const nombre = (s, id) => (jug(s, id) || {}).nombre || '';

  // Agrega un jugador o lo recupera por su clave
  function agregarJugador(s, nombreCrudo, token) {
    if (token) {
      const ya = s.jugadores.find(j => j.token === token);
      if (ya) return { jugador: ya };
    }
    const n = String(nombreCrudo == null ? '' : nombreCrudo)
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, MAX_NOMBRE);
    if (s.fase !== 'lobby') return { error: 'La partida ya empezó.' };
    if (!n) return { error: 'Escribe tu nombre.' };
    if (s.jugadores.length >= MAX_JUG) return { error: `Ya hay ${MAX_JUG} jugadores.` };
    if (s.jugadores.some(j => j.nombre.toLowerCase() === n.toLowerCase()))
      return { error: 'Ese nombre ya está tomado.' };
    const id = 'j' + (s.jugadores.reduce((m, j) => Math.max(m, +j.id.slice(1)), 0) + 1);
    const jugador = { id, nombre: n, token: token || null, vivo: true };
    s.jugadores.push(jugador);
    return { jugador };
  }

  function quitarJugador(s, id) {
    if (s.fase !== 'lobby') return false;
    const antes = s.jugadores.length;
    s.jugadores = s.jugadores.filter(j => j.id !== id);
    return s.jugadores.length < antes;
  }

  function siguientePregunta(s, rng) {
    if (s.pos >= s.mazo.length) {
      if (s.mazo.length) s.aviso = 'Se acabaron las preguntas: se rebarajaron y pueden repetirse.';
      s.mazo = barajar(
        s.preguntas.map((_, i) => i),
        rng,
      );
      s.pos = 0;
    }
    s.pregunta = s.preguntas[s.mazo[s.pos++]];
  }

  function empezar(s, preguntas, rng = Math.random) {
    if (s.fase !== 'lobby') return false;
    if (s.jugadores.length < MIN_JUG || s.jugadores.length > MAX_JUG) return false;
    if (!preguntas || !preguntas.length) return false;
    s.preguntas = preguntas;
    s.mazo = [];
    s.pos = 0;
    s.aviso = '';
    s.bolsa = 0;
    s.ranking = null;
    s.jugadores.forEach(j => {
      j.vivo = true;
    });
    iniciarRonda(s, rng);
    return true;
  }

  // La ronda empieza con el reloj en pausa
  function iniciarRonda(s, rng = Math.random) {
    if (s.fase !== 'lobby' && s.fase !== 'eliminado') return false;
    const v = vivos(s);
    s.ronda += 1;
    s.fase = 'ronda';
    s.eslabon = 0;
    s.bolsaRonda = 0;
    s.duracion = 180 - 10 * (s.ronda - 1);
    s.restante = s.duracion * 1000;
    s.finEn = null;
    s.stats = {};
    v.forEach(j => {
      s.stats[j.id] = { aciertos: 0, fallos: 0, bancado: 0, perdido: 0 };
    });
    s.votos = {};
    s.ordenVotos = [];
    s.revelados = 0;
    s.empatados = [];
    s.eliminado = null;
    s.fuerte = s.debil = null;
    s.ultima = null;
    // Empieza el más fuerte que siga vivo
    const inicio = (s.ranking || []).find(id => (jug(s, id) || {}).vivo);
    s.turno = inicio || v[0].id;
    siguientePregunta(s, rng);
    return true;
  }

  const restanteMs = (s, ahora) => (s.finEn == null ? s.restante : Math.max(0, s.finEn - ahora));
  const corriendo = s => s.fase === 'ronda' && s.finEn != null;

  function reanudar(s, ahora) {
    if (s.fase !== 'ronda' || s.finEn != null) return false;
    s.finEn = ahora + s.restante;
    s.restante = null;
    return true;
  }
  function pausar(s, ahora) {
    if (!corriendo(s)) return false;
    s.restante = Math.max(0, s.finEn - ahora);
    s.finEn = null;
    return true;
  }

  function siguienteTurno(s) {
    const v = vivos(s);
    const i = v.findIndex(j => j.id === s.turno);
    s.turno = v[(i + 1) % v.length].id;
  }

  const valorCadena = s => (s.eslabon ? CADENA[s.eslabon - 1] : 0);

  // Banco. Si lo pide un celular tiene que ser su turno
  function bancar(s, quien, ahora) {
    // Después de 0:00 ya no cuenta, se cierra la ronda
    if (ahora !== undefined && tiempoAgotado(s, ahora)) return true;
    if (s.fase !== 'ronda' || s.eslabon === 0) return false;
    if (quien && quien !== s.turno) return false;
    const monto = Math.min(valorCadena(s), META - s.bolsaRonda);
    s.bolsaRonda += monto;
    s.stats[s.turno].bancado += monto;
    s.eslabon = 0;
    if (s.bolsaRonda >= META) {
      evento(s, 'meta');
      finRonda(s);
    } else evento(s, 'banco', { monto });
    return true;
  }

  function marcar(s, ok, rng = Math.random, ahora) {
    // Después de 0:00 ya no cuenta, se cierra la ronda
    if (ahora !== undefined && tiempoAgotado(s, ahora)) return true;
    if (s.fase === 'final') return respuestaFinal(s, ok, rng);
    if (s.fase !== 'ronda') return false;
    const st = s.stats[s.turno];
    s.ultima = { respuesta: s.pregunta.respuesta, ok, quien: s.turno };
    if (ok) {
      st.aciertos++;
      s.eslabon = Math.min(s.eslabon + 1, CADENA.length);
      // Al llegar a la meta se banca sola y termina la ronda
      if (s.bolsaRonda + valorCadena(s) >= META) {
        st.bancado += META - s.bolsaRonda;
        s.bolsaRonda = META;
        s.eslabon = 0;
        evento(s, 'meta', { respuesta: s.ultima.respuesta, ok: true });
        finRonda(s);
        return true;
      }
      evento(s, 'acierto');
    } else {
      st.fallos++;
      st.perdido += valorCadena(s);
      s.eslabon = 0;
      evento(s, 'error');
    }
    siguienteTurno(s);
    siguientePregunta(s, rng);
    return true;
  }

  function tiempoAgotado(s, ahora) {
    if (!corriendo(s) || s.finEn > ahora) return false;
    evento(s, 'tiempo');
    finRonda(s);
    return true;
  }

  // Al deshacer se conserva el reloj de la ronda actual
  // Si la foto es de otra ronda, su reloj queda en pausa
  function conservarReloj(restaurado, actual, ahora) {
    if (restaurado.fase !== 'ronda') return;
    if (actual.fase === 'ronda' && actual.ronda === restaurado.ronda) {
      restaurado.finEn = actual.finEn;
      restaurado.restante = actual.restante;
      return;
    }
    if (restaurado.finEn !== null) {
      restaurado.restante = Math.max(0, restaurado.finEn - ahora);
      restaurado.finEn = null;
    }
  }

  // Ordena del más fuerte al más pendejo
  // Cuenta aciertos, luego lo bancado y luego lo perdido
  function finRonda(s) {
    s.eslabon = 0;
    s.restante = 0;
    s.finEn = null;
    const v = vivos(s);
    if (v.length === 2) s.bolsaRonda *= 2;
    s.bolsa += s.bolsaRonda;
    const st = id => s.stats[id];
    s.ranking = v
      .map(j => j.id)
      .sort(
        (a, b) =>
          st(b).aciertos - st(a).aciertos ||
          st(b).bancado - st(a).bancado ||
          st(a).perdido - st(b).perdido,
      );
    s.fuerte = s.ranking[0];
    s.debil = s.ranking[s.ranking.length - 1];
    s.fase = v.length === 2 ? 'eligeInicio' : 'votacion';
  }

  function votar(s, de, para) {
    if (s.fase !== 'votacion' || de === para || s.votos[de]) return false;
    const a = jug(s, de);
    const b = jug(s, para);
    if (!a || !b || !a.vivo || !b.vivo) return false;
    s.votos[de] = para;
    s.ordenVotos.push(de);
    return true;
  }

  const faltanVotos = s =>
    s.fase === 'votacion'
      ? vivos(s)
          .filter(j => !s.votos[j.id])
          .map(j => j.id)
      : [];

  function revelarVoto(s) {
    if (s.fase === 'votacion' && faltanVotos(s).length === 0) s.fase = 'revelando';
    if (s.fase !== 'revelando' || s.revelados >= s.ordenVotos.length) return false;
    s.revelados++;
    evento(s, 'voto');
    if (s.revelados === s.ordenVotos.length) resolverVotacion(s);
    return true;
  }

  function conteo(s) {
    const c = {};
    s.ordenVotos.slice(0, s.revelados).forEach(de => {
      c[s.votos[de]] = (c[s.votos[de]] || 0) + 1;
    });
    return c;
  }

  function resolverVotacion(s) {
    const c = conteo(s);
    const max = Math.max(...Object.values(c));
    const emp = Object.keys(c).filter(id => c[id] === max);
    if (emp.length === 1) return eliminar(s, emp[0]);
    s.empatados = emp;
    s.fase = 'desempate';
    evento(s, 'empate');
  }

  // Desempate. Decide el más fuerte o el conductor
  function desempatar(s, quien, elegido) {
    if (s.fase !== 'desempate' || (quien !== s.fuerte && quien !== 'conductor')) return false;
    if (!s.empatados.includes(elegido)) return false;
    eliminar(s, elegido);
    return true;
  }

  function eliminar(s, id) {
    jug(s, id).vivo = false;
    s.eliminado = id;
    s.fase = 'eliminado';
    evento(s, 'adios');
  }

  function elegirInicio(s, quien, primero, rng = Math.random) {
    if (s.fase !== 'eligeInicio' || (quien !== s.fuerte && quien !== 'conductor')) return false;
    const v = vivos(s).map(j => j.id);
    if (!v.includes(primero)) return false;
    const orden = [primero, v.find(id => id !== primero)];
    s.final = { orden, r: { [orden[0]]: [], [orden[1]]: [] }, i: 0 };
    s.fase = 'final';
    s.turno = primero;
    s.ultima = null;
    siguientePregunta(s, rng);
    return true;
  }

  function respuestaFinal(s, ok, rng) {
    const f = s.final;
    const [a, b] = f.orden;
    const quien = f.orden[f.i % 2];
    s.ultima = { respuesta: s.pregunta.respuesta, ok, quien };
    f.r[quien].push(!!ok);
    f.i++;
    evento(s, ok ? 'acierto' : 'error');
    const pts = id => f.r[id].filter(Boolean).length;
    const resta = id => Math.max(0, PREG_FINAL - f.r[id].length);
    let gana = null;
    if (f.i <= 2 * PREG_FINAL) {
      if (pts(a) + resta(a) < pts(b)) gana = b;
      else if (pts(b) + resta(b) < pts(a)) gana = a;
    } else if (f.i % 2 === 0 && pts(a) !== pts(b)) {
      // En muerte súbita se decide al cerrar cada par
      gana = pts(a) > pts(b) ? a : b;
    }
    if (gana) {
      s.ganador = gana;
      s.fase = 'ganador';
      evento(s, 'ganador', { respuesta: s.ultima.respuesta, ok: !!ok });
    } else {
      s.turno = f.orden[f.i % 2];
      siguientePregunta(s, rng);
    }
    return true;
  }

  // Vista de cada celular sin respuestas, votos ajenos ni claves
  function vistaJugador(s, id) {
    const yo = jug(s, id);
    if (!yo) return { fase: 'fuera' };
    const v = {
      fase: s.fase,
      nombre: yo.nombre,
      vivo: yo.vivo,
      ronda: s.ronda,
      bolsa: s.bolsa || 0,
      jugadores: s.jugadores.map(j => j.nombre),
    };
    if (s.fase === 'ronda') {
      v.miTurno = s.turno === id;
      v.turnoDe = nombre(s, s.turno);
      v.cadena = valorCadena(s);
      v.bolsaRonda = s.bolsaRonda;
      v.puedeBancar = v.miTurno && s.eslabon > 0;
    }
    if (s.fase === 'votacion' && yo.vivo) {
      v.yaVote = !!s.votos[id];
      v.opciones = vivos(s)
        .filter(j => j.id !== id)
        .map(j => ({ id: j.id, nombre: j.nombre }));
    }
    const decide = s.fuerte === id && yo.vivo;
    if (s.fase === 'desempate' || s.fase === 'eligeInicio') {
      v.decideNombre = nombre(s, s.fuerte);
      const ops = s.fase === 'desempate' ? s.empatados : vivos(s).map(j => j.id);
      if (decide) v.opciones = ops.map(e => ({ id: e, nombre: nombre(s, e) }));
    }
    if (s.fase === 'eliminado') {
      v.eliminadoNombre = nombre(s, s.eliminado);
      v.soyEliminado = s.eliminado === id;
    }
    if (s.fase === 'final') {
      v.miTurno = s.turno === id;
      v.turnoDe = nombre(s, s.turno);
    }
    if (s.fase === 'ganador') {
      v.ganadorNombre = nombre(s, s.ganador);
      v.gane = s.ganador === id;
    }
    return v;
  }

  const J = {
    CADENA,
    META,
    MIN_JUG,
    MAX_JUG,
    PREG_FINAL,
    MAX_NOMBRE,
    ENCABEZADOS,
    FRASES,
    frase,
    texto,
    dinero,
    esc,
    validarFilas,
    barajar,
    nuevaSala,
    agregarJugador,
    quitarJugador,
    empezar,
    iniciarRonda,
    restanteMs,
    corriendo,
    reanudar,
    conservarReloj,
    pausar,
    valorCadena,
    bancar,
    marcar,
    tiempoAgotado,
    votar,
    faltanVotos,
    revelarVoto,
    conteo,
    desempatar,
    elegirInicio,
    vistaJugador,
    jug,
    vivos,
    nombre,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = J;
  else raiz.J = J;
})(this);
