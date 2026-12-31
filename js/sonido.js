const Sonido = (() => {
  let ctx = null;
  let ruido = null;
  let activo = true;

  function preparar() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return false;
    if (!ctx) {
      ctx = new Audio();
      ruido = ctx.createBuffer(1, ctx.sampleRate * 0.1, ctx.sampleRate);
      const datos = ruido.getChannelData(0);
      for (let i = 0; i < datos.length; i++) datos[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === "suspended") ctx.resume();
    return true;
  }

  function golpe(frecuencia, dura, volumen, demora = 0) {
    if (!activo || !preparar()) return;
    const t = ctx.currentTime + demora;
    const fuente = ctx.createBufferSource();
    const filtro = ctx.createBiquadFilter();
    const nivel = ctx.createGain();
    fuente.buffer = ruido;
    filtro.type = "bandpass";
    filtro.frequency.value = frecuencia;
    filtro.Q.value = 1.2;
    nivel.gain.setValueAtTime(volumen, t);
    nivel.gain.exponentialRampToValueAtTime(0.0001, t + dura);
    fuente.connect(filtro).connect(nivel).connect(ctx.destination);
    fuente.start(t);
    fuente.stop(t + dura);
  }

  return {
    activar(valor) { activo = valor; },
    elegir() { golpe(420, 0.07, 0.7); golpe(1500, 0.025, 0.25); },
    pasar() { golpe(900, 0.05, 0.3); },
    falta() { golpe(180, 0.09, 0.8); },
    segundo() { golpe(2200, 0.02, 0.3); },
    final() { golpe(260, 0.09, 0.9); golpe(420, 0.09, 0.7, 0.14); golpe(700, 0.09, 0.6, 0.28); }
  };
})();
