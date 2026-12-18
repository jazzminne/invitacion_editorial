(() => {
  "use strict";
  const E = window.EVENTO;
  const $ = (id) => document.getElementById(id);
  const $$ = (sel, raiz = document) => [...raiz.querySelectorAll(sel)];
  const html = document.documentElement;
  const espera = (ms) => new Promise((r) => setTimeout(r, ms));

  // Animaciones solo si GSAP cargó y el teléfono no pide movimiento reducido
  const animar = html.classList.contains("anim") && !!window.gsap && !!window.ScrollTrigger;
  if (!animar) html.classList.remove("anim");
  if (animar) gsap.registerPlugin(ScrollTrigger);
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";

  // ---------- ¿Quién abrió la invitación? ----------
  const codigo = new URLSearchParams(location.search).get("i");
  const invitado = E.invitados.find((g) => g.codigo === codigo) || null;
  const varios = invitado ? invitado.lugares > 1 : false;

  // ---------- Utilidades ----------
  const [n1, n2] = E.novios;
  const inicio = new Date(E.inicio);
  const fin = new Date(E.fin);
  const dd = (n) => String(n).padStart(2, "0");
  const zona = (() => {
    const m = /([+-])(\d{2}):00$/.exec(E.inicio);
    if (!m) return undefined;
    const h = Number(m[2]) * (m[1] === "-" ? 1 : -1);
    return `Etc/GMT${h >= 0 ? "+" : ""}${h}`;
  })();
  const partes = new Intl.DateTimeFormat("es-MX", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: zona })
    .formatToParts(inicio).reduce((o, p) => ((o[p.type] = p.value), o), {});
  const fechaPuntos = `${partes.day} · ${partes.month} · ${partes.year}`;
  const fechaCorta = `${partes.day}.${partes.month}.${partes.year}`;

  const monograma = (el) => el.replaceChildren(n1[0], Object.assign(document.createElement("i"), { textContent: "&" }), n2[0]);
  const texto = (id, t) => { const el = $(id); if (el) el.textContent = t; return el; };

  // ---------- Fotos ----------
  const esUnsplash = (id) => id.startsWith("photo-");
  const urlFoto = (id, w) => (esUnsplash(id) ? `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=72` : id);
  function ponerFoto(img, id) {
    if (!id) return;
    if (esUnsplash(id)) {
      img.srcset = [480, 800, 1200, 1800].map((w) => `${urlFoto(id, w)} ${w}w`).join(", ");
      img.sizes = img.dataset.ancho || "100vw";
    }
    img.src = urlFoto(id, 1200);
    img.decoding = "async";
    if (!img.closest(".intro")) img.loading = "lazy";
  }
  $$("img[data-foto]").forEach((img) => ponerFoto(img, E.fotos[img.dataset.foto]));

  // Galería
  const galeria = $("galeria-grid");
  E.fotos.galeria.forEach((id, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = `g-item g${(i % 6) + 1}`;
    b.setAttribute("aria-label", `Ver fotografía ${i + 1}`);
    b.innerHTML = `<div class="marco revela-foto"><img alt="" data-parallax data-ancho="(min-width: 900px) 40vw, 70vw"></div><span class="num-foto">Nº ${dd(i + 1)}</span>`;
    ponerFoto(b.querySelector("img"), id);
    b.addEventListener("click", () => abrirVisor(i));
    galeria.append(b);
  });

  // ---------- Textos ----------
  document.title = `${n1} & ${n2} · ${fechaCorta}`;
  texto("intro-frase", E.fraseApertura);
  texto("intro-fecha-txt", fechaPuntos);
  if (invitado) texto("intro-para", `Para ${invitado.nombre}`);
  monograma($("barra-mono"));
  monograma($("sello-mono"));

  // Nombres letra por letra
  [["intro-n1", n1], ["intro-n2", n2]].forEach(([id, nombre]) => {
    const el = $(id);
    el.setAttribute("aria-label", nombre);
    [...nombre].forEach((c) => el.append(Object.assign(document.createElement("span"), { className: "l", textContent: c, ariaHidden: "true" })));
  });

  // Portada editorial: la frase en tres líneas
  const lineas = (() => {
    const f = E.frasePrincipal.trim();
    const coma = f.indexOf(",");
    const primera = coma > -1 ? f.slice(0, coma + 1) : f.split(" ").slice(0, 2).join(" ");
    const resto = f.slice(primera.length).trim().split(/\s+/).filter(Boolean);
    if (resto.length < 2) return [primera, resto.join(" ")].filter(Boolean);
    return [primera, resto.slice(0, -1).join(" "), resto[resto.length - 1]];
  })();
  const titulo = $("portada-titulo");
  titulo.setAttribute("aria-label", E.frasePrincipal);
  lineas.forEach((l) => {
    const tl = document.createElement("span");
    tl.className = "tl";
    tl.setAttribute("aria-hidden", "true");
    tl.textContent = l;
    titulo.append(tl);
  });
  texto("portada-fecha", fechaCorta);
  texto("portada-sec", E.fraseSecundaria);
  if (invitado) {
    texto("portada-para", `Para ${invitado.nombre}`).hidden = false;
    texto("portada-lugares", invitado.lugares === 1
      ? "Hemos reservado 1 lugar en tu honor"
      : `Hemos reservado ${invitado.lugares} lugares en su honor`).hidden = false;
  }

  function pintarRegalos() {
    const R = E.regalos;
    const mesas = (R && R.mesas) || [];
    if (!R || (!mesas.length && !R.sobres)) {
      $("regalos").hidden = true;
      const enlace = document.querySelector('.barra-links a[href="#regalos"]');
      if (enlace) enlace.hidden = true;
      return;
    }
    texto("regalos-texto", R.texto || "");
    const crear = (tag, clase, contenido) => {
      const el = document.createElement(tag);
      if (clase) el.className = clase;
      if (contenido) el.textContent = contenido;
      return el;
    };
    const grid = $("regalos-grid");
    mesas.forEach((m) => {
      const tarjeta = crear("article", "regalo sube");
      tarjeta.append(crear("p", "regalo-tipo", "Mesa de regalos"), crear("h4", "regalo-tienda", m.tienda));
      if (m.numero) {
        const num = crear("p", "regalo-num", "Número de evento");
        num.append(crear("b", "", m.numero));
        tarjeta.append(num);
      }
      if (m.url) {
        const a = crear("a", "btn btn-oscuro");
        a.href = m.url; a.target = "_blank"; a.rel = "noopener";
        a.append(crear("span", "", "Ver mesa de regalos"));
        tarjeta.append(a);
      }
      if (m.numero) {
        const copiar = crear("button", "enlace", "Copiar número");
        copiar.type = "button";
        copiar.addEventListener("click", async () => {
          try { await navigator.clipboard.writeText(m.numero); }
          catch {
            const t = document.createElement("textarea");
            t.value = m.numero; document.body.append(t); t.select();
            document.execCommand("copy"); t.remove();
          }
          copiar.textContent = "Número copiado";
          setTimeout(() => { copiar.textContent = "Copiar número"; }, 2200);
        });
        tarjeta.append(copiar);
      }
      grid.append(tarjeta);
    });
    if (R.sobres) {
      const tarjeta = crear("article", "regalo sube");
      tarjeta.insertAdjacentHTML("beforeend", '<svg class="regalo-sobre-icono" viewBox="0 0 48 34" fill="none" stroke="currentColor" stroke-width="1" aria-hidden="true"><rect x=".5" y=".5" width="47" height="33"/><path d="M.5.5 24 19 47.5.5"/></svg>');
      tarjeta.append(crear("p", "regalo-tipo", "El día de la boda"), crear("h4", "regalo-tienda", "Lluvia de sobres"), crear("p", "regalo-sobre-texto", R.sobres));
      grid.append(tarjeta);
    }
  }

  texto("historia-titulo", E.historia.titulo);
  texto("historia-texto", E.historia.texto);
  texto("historia-pie", E.historia.pie);
  texto("historia-firma", `— ${n1[0]} & ${n2[0]}`);

  texto("cuenta-fecha", E.fechaTexto);

  texto("det-lugar", E.lugar.nombre);
  texto("det-fecha", E.fechaTexto);
  texto("det-hora", E.horaTexto);
  texto("det-nombre", E.lugar.nombre);
  texto("det-dir", E.lugar.direccion);
  if (E.lugar.etiqueta) texto("det-etiqueta", E.lugar.etiqueta); else $("det-etiqueta-fila").hidden = true;
  $("btn-mapa").href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(E.lugar.mapa || `${E.lugar.nombre}, ${E.lugar.direccion}`)}`;
  pintarRegalos();
  const utc = (d) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  $("btn-cal").href = "https://calendar.google.com/calendar/render?action=TEMPLATE"
    + `&text=${encodeURIComponent(`Boda de ${n1} y ${n2}`)}`
    + `&dates=${utc(inicio)}/${utc(fin)}`
    + `&location=${encodeURIComponent(`${E.lugar.nombre}, ${E.lugar.direccion}`)}`
    + `&details=${encodeURIComponent(location.href)}`;

  texto("cierre-frase", E.despedida);
  $("cierre-nombres").replaceChildren(n1, Object.assign(document.createElement("i"), { textContent: "&" }), n2);
  texto("cierre-fecha", fechaPuntos);
  const sello = $("sello-texto");
  sello.textContent = `${n1} · ${n2} · ${fechaCorta} · `.repeat(2).toUpperCase();
  sello.setAttribute("textLength", "486");
  sello.setAttribute("lengthAdjust", "spacingAndGlyphs");
  if (sello.textContent.length > 70) sello.textContent = `${n1} & ${n2} · ${fechaCorta} · `.toUpperCase();

  // Títulos que se revelan palabra por palabra
  $$(".titulo-anim").forEach((el) => {
    const t = el.textContent.trim();
    el.setAttribute("aria-label", t);
    el.innerHTML = "";
    t.split(/\s+/).forEach((w, i, arr) => {
      const pw = document.createElement("span");
      pw.className = "pw";
      pw.setAttribute("aria-hidden", "true");
      pw.append(Object.assign(document.createElement("span"), { className: "pi", textContent: w }));
      el.append(pw);
      if (i < arr.length - 1) el.append(" ");
    });
  });

  // ---------- Cuenta regresiva ----------
  const reloj = { dias: $("c-dias"), horas: $("c-horas"), min: $("c-min"), seg: $("c-seg") };
  const previo = {};
  function tic() {
    let s = Math.max(0, Math.floor((inicio - Date.now()) / 1000));
    const v = { dias: String(Math.floor(s / 86400)), horas: dd(Math.floor((s %= 86400) / 3600)), min: dd(Math.floor((s %= 3600) / 60)), seg: dd(s % 60) };
    for (const k in v) {
      if (previo[k] === v[k]) continue;
      const b = document.createElement("b");
      b.textContent = v[k];
      reloj[k].replaceChildren(b);
      if (animar && previo[k] !== undefined) gsap.from(b, { yPercent: 55, opacity: 0, duration: .7, ease: "expo.out" });
      previo[k] = v[k];
    }
  }
  tic();
  setInterval(tic, 1000);

  // =========================================================
  //  APERTURA CINEMATOGRÁFICA
  // =========================================================
  const intro = $("intro");
  const hojas = $("hojas");
  const fotosIntro = $$(".hoja img");
  const letras = $$(".intro-nombres .l");
  let tlIntro = null;
  let abierta = false;

  if (animar) {
    gsap.set(letras, { yPercent: 115, rotate: 7 });
    gsap.set(".intro-nombres .amp", { scale: .7 });
    gsap.set(["#intro-para", "#abrir"], { y: 14 });

    tlIntro = gsap.timeline({ paused: true })
      // 1. Pantalla negra y la frase
      .fromTo("#intro-frase", { opacity: 0, letterSpacing: "0.62em" }, { opacity: 1, letterSpacing: "0.4em", duration: 2.2, ease: "power3.out" }, .35)
      // 2. Cortina: la foto se abre desde una línea horizontal
      .fromTo(hojas, { clipPath: "inset(50% 0% 50% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.9, ease: "expo.inOut" }, 1.7)
      .fromTo(fotosIntro, { scale: 1.38 }, { scale: 1.08, duration: 3.4, ease: "power3.out" }, 1.7)
      .to("#intro-frase", { top: () => Math.max(38, innerHeight * .06), duration: 1.9, ease: "expo.inOut" }, 1.7)
      // 3. Nombres letra por letra
      .to(letras, { yPercent: 0, rotate: 0, duration: 1.4, ease: "expo.out", stagger: .045 }, 2.85)
      .to(".intro-nombres .amp", { opacity: 1, scale: 1, duration: 1.4, ease: "expo.out" }, 3.2)
      // 4. Fecha con filetes dorados
      .to(".intro-fecha", { opacity: 1, duration: 1 }, 3.65)
      .to(".filete", { scaleX: 1, duration: 1.3, ease: "expo.inOut" }, 3.6)
      // 5. Para quién es y botón
      .to(["#intro-para", "#abrir"], { opacity: 1, y: 0, duration: 1.1, ease: "power3.out", stagger: .15 }, 4.1);

    // Esperar a que la foto esté lista para que la cortina revele una imagen, no un hueco
    Promise.race([Promise.all(fotosIntro.map((i) => i.decode().catch(() => {}))), espera(2600)])
      .then(() => tlIntro.play());

    // Tocar la pantalla durante la apertura la acelera
    intro.addEventListener("pointerdown", (e) => {
      if (e.target.closest("#abrir")) return;
      if (tlIntro.isActive()) tlIntro.timeScale(3.2);
    });
  }

  $("abrir").addEventListener("click", abrir);

  function abrir() {
    if (abierta) return;
    abierta = true;
    window.scrollTo(0, 0);

    if (!animar) {
      intro.style.transition = "opacity .6s ease";
      intro.style.opacity = "0";
      document.body.classList.remove("bloqueado");
      document.body.classList.add("abierta");
      setTimeout(() => (intro.hidden = true), 650);
      return;
    }

    tlIntro.progress(1);
    gsap.timeline({ onComplete: () => { intro.hidden = true; ScrollTrigger.refresh(); } })
      .to([".intro-centro", "#intro-frase"], { opacity: 0, y: -22, duration: .65, ease: "power2.in", stagger: .05 })
      .to(".intro-velo", { opacity: 0, duration: .7, ease: "power1.out" }, .25)
      .set(intro, { backgroundColor: "transparent" }, .62)
      .add(() => {
        document.body.classList.remove("bloqueado");
        document.body.classList.add("abierta");
        entradaPortada();
      }, .62)
      // Como una revista que se abre: dos hojas que se separan con profundidad
      .to(".hoja-izq", { xPercent: -52, rotationY: 16, duration: 1.7, ease: "expo.inOut" }, .62)
      .to(".hoja-der", { xPercent: 52, rotationY: -16, duration: 1.7, ease: "expo.inOut" }, .62)
      .to(fotosIntro, { scale: 1.2, duration: 1.7, ease: "expo.inOut" }, .62);
  }

  // Portada editorial (se anima mientras se abren las hojas)
  function entradaPortada() {
    const lineasTitulo = $$("#portada-titulo .tl");
    gsap.timeline({ delay: .35 })
      .from(".portada-top", { opacity: 0, y: -10, duration: 1, ease: "power3.out" })
      .from(lineasTitulo, { yPercent: 40, opacity: 0, duration: 1.5, ease: "expo.out", stagger: .14 }, .15)
      .fromTo(".portada .revela-foto", { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.6, ease: "expo.inOut" }, .45)
      .from(".portada .revela-foto img", { scale: 1.3, duration: 2.2, ease: "expo.out" }, .45)
      .to(".portada .sube", { opacity: 1, y: 0, duration: 1.1, ease: "power3.out", stagger: .12 }, .9)
      .from(".desliza", { opacity: 0, duration: 1 }, 1.4);
  }

  // =========================================================
  //  ANIMACIONES AL DESPLAZARSE
  // =========================================================
  if (animar) {
    const fuera = (el) => !el.closest(".portada");

    ScrollTrigger.batch($$(".sube").filter(fuera), {
      start: "top 90%", once: true,
      onEnter: (lote) => gsap.to(lote, { opacity: 1, y: 0, duration: 1.15, ease: "power3.out", stagger: .12, overwrite: true }),
    });

    $$(".titulo-anim").forEach((t) => {
      const ps = $$(".pi", t);
      gsap.set(ps, { yPercent: 108 });
      gsap.to(ps, { yPercent: 0, duration: 1.3, ease: "expo.out", stagger: .07, scrollTrigger: { trigger: t, start: "top 88%", once: true } });
    });

    $$(".revela-foto").filter(fuera).forEach((m) => {
      const st = { trigger: m, start: "top 86%", once: true };
      gsap.fromTo(m, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.7, ease: "expo.inOut", scrollTrigger: st });
      gsap.from(m.querySelector("img"), { scale: 1.28, duration: 2.4, ease: "expo.out", scrollTrigger: { ...st } });
    });

    // Parallax muy sutil dentro de cada marco
    $$("img[data-parallax]").forEach((img) => {
      gsap.fromTo(img, { yPercent: -5 }, {
        yPercent: 5, ease: "none",
        scrollTrigger: { trigger: img.parentElement, start: "top bottom", end: "bottom top", scrub: true },
      });
    });

    // Transición cinematográfica: el bloque oscuro se expande hasta llenar la pantalla
    gsap.fromTo(".detalles-marco", { clipPath: "inset(3% 4% 3% 4% round 14px)" }, {
      clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "none",
      scrollTrigger: { trigger: ".detalles", start: "top 95%", end: "top 20%", scrub: .6 },
    });

    // Barra: se esconde al bajar y aparece al subir
    let ultimaY = 0;
    const barra = $("barra");
    addEventListener("scroll", () => {
      const y = scrollY;
      barra.classList.toggle("escondida", y > ultimaY && y > 240);
      ultimaY = y;
    }, { passive: true });
  }

  // =========================================================
  //  CONFIRMACIÓN (RSVP)
  // =========================================================
  const form = $("form");
  const nombre = $("f-nombre");
  const acomp = $("f-acomp");
  const gracias = $("gracias");
  const clave = (c) => `rsvp:${E.id}:${c}`;
  const miClave = () => (invitado ? clave(invitado.codigo) : localStorage.getItem(clave("yo")));
  const leer = () => { try { return JSON.parse(localStorage.getItem(miClave())); } catch { return null; } };

  async function guardar(r) {
    // Quien abre el link general recibe un id propio, para que si cambia su
    // respuesta se actualice el mismo renglón en vez de duplicarse.
    let k = miClave();
    if (!k) {
      const azar = crypto.getRandomValues(new Uint32Array(2)).join("").slice(0, 12);
      k = clave(`libre:${Date.now().toString(36)}${azar}`);
    }
    if (E.rsvpEndpoint) {
      // Sin encabezados: así Google Apps Script lo acepta desde cualquier página.
      const res = await fetch(E.rsvpEndpoint, {
        method: "POST",
        body: JSON.stringify({ evento: E.id, libreId: invitado ? "" : k.split(":libre:")[1], ...r }),
      });
      const j = await res.json().catch(() => null);
      if (!res.ok || !j || !j.ok) throw new Error((j && j.error) || `HTTP ${res.status}`);
    }
    // Copia en este teléfono para mostrarle su respuesta al volver
    if (!invitado) localStorage.setItem(clave("yo"), k);
    localStorage.setItem(k, JSON.stringify(r));
  }

  const maxAcomp = invitado ? invitado.lugares - 1 : E.maxAcompanantesGeneral;
  for (let n = 0; n <= maxAcomp; n++) acomp.append(new Option(n === 0 ? "Sin acompañantes" : n === 1 ? "1 acompañante" : `${n} acompañantes`, n));
  if (invitado) {
    nombre.value = invitado.nombre;
    nombre.readOnly = true;
    texto("op-si", varios ? "Asistiremos" : "Asistiré");
    texto("op-no", varios ? "No podremos asistir" : "No podré asistir");
    acomp.value = String(maxAcomp);
    texto("ayuda-acomp", varios ? `Tienen ${invitado.lugares} lugares reservados en total.` : "");
  }
  texto("rsvp-limite", `Te agradeceremos confirmar antes del ${E.confirmarAntesDe}.`);

  function actualizarCampos() {
    const va = form.va.value;
    $("campo-acomp").hidden = va !== "si" || maxAcomp === 0;
    $("campo-restr").hidden = va !== "si";
  }
  actualizarCampos();
  form.addEventListener("change", actualizarCampos);

  function marcarError(campo, idError, msg) {
    $(idError).textContent = msg;
    campo.classList.toggle("invalido", !!msg);
  }
  nombre.addEventListener("input", () => marcarError(nombre.closest(".campo"), "e-nombre", ""));
  form.addEventListener("change", (e) => { if (e.target.name === "va") marcarError(e.target.closest(".campo"), "e-va", ""); });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const n = nombre.value.trim().replace(/\s+/g, " ");
    const va = form.va.value;
    let primero = null;
    if (n.length < 3) { marcarError(nombre.closest(".campo"), "e-nombre", "Escribe tu nombre, por favor."); primero ??= nombre; }
    if (!va) { marcarError(form.querySelector("fieldset"), "e-va", "Elige si podrás acompañarnos."); primero ??= form.querySelector('input[name="va"]'); }
    if (primero) { primero.focus(); return; }

    const a = va === "si" ? Number(acomp.value || 0) : 0;
    const r = {
      codigo: invitado ? invitado.codigo : null,
      nombre: n, va, acompanantes: a, cuantos: va === "si" ? 1 + a : 0,
      restricciones: va === "si" ? $("f-restr").value.trim() : "",
      fecha: new Date().toISOString(),
    };
    const boton = $("enviar");
    boton.disabled = true;
    boton.firstElementChild.textContent = "Enviando…";
    $("e-envio").textContent = "";
    try {
      await Promise.all([guardar(r), espera(650)]);
      mostrarGracias(r, true);
    } catch {
      $("e-envio").textContent = "No pudimos enviar tu confirmación. Revisa tu conexión e inténtalo de nuevo.";
    } finally {
      boton.disabled = false;
      boton.firstElementChild.textContent = "Enviar confirmación";
    }
  });

  function mostrarGracias(r, animado) {
    const nombreCorto = r.nombre.split(" ")[0];
    form.hidden = true;
    gracias.hidden = false;
    if (r.va === "si") {
      texto("gracias-titulo", invitado && /^familia/i.test(invitado.nombre) ? "¡Gracias, familia!" : `¡Gracias, ${nombreCorto}!`);
      texto("gracias-texto", r.cuantos === 1
        ? `Tu lugar está confirmado. Nos vemos en ${E.lugar.nombre}.`
        : `Confirmaste ${r.cuantos} lugares. Nos vemos en ${E.lugar.nombre}.`);
    } else {
      texto("gracias-titulo", "Te vamos a extrañar");
      texto("gracias-texto", "Gracias por avisarnos. Ese día también estarás en nuestros corazones.");
    }
    if (animado) {
      gracias.focus({ preventScroll: true });
      if (animar) {
        gsap.timeline()
          .from(".gracias-linea", { scaleX: 0, duration: 1.1, ease: "expo.inOut" })
          .from(".gracias-titulo", { yPercent: 40, opacity: 0, duration: 1.1, ease: "expo.out" }, .3)
          .from([".gracias-texto", "#cambiar"], { opacity: 0, y: 12, duration: .9, ease: "power3.out", stagger: .12 }, .5);
      }
    }
  }

  $("cambiar").addEventListener("click", () => {
    const r = leer();
    gracias.hidden = true;
    form.hidden = false;
    if (r) {
      if (!invitado) nombre.value = r.nombre;
      const radio = form.querySelector(`input[name="va"][value="${r.va}"]`);
      if (radio) radio.checked = true;
      acomp.value = String(Math.min(r.acompanantes || 0, maxAcomp));
      $("f-restr").value = r.restricciones || "";
      actualizarCampos();
    }
    if (animar) ScrollTrigger.refresh();
  });

  const previa = leer();
  if (previa) mostrarGracias(previa, false);

  // =========================================================
  //  VISOR DE LA GALERÍA
  // =========================================================
  const visor = $("visor");
  const visorImg = $("visor-img");
  let actual = 0;
  let volverA = null;

  function mostrarFoto(i) {
    const total = E.fotos.galeria.length;
    actual = (i + total) % total;
    visorImg.classList.remove("lista");
    const id = E.fotos.galeria[actual];
    const cargar = new Image();
    cargar.onload = () => { visorImg.src = cargar.src; visorImg.alt = `Fotografía ${actual + 1}`; requestAnimationFrame(() => visorImg.classList.add("lista")); };
    cargar.src = urlFoto(id, Math.min(1800, Math.round(innerWidth * devicePixelRatio)));
    texto("visor-cuenta", `${dd(actual + 1)} / ${dd(total)}`);
  }
  function abrirVisor(i) {
    volverA = document.activeElement;
    visor.hidden = false;
    document.body.classList.add("bloqueado");
    mostrarFoto(i);
    requestAnimationFrame(() => visor.classList.add("visible"));
    $("visor-cerrar").focus();
  }
  function cerrarVisor() {
    visor.classList.remove("visible");
    document.body.classList.remove("bloqueado");
    setTimeout(() => { visor.hidden = true; volverA?.focus({ preventScroll: true }); }, 450);
  }
  $("visor-cerrar").addEventListener("click", cerrarVisor);
  $("visor-prev").addEventListener("click", () => mostrarFoto(actual - 1));
  $("visor-next").addEventListener("click", () => mostrarFoto(actual + 1));
  visor.addEventListener("click", (e) => { if (e.target === visor) cerrarVisor(); });
  addEventListener("keydown", (e) => {
    if (visor.hidden) return;
    if (e.key === "Escape") cerrarVisor();
    if (e.key === "ArrowLeft") mostrarFoto(actual - 1);
    if (e.key === "ArrowRight") mostrarFoto(actual + 1);
  });
  let x0 = null;
  visor.addEventListener("pointerdown", (e) => (x0 = e.clientX));
  visor.addEventListener("pointerup", (e) => {
    if (x0 === null) return;
    const dx = e.clientX - x0;
    x0 = null;
    if (Math.abs(dx) > 50) mostrarFoto(actual + (dx < 0 ? 1 : -1));
  });
})();
