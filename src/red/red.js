// Conexión entre el panel y los celulares con PeerJS
// El servidor de PeerJS sólo los presenta y los datos van directo
// Con el parámetro servidor se usa un servidor PeerJS propio
var Red = (function () {
  const PREFIJO = 'rmp-';

  function opciones() {
    const srv = new URLSearchParams(location.search).get('servidor');
    if (!srv) return {};
    const [host, port] = srv.split(':');
    return { host, port: +port || 9000, path: '/', secure: location.protocol === 'https:' };
  }

  // Anfitrión. Lo usa el panel
  function anfitrion(codigo, alMensaje, alCambio) {
    let peer;
    const conns = new Set();
    function abrir() {
      peer = new Peer(PREFIJO + codigo, opciones());
      peer.on('open', () => alCambio('abierto'));
      peer.on('connection', c => {
        c.on('open', () => {
          conns.add(c);
          alCambio('conexiones');
        });
        c.on('data', d => alMensaje(c, d));
        const fuera = () => {
          conns.delete(c);
          alCambio('conexiones');
        };
        c.on('close', fuera);
        c.on('error', fuera);
      });
      peer.on('disconnected', () =>
        setTimeout(() => {
          if (!peer.destroyed) peer.reconnect();
        }, 1500),
      );
      peer.on('error', e => {
        if (e.type === 'unavailable-id') {
          peer.destroy();
          alCambio('ocupado');
          return;
        }
        alCambio('error', e.type);
        // Un peer destruido no se recupera, se abre otro
        if (peer.destroyed) setTimeout(abrir, 3000);
      });
    }
    abrir();
    // Latido para que los celulares noten si el panel se cae
    setInterval(
      () =>
        conns.forEach(c => {
          if (c.open) c.send({ tipo: 'ping' });
        }),
      3000,
    );
    return {
      conexiones: () => conns,
      // Vuelve a abrir la sala con otro código si se pasa uno
      reabrir(nuevo) {
        if (nuevo) codigo = nuevo;
        conns.forEach(c => c.close());
        conns.clear();
        if (!peer.destroyed) peer.destroy();
        abrir();
      },
      enviar(c, m) {
        if (c.open) c.send(m);
      },
    };
  }

  // Cliente. Lo usa cada celular
  function cliente(codigo, alAbrir, alMensaje, alEstado) {
    let peer = null;
    let conn = null;
    let espera = 1000;
    let timer = null;
    let vigia = null;
    let ultimoDato = 0;

    // Sin latido en 8 segundos se reconecta
    setInterval(() => {
      if (conn && conn.open && Date.now() - ultimoDato > 8000) conn.close();
    }, 2000);

    function crearPeer() {
      peer = new Peer(opciones());
      // Al volver con el servidor sólo conecta si no hay una conexión viva
      peer.on('open', () => {
        if (!(conn && conn.open)) conectar();
      });
      peer.on('disconnected', reintentar);
      peer.on('error', e => {
        alEstado(e.type === 'peer-unavailable' ? 'sin-sala' : 'error', e.type);
        reintentar();
      });
    }

    function conectar() {
      const vieja = conn;
      conn = null;
      if (vieja) vieja.close();
      alEstado('conectando');
      const c = peer.connect(PREFIJO + codigo, { reliable: true });
      conn = c;
      clearTimeout(vigia);
      // Reintenta si la conexión no abre en 10 segundos
      vigia = setTimeout(() => {
        if (c === conn && !c.open) reintentar();
      }, 10000);
      // Las conexiones viejas ya no avisan nada
      c.on('open', () => {
        if (c !== conn) return;
        clearTimeout(vigia);
        ultimoDato = Date.now();
        espera = 1000;
        alEstado('conectado');
        alAbrir();
      });
      c.on('data', d => {
        if (c !== conn) return;
        ultimoDato = Date.now();
        if (!(d && d.tipo === 'ping')) alMensaje(d);
      });
      c.on('close', () => {
        if (c !== conn) return;
        alEstado('conectando');
        reintentar();
      });
      c.on('error', () => {
        if (c === conn) reintentar();
      });
    }

    function reintentar() {
      if (timer) return;
      timer = setTimeout(() => {
        timer = null;
        // Un peer destruido no se recupera, se crea otro
        if (peer.destroyed) crearPeer();
        else if (peer.disconnected) peer.reconnect();
        else if (!(conn && conn.open)) conectar();
      }, espera);
      espera = Math.min(espera * 2, 10000);
    }

    crearPeer();

    // Al desbloquear el celular reconecta de inmediato
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && !(conn && conn.open)) {
        espera = 1000;
        clearTimeout(timer);
        timer = null;
        reintentar();
      }
    });

    return {
      enviar(m) {
        if (conn && conn.open) {
          conn.send(m);
          return true;
        }
        return false;
      },
    };
  }

  return { anfitrion, cliente };
})();
