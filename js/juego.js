(() => {
  const $ = id => document.getElementById(id);
  const CLAVES = Object.keys(PARTIDOS);
  const PARTIDA = "coincidis.partida";
  const RESULTADO = "coincidis.resultado";
  const SONIDO = "coincidis.sonido";
  const TOTAL = PREGUNTAS.length;

  // Si el navegador bloquea localStorage, la partida sigue en memoria.
  const memoria = {};
  function guardar(clave, valor) {
    memoria[clave] = valor;
    try { localStorage.setItem(clave, JSON.stringify(valor)); } catch (e) { return false; }
    return true;
  }
  function leer(clave) {
    try { return JSON.parse(localStorage.getItem(clave)); } catch (e) { return memoria[clave] ?? null; }
  }
  function borrar(clave) {
    delete memoria[clave];
    try { localStorage.removeItem(clave); } catch (e) { return false; }
    return true;
  }

  let estado = null;
  let enPausa = false;
  let ultimoCuadro = 0;
  let segundoVisto = null;
  let cuadro = 0;
  let avanceAutomatico = 0;
  let compartible = null;

  function sumar(respuestas) {
    const puntos = Object.fromEntries(CLAVES.map(c => [c, 0]));
    respuestas.forEach((r, i) => {
      if (r === null) return;
      const s = PREGUNTAS[i].a[r].score;
      CLAVES.forEach(c => { puntos[c] += s[c] || 0; });
    });
    return puntos;
  }

  function porcentajes(puntos) {
    const total = CLAVES.reduce((a, c) => a + puntos[c], 0);
    return Object.fromEntries(CLAVES.map(c => [c, total ? Math.round(puntos[c] / total * 100) : 0]));
  }

  function ganadores(puntos) {
    const max = Math.max(...CLAVES.map(c => puntos[c]));
    return CLAVES.filter(c => puntos[c] === max);
  }

  const unir = lista => lista.length < 2 ? lista.join("") : lista.slice(0, -1).join(", ") + " y " + lista[lista.length - 1];

  function crearBarras(contenedor) {
    contenedor.innerHTML = CLAVES.map(c => `
      <div class="barra" data-partido="${c}">
        <span class="nombre">${PARTIDOS[c].corto}</span>
        <div class="pista"><div class="relleno ${c}"></div></div>
        <span class="valor">0%</span>
      </div>`).join("");
  }

  function pintarBarras(contenedor, puntos) {
    const total = CLAVES.reduce((a, c) => a + puntos[c], 0);
    const pct = porcentajes(puntos);
    contenedor.querySelectorAll(".barra").forEach(b => {
      const c = b.dataset.partido;
      b.querySelector(".relleno").style.clipPath = `inset(0 ${100 - (total ? puntos[c] / total * 100 : 0)}% 0 0)`;
      b.querySelector(".valor").textContent = pct[c] + "%";
    });
  }

  function reiniciarAnimacion(nodo, clase) {
    nodo.classList.remove(clase);
    void nodo.offsetWidth;
    nodo.classList.add(clase);
  }

  function mostrar(seccion) {
    ["inicio", "juego", "resultado"].forEach(s => { $(s).hidden = s !== seccion; });
    document.body.classList.toggle("jugando", seccion === "juego");
    (seccion === "juego" ? $("barraJuego") : $("cabecera")).append($("btnSonido"));
    window.scrollTo(0, 0);
  }

  function partidaValida(p) {
    return p && Array.isArray(p.respuestas) && p.respuestas.length === TOTAL
      && p.respuestas.every((r, i) => r === null || (Number.isInteger(r) && r >= 0 && r < PREGUNTAS[i].a.length))
      && Number.isInteger(p.indice) && p.indice >= 0 && p.indice < TOTAL
      && typeof p.conReloj === "boolean"
      && (!p.conReloj || (Number.isFinite(p.restante) && p.restante > 0 && p.restante <= AJUSTES.segundosReloj * 1000));
  }

  function guardarPartida() {
    if (estado) guardar(PARTIDA, estado);
  }

  function verInicio() {
    frenar();
    estado = null;
    mostrar("inicio");
    const p = leer(PARTIDA);
    const sigue = partidaValida(p);
    $("btnSeguir").hidden = !sigue;
    $("btnTranqui").classList.toggle("principal", !sigue);
    if (sigue) {
      const reloj = p.conReloj ? `, quedan ${Math.ceil(p.restante / 1000)} s` : "";
      $("btnSeguir").textContent = `Seguir en la pregunta ${p.indice + 1}${reloj}`;
    }
    const r = leer(RESULTADO);
    const hayResultado = r && typeof r.texto === "string";
    $("anterior").hidden = !hayResultado && !sigue;
    $("anteriorTexto").textContent = (hayResultado ? `La última vez: ${r.texto}. ` : "")
      + "Tus respuestas se guardan solo en este dispositivo.";
  }

  function empezar(conReloj) {
    estado = { respuestas: Array(TOTAL).fill(null), indice: 0, conReloj, restante: conReloj ? AJUSTES.segundosReloj * 1000 : null };
    entrar();
  }

  function entrar() {
    enPausa = false;
    segundoVisto = null;
    mostrar("juego");
    $("reloj").hidden = !estado.conReloj;
    Sonido.pasar();
    verPregunta("entra");
    if (estado.conReloj) {
      pintarReloj();
      ultimoCuadro = performance.now();
      cuadro = requestAnimationFrame(latido);
    }
  }

  function frenar() {
    cancelAnimationFrame(cuadro);
    clearTimeout(avanceAutomatico);
  }

  function latido(ahora) {
    if (!estado || enPausa) return;
    estado.restante -= Math.max(0, ahora - ultimoCuadro);
    ultimoCuadro = ahora;
    if (estado.restante <= 0) {
      estado.restante = 0;
      pintarReloj();
      terminar(true);
      return;
    }
    pintarReloj();
    cuadro = requestAnimationFrame(latido);
  }

  function pintarReloj() {
    const s = Math.ceil(estado.restante / 1000);
    if (s === segundoVisto) return;
    const primero = segundoVisto === null;
    segundoVisto = s;
    const reloj = $("reloj");
    reloj.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
    const poco = s <= AJUSTES.avisoSegundos;
    reloj.classList.toggle("poco", poco);
    if (poco && s > 0) {
      reiniciarAnimacion(reloj, "golpe");
      Sonido.segundo();
    }
    if (!primero) guardarPartida();
  }

  function verPregunta(movimiento) {
    clearTimeout(avanceAutomatico);
    const p = PREGUNTAS[estado.indice];
    $("avance").textContent = `Pregunta ${estado.indice + 1} de ${TOTAL}`;
    $("avanceRelleno").style.transform = `scaleX(${(estado.indice + 1) / TOTAL})`;
    $("tema").textContent = p.tag;
    $("texto").textContent = p.q;
    $("opciones").replaceChildren(...p.a.map((o, i) => {
      const b = document.createElement("button");
      const marca = document.createElement("span");
      const texto = document.createElement("span");
      b.type = "button";
      b.className = "opcion";
      marca.className = "marca";
      marca.textContent = i + 1;
      marca.setAttribute("aria-hidden", "true");
      texto.textContent = o.t;
      b.append(marca, texto);
      b.addEventListener("click", () => elegir(i));
      return b;
    }));
    $("btnAtras").disabled = estado.indice === 0;
    pintarEleccion(false);
    const tarjeta = $("pregunta");
    tarjeta.classList.remove("entra", "vuelve");
    reiniciarAnimacion(tarjeta, movimiento);
    if (tarjeta.getBoundingClientRect().top < 0) window.scrollTo(0, 0);
    $("texto").focus({ preventScroll: true });
    guardarPartida();
  }

  function detalleSuma(opcion) {
    return CLAVES.filter(c => opcion.score[c]).map(c => `${PARTIDOS[c].corto} +${opcion.score[c]}`).join(", ");
  }

  function pintarEleccion(conGolpe) {
    const elegida = estado.respuestas[estado.indice];
    [...$("opciones").children].forEach((b, i) => {
      const si = i === elegida;
      b.classList.toggle("elegida", si);
      b.setAttribute("aria-pressed", si);
      if (si && conGolpe) reiniciarAnimacion(b, "golpe");
    });
    const meme = $("meme");
    const suma = $("suma");
    meme.classList.remove("visible");
    const ultima = estado.indice === TOTAL - 1;
    if (elegida === null) {
      suma.textContent = "Elegí una respuesta para seguir.";
    } else {
      const o = PREGUNTAS[estado.indice].a[elegida];
      const titulo = document.createElement("strong");
      titulo.textContent = "Esta respuesta suma";
      suma.replaceChildren(titulo, detalleSuma(o));
      meme.src = PARTIDOS[o.meme].meme;
      reiniciarAnimacion(meme, "visible");
    }
    $("btnSiguiente").textContent = ultima ? "Ver resultado" : "Siguiente";
    pintarBarras($("barrasJuego"), sumar(estado.respuestas));
  }

  function elegir(i) {
    if (!estado || enPausa || i >= PREGUNTAS[estado.indice].a.length) return;
    estado.respuestas[estado.indice] = i;
    guardarPartida();
    Sonido.elegir();
    if (navigator.vibrate) navigator.vibrate(12);
    pintarEleccion(true);
    clearTimeout(avanceAutomatico);
    if (estado.conReloj) avanceAutomatico = setTimeout(siguiente, AJUSTES.avanceAutomaticoMs);
  }

  function siguiente() {
    if (!estado || enPausa) return;
    if (estado.respuestas[estado.indice] === null) {
      Sonido.falta();
      reiniciarAnimacion($("suma"), "falta");
      return;
    }
    if (estado.indice === TOTAL - 1) {
      terminar(false);
      return;
    }
    estado.indice++;
    Sonido.pasar();
    verPregunta("entra");
  }

  function atras() {
    if (!estado || enPausa || estado.indice === 0) return;
    estado.indice--;
    Sonido.pasar();
    verPregunta("vuelve");
  }

  function pausar() {
    if (!estado || enPausa) return;
    enPausa = true;
    frenar();
    guardarPartida();
    $("pausaTexto").textContent = estado.conReloj
      ? `El reloj está frenado en ${Math.ceil(estado.restante / 1000)} segundos.`
      : "Tus respuestas quedan guardadas aunque salgas.";
    $("dlgPausa").showModal();
  }

  function reanudar() {
    $("dlgPausa").close();
    enPausa = false;
    if (estado.conReloj) {
      ultimoCuadro = performance.now();
      cuadro = requestAnimationFrame(latido);
    }
  }

  function terminar(porTiempo) {
    frenar();
    const respuestas = estado.respuestas;
    const contestadas = respuestas.filter(r => r !== null).length;
    estado = null;
    borrar(PARTIDA);
    Sonido.final();
    const puntos = sumar(respuestas);
    const pct = porcentajes(puntos);
    const gana = ganadores(puntos);
    const nombres = unir(gana.map(c => PARTIDOS[c].nombre));
    const previo = leer(RESULTADO);
    mostrar("resultado");
    $("aviso").textContent = "";

    const hay = contestadas > 0;
    compartible = hay ? { puntos, pct, gana, nombres } : null;
    ["btnIG", "btnWA", "btnX"].forEach(id => { $(id).hidden = !hay; });
    $("barrasResultado").hidden = !hay;
    document.querySelector(".sub").hidden = !hay;
    document.querySelector(".repaso").hidden = !hay;

    const detalle = [];
    if (porTiempo) detalle.push(hay ? `Se terminó el tiempo y respondiste ${contestadas} de ${TOTAL}.` : "Se terminó el tiempo antes de la primera respuesta.");
    if (hay) {
      $("resTitulo").textContent = gana.length > 1
        ? `Empate entre ${nombres}`
        : `Te alineás más con ${nombres}`;
      detalle.push(gana.length > 1 ? "Las opciones empatadas sumaron los mismos puntos." : `Se lleva el ${pct[gana[0]]}% de los puntos que sumaste.`);
      if (previo && typeof previo.texto === "string") detalle.push(`La vez anterior: ${previo.texto}.`);
      guardar(RESULTADO, { texto: gana.length > 1 ? `empate entre ${nombres}` : `${nombres}, ${pct[gana[0]]}%` });
    } else {
      $("resTitulo").textContent = "No llegaste a responder";
    }
    $("resDetalle").textContent = detalle.join(" ");

    $("resMemes").replaceChildren(...(hay ? gana : []).map(c => {
      const img = new Image();
      img.src = PARTIDOS[c].meme;
      img.alt = "";
      return img;
    }));

    $("repaso").replaceChildren(...PREGUNTAS.map((p, i) => {
      const li = document.createElement("li");
      const r = document.createElement("span");
      li.textContent = p.q;
      r.textContent = respuestas[i] === null ? "Sin responder" : `${p.a[respuestas[i]].t} (${detalleSuma(p.a[respuestas[i]])})`;
      li.append(r);
      return li;
    }));

    const barras = $("barrasResultado");
    crearBarras(barras);
    barras.querySelectorAll(".barra").forEach(b => b.classList.toggle("gana", hay && gana.includes(b.dataset.partido)));
    requestAnimationFrame(() => requestAnimationFrame(() => pintarBarras(barras, puntos)));
    $("resTitulo").focus({ preventScroll: true });
  }

  function textoCompartir() {
    const { gana, nombres } = compartible;
    const link = location.protocol.startsWith("http") ? " " + location.origin + location.pathname : "";
    const que = gana.length > 1 ? `empate entre ${nombres}` : `coincido más con ${nombres}`;
    return `Mi resultado del quiz pampeano: ${que}. ¡Hacé el tuyo!${link}`;
  }

  function renglones(ctx, texto, ancho) {
    const salida = [];
    let linea = "";
    texto.split(" ").forEach(palabra => {
      const prueba = linea ? linea + " " + palabra : palabra;
      if (linea && ctx.measureText(prueba).width > ancho) { salida.push(linea); linea = palabra; }
      else linea = prueba;
    });
    salida.push(linea);
    return salida;
  }

  function dibujarHistoria() {
    const { pct, puntos, gana, nombres } = compartible;
    const total = CLAVES.reduce((a, c) => a + puntos[c], 0);
    const letra = getComputedStyle(document.body).fontFamily;
    const lienzo = document.createElement("canvas");
    lienzo.width = 1080;
    lienzo.height = 1920;
    const ctx = lienzo.getContext("2d");
    ctx.fillStyle = "#0b1220";
    ctx.fillRect(0, 0, 1080, 1920);
    let y = 380;
    const escribir = (texto, tam, peso, color, alto) => {
      ctx.fillStyle = color;
      ctx.font = `${peso} ${tam}px ${letra}`;
      renglones(ctx, texto, 920).forEach(l => { ctx.fillText(l, 80, y); y += alto; });
    };
    escribir("¿Con quién coincidís de verdad?", 48, 600, "#a9b8cc", 60);
    y += 60;
    escribir(gana.length > 1 ? `Empate entre ${nombres}` : `Coincido más con ${nombres}`, 92, 800, "#e2e8f0", 106);
    y += 60;
    CLAVES.forEach((c, n) => {
      ctx.fillStyle = "#e2e8f0";
      ctx.font = `700 48px ${letra}`;
      ctx.fillText(PARTIDOS[c].corto, 80, y);
      ctx.textAlign = "right";
      ctx.fillText(pct[c] + "%", 1000, y);
      ctx.textAlign = "left";
      const largo = 920 * puntos[c] / total;
      ctx.fillStyle = "#1c2740";
      ctx.fillRect(80, y + 24, 920, 56);
      ctx.fillStyle = PARTIDOS[c].color;
      ctx.fillRect(80, y + 24, largo, 56);
      ctx.fillStyle = "rgba(0,0,0,.55)";
      const paso = [0, 36, 18][n];
      for (let x = paso; paso && x < largo; x += paso) ctx.fillRect(80 + x, y + 24, Math.min(6, largo - x), 56);
      y += 180;
    });
    escribir("Defender La Pampa", 44, 600, "#a9b8cc", 60);
    return new Promise(listo => lienzo.toBlob(listo, "image/png"));
  }

  async function compartirImagen() {
    const blob = await dibujarHistoria();
    const archivo = new File([blob], "resultado-quiz-pampa.png", { type: "image/png" });
    if (navigator.canShare && navigator.canShare({ files: [archivo] })) {
      try {
        await navigator.share({ files: [archivo] });
        return;
      } catch (e) {
        if (e.name === "AbortError") return;
      }
    }
    const a = document.createElement("a");
    a.download = archivo.name;
    a.href = URL.createObjectURL(blob);
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
    $("aviso").textContent = "Se descargó la imagen. Subila a tu historia desde la galería.";
  }

  function pintarSonido(activo) {
    Sonido.activar(activo);
    $("btnSonido").textContent = activo ? "Sonido: sí" : "Sonido: no";
    $("btnSonido").setAttribute("aria-pressed", activo);
  }

  $("btnSonido").addEventListener("click", () => {
    const activo = leer(SONIDO) === false;
    guardar(SONIDO, activo);
    pintarSonido(activo);
    Sonido.elegir();
  });
  $("btnTranqui").addEventListener("click", () => empezar(false));
  $("btnReloj").addEventListener("click", () => empezar(true));
  $("btnSeguir").addEventListener("click", () => {
    const p = leer(PARTIDA);
    if (!partidaValida(p)) { verInicio(); return; }
    estado = p;
    entrar();
  });
  $("btnBorrar").addEventListener("click", () => {
    borrar(PARTIDA);
    borrar(RESULTADO);
    verInicio();
  });
  $("btnAtras").addEventListener("click", atras);
  $("btnSiguiente").addEventListener("click", siguiente);
  $("btnPausa").addEventListener("click", pausar);
  $("btnReanudar").addEventListener("click", reanudar);
  $("btnSalir").addEventListener("click", () => { $("dlgPausa").close(); verInicio(); });
  $("dlgPausa").addEventListener("cancel", e => { e.preventDefault(); reanudar(); });
  $("btnOtra").addEventListener("click", verInicio);
  $("btnIG").addEventListener("click", compartirImagen);
  $("btnWA").addEventListener("click", () => window.open("https://wa.me/?text=" + encodeURIComponent(textoCompartir()), "_blank", "noopener"));
  $("btnX").addEventListener("click", () => window.open("https://twitter.com/intent/tweet?text=" + encodeURIComponent(textoCompartir()), "_blank", "noopener"));
  $("btnSumate").addEventListener("click", () => $("dlgSumate").showModal());
  $("btnCerrarSumate").addEventListener("click", () => $("dlgSumate").close());

  document.addEventListener("keydown", e => {
    if (!estado || enPausa || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    if (/^[1-9]$/.test(e.key)) elegir(Number(e.key) - 1);
    else if (e.key === "ArrowRight") siguiente();
    else if (e.key === "ArrowLeft") atras();
    else if (e.key === "Escape") { e.preventDefault(); pausar(); }
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && estado && estado.conReloj) pausar();
  });
  window.addEventListener("pagehide", guardarPartida);

  $("ayudaReloj").textContent = `Contra reloj tenés ${AJUSTES.segundosReloj} segundos y pasa solo a la pregunta que sigue. Podés volver atrás en los dos modos.`;
  $("redes").innerHTML = REDES.map(r => `
    <div class="red"><h3>${r.nombre}</h3><div>${r.links.map(([red, url]) =>
      `<a class="boton" target="_blank" rel="noopener" href="${url}">${red}</a>`).join("")}</div></div>`).join("");
  crearBarras($("barrasJuego"));
  pintarSonido(leer(SONIDO) !== false);
  CLAVES.forEach(c => { new Image().src = PARTIDOS[c].meme; });
  verInicio();
})();
