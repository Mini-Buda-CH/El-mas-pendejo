// Sonidos hechos con Web Audio
// El navegador pide un clic antes de sonar
var Sonido = (function () {
  let ctx = null;
  function tono(f, inicio, dur, tipo = 'sine', vol = 0.25) {
    const t = ctx.currentTime + inicio;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = tipo;
    o.frequency.value = f;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(ctx.destination);
    o.start(t);
    o.stop(t + dur);
  }
  const si = fn => () => {
    if (ctx) fn();
  };
  return {
    activar() {
      ctx = ctx || new AudioContext();
      return ctx.resume();
    },
    acierto: si(() => {
      tono(880, 0, 0.15);
      tono(1320, 0.1, 0.4);
    }),
    error: si(() => {
      tono(110, 0, 0.7, 'sawtooth', 0.3);
      tono(117, 0, 0.7, 'square', 0.12);
    }),
    banco: si(() => {
      tono(660, 0, 0.12, 'triangle');
      tono(990, 0.08, 0.12, 'triangle');
      tono(1320, 0.16, 0.35, 'triangle');
    }),
    tic: si(() => tono(1800, 0, 0.05, 'square', 0.08)),
    voto: si(() => tono(220, 0, 0.25, 'triangle', 0.35)),
    adios: si(() => {
      [392, 330, 262].forEach((f, i) => tono(f, i * 0.28, 0.45, 'sawtooth', 0.18));
      tono(196, 0.84, 1.1, 'sawtooth', 0.2);
    }),
    fanfarria: si(() => {
      [523, 659, 784].forEach((f, i) => tono(f, i * 0.18, 0.4, 'triangle'));
      tono(1047, 0.54, 1.2, 'triangle', 0.3);
    }),
  };
})();
